import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";

export interface RecipePayload {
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

const MOCK_RECIPES: { match: string[]; recipe: Omit<RecipePayload, "source"> }[] = [
  {
    match: ["paneer butter masala", "butter paneer", "makhani", "paneer curry", "paneer"],
    recipe: {
      title: "Creamy Paneer Butter Masala",
      description: "Restaurant-style velvety tomato-butter gravy with pillowy malai paneer ready in 20 minutes.",
      prepTime: "20 mins",
      servings: 2,
      difficulty: "Easy",
      macros: { protein: "22g", carbs: "24g", fat: "26g", calories: "418 kcal" },
      requiredIngredients: [
        "Fresh Malai Paneer",
        "Hybrid Tomatoes",
        "Red Onions",
        "Amul Butter",
        "Ginger Garlic Paste",
        "Kashmiri Red Chilli Powder",
        "Royal Garam Masala",
        "Turmeric Powder",
        "Tata Salt",
        "Fresh Coriander",
        "Flaky Malabar Parotta",
      ],
      steps: [
        "Melt butter in a pan with a splash of sunflower oil and sauté finely chopped onions until glossy and golden.",
        "Add ginger-garlic paste, chopped tomatoes, turmeric, Kashmiri red chilli powder, and salt. Cook 7–8 minutes until soft.",
        "Blend the cooled masala to a silky puree, return to the pan, and simmer with a splash of toned milk for richness.",
        "Fold in cubed fresh paneer and royal garam masala; simmer gently for 3–4 minutes until tender.",
        "Finish with a knob of butter and fresh coriander. Serve hot with flaky Malabar parotta.",
      ],
    },
  },
  {
    match: ["palak paneer", "spinach", "saag", "green curry", "high-protein vegetarian", "protein dinner"],
    recipe: {
      title: "High-Protein Palak Paneer Bowl",
      description: "Vibrant emerald baby-spinach gravy loaded with protein-rich paneer and aromatic garlic tadka.",
      prepTime: "18 mins",
      servings: 2,
      difficulty: "Easy",
      macros: { protein: "27g", carbs: "18g", fat: "19g", calories: "352 kcal" },
      requiredIngredients: [
        "Paneer-Ready Baby Spinach",
        "Fresh Malai Paneer",
        "Fresh Garlic",
        "Red Onions",
        "Hybrid Tomatoes",
        "Green Chillies",
        "Amul Butter",
        "Royal Garam Masala",
        "Turmeric Powder",
        "Tata Salt",
      ],
      steps: [
        "Blanch baby spinach and green chillies in salted boiling water for 90 seconds, then blend into a bright green puree.",
        "Sauté chopped onions and minced garlic in butter until fragrant and lightly golden.",
        "Stir in chopped tomatoes, turmeric, salt, and garam masala until softened.",
        "Pour in the spinach puree, gently simmer for 3 minutes, and fold in fresh malai paneer cubes.",
        "Top with a quick warm butter-garlic drizzle and serve immediately.",
      ],
    },
  },
  {
    match: ["breakfast", "10-minute", "10 min", "egg", "omelette", "toast", "bhurji", "morning"],
    recipe: {
      title: "Masala Egg Bhurji & Buttered Toast",
      description: "Fluffy protein-packed Indian spiced scrambled eggs served alongside crisp toasted brown bread.",
      prepTime: "10 mins",
      servings: 2,
      difficulty: "Quick",
      macros: { protein: "24g", carbs: "32g", fat: "18g", calories: "386 kcal" },
      requiredIngredients: [
        "Farm Fresh Brown Eggs",
        "Whole Wheat Brown Bread",
        "Amul Butter",
        "Red Onions",
        "Hybrid Tomatoes",
        "Green Chillies",
        "Turmeric Powder",
        "Kashmiri Red Chilli Powder",
        "Fresh Coriander",
        "Tata Salt",
      ],
      steps: [
        "Whisk eggs with a pinch of salt and turmeric in a bowl until frothy.",
        "Melt butter in a skillet and sauté finely diced onions, green chillies, and tomatoes for 3 minutes.",
        "Sprinkle Kashmiri red chilli powder, pour in eggs, and fold gently on medium-low heat until soft curds form.",
        "Toast whole wheat brown bread slices with a swipe of butter until crisp.",
        "Garnish the bhurji with fresh coriander and serve hot with toast.",
      ],
    },
  },
  {
    match: ["wrap", "roll", "kathi", "quesadilla", "burrito", "quick dinner", "lunch"],
    recipe: {
      title: "Spiced Paneer Tikka Tortilla Wraps",
      description: "Smoky pan-seared paneer, creamy yogurt dressing, and crisp onions rolled in warm wheat wraps.",
      prepTime: "12 mins",
      servings: 2,
      difficulty: "Quick",
      macros: { protein: "25g", carbs: "36g", fat: "20g", calories: "424 kcal" },
      requiredIngredients: [
        "Whole Wheat Tortilla Wraps",
        "Fresh Malai Paneer",
        "Natural Greek Yogurt",
        "Cheddar Cheese Slices",
        "Red Onions",
        "Kashmiri Red Chilli Powder",
        "Royal Garam Masala",
        "Fresh Coriander",
        "Amul Butter",
        "Tata Salt",
      ],
      steps: [
        "Toss paneer strips with Greek yogurt, Kashmiri red chilli powder, garam masala, and salt.",
        "Sear marinated paneer in a buttered pan on high heat until lightly charred at the edges (4–5 mins).",
        "Warm whole wheat tortilla wraps on a dry tawa for 20 seconds per side.",
        "Layer a cheddar cheese slice, spiced paneer, sliced red onions, and coriander down the center.",
        "Roll tightly, crisp seam-side down on the tawa for 1 minute, slice diagonally, and enjoy.",
      ],
    },
  },
  {
    match: ["dal", "rice", "comfort", "tadka", "khichdi", "pulao", "lunch"],
    recipe: {
      title: "Homestyle Dal Tadka & Steamed Basmati",
      description: "Comforting golden toor dal finished with sizzling garlic-chilli butter tadka over fluffy basmati rice.",
      prepTime: "22 mins",
      servings: 2,
      difficulty: "Easy",
      macros: { protein: "19g", carbs: "54g", fat: "12g", calories: "402 kcal" },
      requiredIngredients: [
        "Unpolished Toor Dal",
        "India Gate Classic Basmati Rice",
        "Hybrid Tomatoes",
        "Red Onions",
        "Fresh Garlic",
        "Green Chillies",
        "Turmeric Powder",
        "Kashmiri Red Chilli Powder",
        "Amul Butter",
        "Fresh Coriander",
        "Tata Salt",
      ],
      steps: [
        "Rinse toor dal and pressure cook with turmeric, salt, and water for 3 whistles until creamy.",
        "Rinse and simmer aged basmati rice (1:2 ratio) covered on low heat for 12 minutes until fluffy.",
        "In a small tadka pan, heat butter and sizzle sliced garlic, green chillies, and chopped onions until aromatic.",
        "Add tomatoes and Kashmiri red chilli powder, cook 2 minutes, and pour sizzling tadka over the dal.",
        "Garnish with fresh coriander and serve over steaming basmati rice.",
      ],
    },
  },
  {
    match: ["pizza", "snack", "party", "movie", "cheese", "maggi", "noodles"],
    recipe: {
      title: "10-Min Loaded Paneer & Cheese Flatbread Pizza",
      description: "Crispy stone-baked thin crust topped with spiced tomato-garlic sauce, paneer, and melted cheddar.",
      prepTime: "10 mins",
      servings: 2,
      difficulty: "Quick",
      macros: { protein: "20g", carbs: "44g", fat: "19g", calories: "428 kcal" },
      requiredIngredients: [
        "Stone-Baked Thin Pizza Base",
        "Cheddar Cheese Slices",
        "Fresh Malai Paneer",
        "Hybrid Tomatoes",
        "Red Onions",
        "Fresh Garlic",
        "Kashmiri Red Chilli Powder",
        "Amul Butter",
        "Lime Sparkling Water",
      ],
      steps: [
        "Quickly mash chopped tomatoes with minced garlic, butter, salt, and red chilli powder in a pan for 3 minutes.",
        "Spread the warm sauce over each thin pizza base and scatter sliced onions and spiced paneer cubes.",
        "Tear cheddar cheese slices generously across the top.",
        "Toast covered in a wide skillet (or oven at 200°C) for 5–6 minutes until the crust crisps and cheese bubbles.",
        "Slice hot and pair with chilled lime sparkling water.",
      ],
    },
  },
  {
    match: ["cheela", "chilla", "besan", "oats", "smoothie", "healthy", "mango", "apple", "yogurt"],
    recipe: {
      title: "Savory Besan Cheela & Mango Yogurt Bowl",
      description: "Protein-packed golden chickpea flour pancakes paired with chilled Greek yogurt and fresh fruit.",
      prepTime: "12 mins",
      servings: 2,
      difficulty: "Quick",
      macros: { protein: "21g", carbs: "38g", fat: "11g", calories: "335 kcal" },
      requiredIngredients: [
        "Fine Chana Besan",
        "Red Onions",
        "Hybrid Tomatoes",
        "Fresh Coriander",
        "Green Chillies",
        "Turmeric Powder",
        "Fortune Sunlite Sunflower Oil",
        "Tata Salt",
        "Natural Greek Yogurt",
        "Alphonso Mangoes",
      ],
      steps: [
        "Whisk besan, turmeric, salt, and water into a smooth pourable batter. Fold in chopped onion, tomato, chilli, and coriander.",
        "Lightly brush a hot tawa with sunflower oil, pour a ladle of batter, and swirl into a thin crepe.",
        "Cook 2 minutes per side until crisp and golden brown.",
        "Swirl chilled Greek yogurt into a bowl and top with diced Alphonso mango.",
        "Serve the warm savory cheelas alongside the cool fruit bowl.",
      ],
    },
  },
  {
    match: ["burger", "fries", "chips", "cold coffee", "chai"],
    recipe: {
      title: "Crispy Melted-Cheese Paneer Burgers",
      description: "Toasted sesame buns stacked with spiced paneer patties, cheddar melt, fresh tomato, and crunch.",
      prepTime: "15 mins",
      servings: 2,
      difficulty: "Easy",
      macros: { protein: "22g", carbs: "46g", fat: "21g", calories: "461 kcal" },
      requiredIngredients: [
        "Soft Sesame Burger Buns",
        "Fresh Malai Paneer",
        "Cheddar Cheese Slices",
        "Hybrid Tomatoes",
        "Red Onions",
        "Amul Butter",
        "Royal Garam Masala",
        "Classic Salted Potato Chips",
        "Classic Cold Coffee Can",
      ],
      steps: [
        "Slice paneer into thick slabs, season with garam masala, chilli powder, and salt, and sear in butter until golden.",
        "Top each hot paneer slab with a cheddar cheese slice and cover for 30 seconds to melt.",
        "Split and lightly toast sesame burger buns in the same buttered pan.",
        "Stack tomato slices, crisp red onion rings, and cheesy seared paneer inside the buns.",
        "Serve with salted potato chips and a chilled cold coffee can.",
      ],
    },
  },
];

function buildMockRecipe(query: string, servings?: number, hasImage?: boolean): RecipePayload {
  const q = (query || "").toLowerCase().trim();
  let chosen = MOCK_RECIPES[0].recipe;

  if (hasImage && !q) {
    chosen = MOCK_RECIPES[1].recipe;
  } else {
    let bestScore = 0;
    for (const candidate of MOCK_RECIPES) {
      let score = 0;
      for (const kw of candidate.match) {
        if (q.includes(kw)) score += kw.length;
      }
      if (score > bestScore) {
        bestScore = score;
        chosen = candidate.recipe;
      }
    }
    // If user asked something arbitrary without matching keywords, tailor title nicely
    if (bestScore === 0 && q.length > 2) {
      const prettyTitle = query
        .trim()
        .replace(/\bfor\s+\d+\b/i, "")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
      chosen = {
        ...MOCK_RECIPES[0].recipe,
        title: `Quick ${prettyTitle}`,
        description: `Smart 10–15 minute ZapCart recipe crafted for "${query.trim()}" using fresh in-stock pantry staples.`,
      };
    }
  }

  return {
    ...chosen,
    servings: servings && servings > 0 ? Math.min(12, servings) : chosen.servings,
    source: "smart-mock",
    detectedFromImage: Boolean(hasImage),
  };
}

function parseJsonResponse(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate) as Record<string, unknown>;
}

