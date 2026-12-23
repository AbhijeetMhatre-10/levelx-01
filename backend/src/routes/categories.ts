import { Router } from "express";
import { getCategoriesWithCounts } from "../services/store.js";

const router = Router();

// GET /api/categories
router.get("/", async (_req, res) => {
  try {
    const categories = await getCategoriesWithCounts();
    res.json({ categories, count: categories.length });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    res.status(500).json({ error: "Failed to fetch categories." });
  }
});

export default router;
