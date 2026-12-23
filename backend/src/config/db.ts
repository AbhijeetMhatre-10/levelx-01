import mongoose from "mongoose";
import { env } from "./env.js";

let isMongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongoUri) {
    console.log("ℹ️  MONGO_URI not set — running with built-in in-memory seeded store.");
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    isMongoConnected = true;
    console.log(`✅ Connected to MongoDB (${mongoose.connection.name})`);
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`⚠️  Could not connect to MongoDB (${message}). Falling back to in-memory store.`);
    isMongoConnected = false;
    return false;
  }
}

export function usingMongo(): boolean {
  return isMongoConnected && mongoose.connection.readyState === 1;
}