function extractInlineImage(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  if (/^[A-Za-z0-9+/=\s]{40,}$/.test(dataUrl)) {
    return { mimeType: "image/jpeg", data: dataUrl.replace(/\s+/g, "") };
  }
  return null;
}

export async function generateRecipe(params: {
  query: string;
  servings?: number;
  imageBase64?: string;
}): Promise<RecipePayload> {
  const { query, servings, imageBase64 } = params;
  const hasImage = Boolean(imageBase64 && imageBase64.length > 20);

  if (!env.geminiApiKey) {
    return buildMockRecipe(query, servings, hasImage);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
    const targetServings = servings && servings > 0 ? Math.min(12, servings) : 2;

    const systemPrompt = `You are Recipe Rover, the AI chef inside ZapCart (an instant 10-minute Indian grocery delivery app).
Return STRICT valid JSON only (no markdown fences, no commentary) matching this exact schema:
{
  "title": string,
  "description": string,
  "prepTime": string,
  "servings": number,
  "difficulty": "Quick" | "Easy" | "Medium",
  "macros": {
    "protein": string,
    "carbs": string,
    "fat": string,
    "calories": string
  },
  "steps": string[],
  "requiredIngredients": string[]
}
Rules:
- Keep steps crisp (4-6 clear steps) and realistic for home cooking.
- Keep requiredIngredients as clean short grocery names (e.g., "Fresh Malai Paneer", "Hybrid Tomatoes", "Amul Butter", "Red Onions", "Royal Garam Masala") — 6 to 11 items.
- Prefer everyday Indian grocery staples when appropriate.
- Target servings: ${targetServings}.`;

    const userPrompt = hasImage
      ? query?.trim()
        ? `Analyze the uploaded food/fridge photo and create a recipe matching: "${query.trim()}"`
        : `Identify the dish or ingredients visible in this photo and suggest the best quick home recipe using them.`
      : `Create a delicious recipe for: "${query.trim()}"`;

    const contents: Array<Record<string, unknown> | string> = [systemPrompt, userPrompt];

    if (hasImage && imageBase64) {
      const inline = extractInlineImage(imageBase64);
      if (inline) {
        contents.push({
          inlineData: {
            mimeType: inline.mimeType,
            data: inline.data,
          },
        });
      }
    }

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const text = response.text || "";
    const parsed = parseJsonResponse(text);

    const macros = (parsed.macros as Record<string, unknown>) || {};
    return {
      title: String(parsed.title || "Chef's Quick Special"),
      description: String(parsed.description || "Freshly curated by Recipe Rover AI."),
      prepTime: String(parsed.prepTime || "15 mins"),
      servings: Number(parsed.servings) || targetServings,
      difficulty:
        parsed.difficulty === "Medium" || parsed.difficulty === "Quick" ? parsed.difficulty : "Easy",
      macros: {
        protein: String(macros.protein || "18g"),
        carbs: String(macros.carbs || "32g"),
        fat: String(macros.fat || "14g"),
        calories: String(macros.calories || "340 kcal"),
      },
      steps: Array.isArray(parsed.steps) ? parsed.steps.map(String).slice(0, 8) : [],
      requiredIngredients: Array.isArray(parsed.requiredIngredients)
        ? parsed.requiredIngredients.map(String).slice(0, 14)
        : [],
      source: "gemini",
      detectedFromImage: hasImage,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`⚠️  Gemini call failed (${message}). Using smart mock recipe fallback.`);
    return buildMockRecipe(query, servings, hasImage);
  }
}
