import { usingMongo } from "../config/db.js";
import { CATEGORIES, PAIRING_MAP, PRODUCTS_DATA, type CategoryMeta } from "../data/productsData.js";
import { OrderModel, type OrderEntity, type OrderItemInput } from "../models/Order.js";
import { ProductModel, type ProductEntity } from "../models/Product.js";

// In-memory store seeded immediately so the backend runs out of the box even without MongoDB
let memoryProducts: ProductEntity[] = PRODUCTS_DATA.map((p) => ({ ...p }));
const memoryOrders = new Map<string, OrderEntity>();

export interface ProductQuery {
  category?: string;
  search?: string;
  limit?: number;
  tag?: string;
}

export interface CategorySummary extends CategoryMeta {
  count: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toPlainProduct(doc: ProductEntity): ProductEntity {
  return {
    id: doc.id,
    name: doc.name,
    brand: doc.brand,
    category: doc.category,
    unit: doc.unit,
    price: doc.price,
    mrp: doc.mrp,
    discountPercent: doc.discountPercent,
    imageUrl: doc.imageUrl,
    stock: doc.stock,
    tags: doc.tags || [],
    etaMinutes: doc.etaMinutes || 8,
    description: doc.description || "",
    shelfLife: doc.shelfLife || "",
    countryOfOrigin: doc.countryOfOrigin || "India",
    keywords: doc.keywords || [],
  };
}

export async function ensureSeeded(): Promise<void> {
  if (!usingMongo()) {
    memoryProducts = PRODUCTS_DATA.map((p) => ({ ...p }));
    return;
  }

  const count = await ProductModel.countDocuments();
  if (count === 0) {
    await ProductModel.insertMany(PRODUCTS_DATA);
    console.log(`🌱 Seeded ${PRODUCTS_DATA.length} products into MongoDB.`);
  }
}

export async function getAllProducts(): Promise<ProductEntity[]> {
  if (usingMongo()) {
    const docs = await ProductModel.find().lean();
    return docs.map((d) => toPlainProduct(d as unknown as ProductEntity));
  }
  return memoryProducts.map((p) => ({ ...p }));
}

export async function queryProducts(query: ProductQuery): Promise<ProductEntity[]> {
  const { category, search, limit, tag } = query;
  const maxLimit = limit && Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 100;

  if (usingMongo()) {
    const filter: Record<string, unknown> = {};
    if (category && category !== "All") {
      const catSlug = category.toLowerCase();
      const matchedCat = CATEGORIES.find(
        (c) => c.slug === catSlug || c.name.toLowerCase() === catSlug || c.shortName.toLowerCase() === catSlug
      );
      filter.category = matchedCat ? matchedCat.name : new RegExp(`^${escapeRegex(category)}$`, "i");
    }
    if (tag) {
      filter.tags = tag.toLowerCase();
    }
    if (search?.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: rx }, { brand: rx }, { category: rx }, { tags: rx }, { keywords: rx }, { unit: rx }];
    }
    const docs = await ProductModel.find(filter).limit(maxLimit).lean();
    return docs.map((d) => toPlainProduct(d as unknown as ProductEntity));
  }

  let items = memoryProducts;

  if (category && category !== "All") {
    const catLower = category.toLowerCase();
    const matchedCat = CATEGORIES.find(
      (c) => c.slug === catLower || c.name.toLowerCase() === catLower || c.shortName.toLowerCase() === catLower
    );
    const targetName = matchedCat ? matchedCat.name.toLowerCase() : catLower;
    items = items.filter((p) => p.category.toLowerCase() === targetName);
  }

  if (tag) {
    const t = tag.toLowerCase();
    items = items.filter((p) => p.tags.some((x) => x.toLowerCase() === t));
  }

  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    items = items
      .map((p) => {
        const haystack = [p.name, p.brand, p.category, p.unit, ...(p.tags || []), ...(p.keywords || [])]
          .join(" ")
          .toLowerCase();
        let score = 0;
        if (p.name.toLowerCase().includes(q)) score += 6;
        if (p.brand.toLowerCase().includes(q)) score += 3;
        for (const tok of tokens) {
          if (haystack.includes(tok)) score += 2;
        }
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.p);
  }

  return items.slice(0, maxLimit).map((p) => ({ ...p }));
}

export async function getProductById(id: string): Promise<ProductEntity | null> {
  if (usingMongo()) {
    const doc = await ProductModel.findOne({ id }).lean();
    return doc ? toPlainProduct(doc as unknown as ProductEntity) : null;
  }
  const found = memoryProducts.find((p) => p.id === id);
  return found ? { ...found } : null;
}

