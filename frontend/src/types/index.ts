export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  unit: string;
  price: number;
  mrp: number;
  discountPercent: number;
  imageUrl: string;
  stock: number;
  tags: string[];
  etaMinutes: number;
  description?: string;
  shelfLife?: string;
  countryOfOrigin?: string;
  keywords?: string[];
}

export interface CategorySummary {
  name: string;
  slug: string;
  shortName: string;
  icon: string;
  accent: string;
  count: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  items: {
    productId: string;
    name: string;
    unit: string;
    price: number;
    mrp: number;
    quantity: number;
    imageUrl: string;
  }[];
  itemTotal: number;
  deliveryCharge: number;
  handlingFee: number;
  discount: number;
  promoCode: string | null;
  grandTotal: number;
  etaMinutes: number;
  address: string;
  status: "confirmed" | "packing" | "out_for_delivery" | "delivered";
  createdAt: string;
}

export interface RecipeData {
  title: string;
  description: string;
  prepTime: string;
  servings: number;
  difficulty: "Easy" | "Medium" | "Quick";
  macros: {
    protein: string;
    carbs: string;
    fat: string;
    calories: string;
  };
  steps: string[];
  requiredIngredients: string[];
  source: "gemini" | "smart-mock";
  detectedFromImage?: boolean;
}

export interface MatchedProductItem {
  ingredient: string;
  product: Product;
  confidence: number;
}

export interface RecipeRoverResponse {
  recipe: RecipeData;
  matchedProducts: MatchedProductItem[];
  unmatchedIngredients: string[];
  estimatedTotal: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: "success" | "info" | "error";
}
