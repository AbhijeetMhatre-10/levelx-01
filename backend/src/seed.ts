import mongoose from "mongoose";
import { connectDatabase, usingMongo } from "./config/db.js";
import { CATEGORIES, PRODUCTS_DATA } from "./data/productsData.js";
import { ProductModel } from "./models/Product.js";

async function runSeed() {
  const connected = await connectDatabase();

  if (!connected || !usingMongo()) {
    console.log(
      `✅ In-memory seed ready: ${PRODUCTS_DATA.length} products across ${CATEGORIES.length} categories.`
    );
    console.log("   (Set MONGO_URI in backend/.env to seed a live MongoDB database.)");
    return;
  }

  for (const product of PRODUCTS_DATA) {
    await ProductModel.findOneAndUpdate({ id: product.id }, product, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }

  const total = await ProductModel.countDocuments();
  console.log(`🌱 Upserted ${PRODUCTS_DATA.length} products into MongoDB (total docs: ${total}).`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