export async function getCategoriesWithCounts(): Promise<CategorySummary[]> {
  const products = await getAllProducts();
  const counts = new Map<string, number>();
  for (const p of products) {
    counts.set(p.category, (counts.get(p.category) || 0) + 1);
  }
  return CATEGORIES.map((c) => ({
    ...c,
    count: counts.get(c.name) || 0,
  }));
}

export async function getRecommendations(cartIds: string[], limit = 6): Promise<ProductEntity[]> {
  const products = await getAllProducts();
  const inCart = new Set(cartIds.filter(Boolean));
  const byId = new Map(products.map((p) => [p.id, p]));

  const scoreMap = new Map<string, number>();

  for (const cid of inCart) {
    const paired = PAIRING_MAP[cid] || [];
    paired.forEach((pid, idx) => {
      if (!inCart.has(pid) && byId.has(pid)) {
        scoreMap.set(pid, (scoreMap.get(pid) || 0) + (paired.length - idx + 3));
      }
    });
  }

  // Fallback to bestsellers and recipe-ready items across underrepresented categories
  const cartCategories = new Set(
    [...inCart].map((id) => byId.get(id)?.category).filter(Boolean) as string[]
  );

  for (const p of products) {
    if (inCart.has(p.id) || p.stock <= 0) continue;
    let boost = 0;
    if (p.tags.includes("bestseller")) boost += 2;
    if (p.tags.includes("recipe-ready")) boost += 1;
    if (!cartCategories.has(p.category)) boost += 1.5;
    scoreMap.set(p.id, (scoreMap.get(p.id) || 0) + boost);
  }

  return [...scoreMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => byId.get(id)!)
    .filter(Boolean);
}

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  promoCode?: string;
  address?: string;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderEntity> {
  const products = await getAllProducts();
  const byId = new Map(products.map((p) => [p.id, p]));

  const orderItems: OrderItemInput[] = [];
  let itemTotal = 0;

  for (const reqItem of input.items) {
    const prod = byId.get(reqItem.productId);
    if (!prod) continue;
    const qty = Math.max(1, Math.min(20, Math.floor(Number(reqItem.quantity) || 1)));
    itemTotal += prod.price * qty;
    orderItems.push({
      productId: prod.id,
      name: prod.name,
      unit: prod.unit,
      price: prod.price,
      mrp: prod.mrp,
      quantity: qty,
      imageUrl: prod.imageUrl,
    });
  }

  if (orderItems.length === 0) {
    throw new Error("Order must contain at least one valid product.");
  }

  const normalizedPromo = input.promoCode?.trim().toUpperCase() || null;
  let discount = 0;
  if (normalizedPromo === "ZAP50" && itemTotal >= 149) {
    discount = 50;
  } else if (normalizedPromo === "WELCOME30" && itemTotal >= 99) {
    discount = 30;
  }

  const deliveryCharge = itemTotal >= 199 ? 0 : 15;
  const handlingFee = 4;
  const grandTotal = Math.max(0, itemTotal + deliveryCharge + handlingFee - discount);
  const suffix = Math.floor(100000 + Math.random() * 900000);
  const orderId = `ZAP-${suffix}`;

  const order: OrderEntity = {
    orderId,
    items: orderItems,
    itemTotal,
    deliveryCharge,
    handlingFee,
    discount,
    promoCode: discount > 0 ? normalizedPromo : null,
    grandTotal,
    etaMinutes: 8,
    address: input.address?.trim() || "Koregaon Park, Pune",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  if (usingMongo()) {
    await OrderModel.create(order);
  } else {
    memoryOrders.set(orderId, order);
  }

  return order;
}

export async function getOrderById(orderId: string): Promise<OrderEntity | null> {
  if (usingMongo()) {
    const doc = await OrderModel.findOne({ orderId }).lean();
    if (!doc) return null;
    return {
      orderId: doc.orderId,
      items: doc.items,
      itemTotal: doc.itemTotal,
      deliveryCharge: doc.deliveryCharge,
      handlingFee: doc.handlingFee,
      discount: doc.discount,
      promoCode: doc.promoCode,
      grandTotal: doc.grandTotal,
      etaMinutes: doc.etaMinutes,
      address: doc.address,
      status: doc.status,
      createdAt: (doc as unknown as { createdAt?: Date }).createdAt?.toISOString() || new Date().toISOString(),
    };
  }
  return memoryOrders.get(orderId) || null;
}
