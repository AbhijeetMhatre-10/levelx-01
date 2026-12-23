import type { CategorySummary, OrderRecord, Product, RecipeRoverResponse } from "../types";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      ...init,
    });
  } catch {
    const target = BASE_URL || "http://localhost:3000";
    throw new Error(`Can't reach ZapCart API at ${target}. Make sure /backend is running (npm run dev).`);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export async function fetchProducts(params: {
  category?: string;
  search?: string;
  limit?: number;
  tag?: string;
} = {}): Promise<Product[]> {
  const sp = new URLSearchParams();
  if (params.category && params.category !== "All") sp.set("category", params.category);
  if (params.search?.trim()) sp.set("search", params.search.trim());
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.tag) sp.set("tag", params.tag);
  const qs = sp.toString();
  const data = await request<{ products: Product[] }>(`/api/products${qs ? `?${qs}` : ""}`);
  return data.products;
}

export async function fetchProductById(id: string): Promise<Product> {
  const data = await request<{ product: Product }>(`/api/products/${encodeURIComponent(id)}`);
  return data.product;
}

export async function fetchCategories(): Promise<CategorySummary[]> {
  const data = await request<{ categories: CategorySummary[] }>("/api/categories");
  return data.categories;
}

export async function fetchRecommendations(cartIds: string[], limit = 6): Promise<Product[]> {
  const sp = new URLSearchParams();
  if (cartIds.length > 0) sp.set("cartIds", cartIds.join(","));
  sp.set("limit", String(limit));
  const data = await request<{ products: Product[] }>(`/api/products/recommendations?${sp.toString()}`);
  return data.products;
}

export async function placeOrder(payload: {
  items: { productId: string; quantity: number }[];
  promoCode?: string;
  address?: string;
}): Promise<OrderRecord> {
  const data = await request<{ order: OrderRecord }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.order;
}

export async function runRecipeRover(payload: {
  query: string;
  servings?: number;
  imageBase64?: string;
}): Promise<RecipeRoverResponse> {
  return request<RecipeRoverResponse>("/api/ai/recipe-rover", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
