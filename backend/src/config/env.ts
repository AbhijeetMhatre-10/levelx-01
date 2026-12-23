import dotenv from "dotenv";

dotenv.config();

const rawOrigins = process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:3000";

export const env = {
  port: Number(process.env.PORT) || 3000,
  corsOrigins: rawOrigins
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGO_URI?.trim() || "",
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
  geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
};
