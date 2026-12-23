import type { ProductEntity } from "../models/Product.js";

const STOP_WORDS = new Set([
  "fresh",
  "chopped",
  "diced",
  "sliced",
  "grated",
  "minced",
  "fine",
  "finely",
  "tbsp",
  "tsp",
  "cup",
  "cups",
  "gram",
  "grams",
  "g",
  "kg",
  "ml",
  "l",
  "pinch",
  "to",
  "taste",
  "for",
  "of",
  "and",
  "or",
  "with",
  "medium",
  "large",
  "small",
  "raw",
  "ripe",
  "warm",
  "cold",
  "optional",
  "garnish",
  "serving",
]);

const ALIASES: Record<string, string[]> = {
  tomato: ["tomatoes", "tamatar", "puree"],
  onion: ["onions", "pyaz", "shallot"],
  cilantro: ["coriander", "dhania"],
  coriander: ["dhania", "cilantro"],
  paneer: ["cottage cheese", "malai paneer"],
  butter: ["makkhan", "unsalted butter", "salted butter"],
  milk: ["doodh", "cream", "heavy cream"],
  chilli: ["chili", "chilies", "chillies", "mirch", "jalapeno"],
  "red chilli": ["kashmiri", "lal mirch", "paprika", "chilli powder"],
  turmeric: ["haldi"],
  garlic: ["lahsun"],
  ginger: ["adrak"],
  "ginger garlic": ["ginger-garlic", "adrak lahsun"],
  yogurt: ["curd", "dahi", "greek yogurt"],
  rice: ["basmati", "chawal"],
  lentil: ["dal", "toor", "arhar"],
  flour: ["atta", "wheat flour"],
  "gram flour": ["besan", "chickpea flour"],
  bread: ["toast", "brown bread", "loaf"],
  egg: ["eggs", "anda"],
  cheese: ["cheddar", "mozzarella", "cheese slice", "cheese slices"],
  oil: ["sunflower oil", "vegetable oil", "cooking oil", "olive oil"],
  paratha: ["parotta", "flatbread", "naan", "roti"],
  tortilla: ["wrap", "wraps", "roti"],
  spinach: ["palak"],
  tea: ["chai", "masala chai"],
  coffee: ["cold coffee", "espresso", "latte"],
  noodles: ["maggi", "ramen"],
  oats: ["oatmeal", "rolled oats"],
  chocolate: ["dark chocolate", "cocoa"],
  mango: ["mangoes", "alphonso"],
  apple: ["apples"],
  bun: ["buns", "burger bun", "burger buns"],
  pizza: ["pizza base", "crust"],
  water: ["sparkling water", "soda"],
  salt: ["namak"],
  "garam masala": ["spice blend", "masala"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

export interface MatchedIngredient {
  ingredient: string;
  product: ProductEntity;
  confidence: number;
}

export function matchIngredientsToProducts(
  requiredIngredients: string[],
  catalog: ProductEntity[]
): { matchedProducts: MatchedIngredient[]; unmatchedIngredients: string[] } {
  const usedProductIds = new Set<string>();
  const matchedProducts: MatchedIngredient[] = [];
  const unmatchedIngredients: string[] = [];

  for (const rawIng of requiredIngredients) {
    const ingClean = rawIng.toLowerCase().trim();
    const ingTokens = tokenize(ingClean);

    let bestProduct: ProductEntity | null = null;
    let bestScore = 0;

    for (const prod of catalog) {
      if (prod.stock <= 0 || usedProductIds.has(prod.id)) continue;

      const nameLower = prod.name.toLowerCase();
      const keywords = (prod.keywords || []).map((k) => k.toLowerCase());
      const haystack = `${nameLower} ${prod.brand.toLowerCase()} ${keywords.join(" ")}`;

      let score = 0;

      // Exact phrase match against product name or keyword
      if (nameLower.includes(ingClean) || ingClean.includes(nameLower.split(" (")[0])) {
        score += 12;
      }
      for (const kw of keywords) {
        if (ingClean.includes(kw)) score += 9;
        else if (kw.includes(ingClean) && ingClean.length >= 3) score += 7;
      }

      // Alias expansion
      for (const [canonical, syns] of Object.entries(ALIASES)) {
        const ingMatchesAlias = ingClean.includes(canonical) || syns.some((s) => ingClean.includes(s));
        const prodMatchesAlias = haystack.includes(canonical) || syns.some((s) => haystack.includes(s));
        if (ingMatchesAlias && prodMatchesAlias) {
          score += 8;
        }
      }

      // Token overlap
      for (const tok of ingTokens) {
        const rx = new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
        if (rx.test(nameLower)) score += 4;
        else if (rx.test(keywords.join(" "))) score += 3;
      }

      if (score > bestScore) {
        bestScore = score;
        bestProduct = prod;
      }
    }

    if (bestProduct && bestScore >= 4) {
      usedProductIds.add(bestProduct.id);
      matchedProducts.push({
        ingredient: rawIng,
        product: bestProduct,
        confidence: Math.min(1, Number((bestScore / 12).toFixed(2))),
      });
    } else {
      unmatchedIngredients.push(rawIng);
    }
  }

  return { matchedProducts, unmatchedIngredients };
}
