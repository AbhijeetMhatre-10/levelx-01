import { Router } from "express";
import { createOrder, getOrderById } from "../services/store.js";

const router = Router();

// POST /api/orders
router.post("/", async (req, res) => {
  try {
    const { items, promoCode, address } = req.body as {
      items?: { productId: string; quantity: number }[];
      promoCode?: string;
      address?: string;
    };

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Please add at least one item to place an order." });
      return;
    }

    const order = await createOrder({ items, promoCode, address });
    res.status(201).json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to place order.";
    console.error("POST /api/orders error:", err);
    res.status(400).json({ error: message });
  }
});

// GET /api/orders/:orderId
router.get("/:orderId", async (req, res) => {
  try {
    const order = await getOrderById(req.params.orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }
    res.json({ order });
  } catch (err) {
    console.error("GET /api/orders/:orderId error:", err);
    res.status(500).json({ error: "Failed to fetch order." });
  }
});

export default router;
