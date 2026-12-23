import cors from "cors";
import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { connectDatabase, usingMongo } from "./config/db.js";
import { env } from "./config/env.js";
import aiRouter from "./routes/ai.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";
import productsRouter from "./routes/products.js";
import { ensureSeeded } from "./services/store.js";

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        env.corsOrigins.includes("*") ||
        env.corsOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1):(3000|5173|4173)$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Support base64 photo uploads for Recipe Rover Vision
app.use(express.json({ limit: "8mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "zapcart-backend",
    database: usingMongo() ? "mongodb" : "in-memory",
    aiMode: env.geminiApiKey ? "gemini" : "smart-mock",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/ai", aiRouter);

const frontendDist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));

if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (_req, res) => {
    res.sendFile(`${frontendDist}/index.html`);
  });
}

app.use((_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

async function start() {
  await connectDatabase();
  await ensureSeeded();

  app.listen(env.port, () => {
    console.log(`⚡ ZapCart backend listening on http://localhost:${env.port}`);
    console.log(`   Storage: ${usingMongo() ? "MongoDB" : "In-memory seeded store"}`);
    console.log(`   Recipe Rover AI: ${env.geminiApiKey ? `Gemini (${env.geminiModel})` : "Smart mock fallback"}`);
  });
}

start().catch((err) => {
  console.error("Failed to start ZapCart backend:", err);
  process.exit(1);
});
