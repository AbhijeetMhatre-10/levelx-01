import { Router } from "express";
import { getProductById, getRecommendations, queryProducts } from "../services/store.js";

const router = Router();

// GET /api/products?category=&search=&limit=&tag=
router.get("/", async (req, res) => {
  try {
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : undefined;

    const products = await queryProducts({ category, search, limit, tag });
    res.json({ products, count: products.length });
  } catch (err) {
    console.error("GET /api/products error:", err);
    res.status(500).json({ error: "Failed to fetch products." });
  }
});

// GET /api/products/recommendations?cartIds=a,b,c&limit=6
// IMPORTANT: Registered before /:id so Express doesn't match "recommendations" as an id
router.get("/recommendations", async (req, res) => {
  try {
    const rawIds = typeof req.query.cartIds === "string" ? req.query.cartIds : "";
    const cartIds = rawIds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const limit = typeof req.query.limit === "string" ? Math.min(12, Math.max(1, Number(req.query.limit) || 6)) : 6;

    const recommendations = await getRecommendations(cartIds, limit);
    res.json({ products: recommendations, count: recommendations.length });
  } catch (err) {
    console.error("GET /api/products/recommendations error:", err);
    res.status(500).json({ error: "Failed to load recommendations." });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ error: "Product not found." });
      return;
    }
    res.json({ product });
  } catch (err) {
    console.error("GET /api/products/:id error:", err);
    res.status(500).json({ error: "Failed to fetch product." });
  }
});

export default router;
