import { Router } from "express";
import { matchIngredientsToProducts } from "../services/recipeMatcher.js";
import { generateRecipe } from "../services/recipeRoverAI.js";
import { getAllProducts } from "../services/store.js";

const router = Router();

// POST /api/ai/recipe-rover
router.post("/recipe-rover", async (req, res) => {
  try {
    const { query, servings, imageBase64 } = req.body as {
      query?: string;
      servings?: number;
      imageBase64?: string;
    };

    const cleanQuery = typeof query === "string" ? query.trim() : "";
    const hasImage = typeof imageBase64 === "string" && imageBase64.trim().length > 20;

    if (!cleanQuery && !hasImage) {
      res.status(400).json({
        error: "Enter a dish name, craving, or upload a photo for Recipe Rover.",
      });
      return;
    }

    const parsedServings = Number(servings);
    const recipe = await generateRecipe({
      query: cleanQuery,
      servings: Number.isFinite(parsedServings) && parsedServings > 0 ? parsedServings : undefined,
      imageBase64: hasImage ? imageBase64 : undefined,
    });

    const catalog = await getAllProducts();
    const { matchedProducts, unmatchedIngredients } = matchIngredientsToProducts(
      recipe.requiredIngredients,
      catalog
    );

    const estimatedTotal = matchedProducts.reduce((sum, item) => sum + item.product.price, 0);

    res.json({
      recipe,
      matchedProducts,
      unmatchedIngredients,
      estimatedTotal,
    });
  } catch (err) {
    console.error("POST /api/ai/recipe-rover error:", err);
    res.status(500).json({ error: "Recipe Rover ran into an issue. Please try again." });
  }
});

export default router;
