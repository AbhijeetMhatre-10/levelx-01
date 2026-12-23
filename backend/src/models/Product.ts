import mongoose, { Schema, type Document } from "mongoose";

export interface ProductEntity {
  id: string;
  name: string;
  brand: string;
  category: string;
  unit: string;
  price: number;
  mrp: number;
  discountPercent: number;
  imageUrl: string;
  stock: number;
  tags: string[];
  etaMinutes: number;
  description?: string;
  shelfLife?: string;
  countryOfOrigin?: string;
  keywords?: string[];
}

export interface ProductDocument extends Omit<ProductEntity, "id">, Document {
  id: string;
}

const ProductSchema = new Schema<ProductDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true },
    brand: { type: String, required: true },
    category: { type: String, required: true, index: true },
    unit: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    discountPercent: { type: Number, required: true, default: 0 },
    imageUrl: { type: String, required: true },
    stock: { type: Number, required: true, default: 0 },
    tags: { type: [String], default: [] },
    etaMinutes: { type: Number, default: 8 },
    description: { type: String, default: "" },
    shelfLife: { type: String, default: "" },
    countryOfOrigin: { type: String, default: "India" },
    keywords: { type: [String], default: [] },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ProductSchema.index({ name: "text", brand: "text", category: "text", tags: "text", keywords: "text" });

export const ProductModel =
  (mongoose.models.Product as mongoose.Model<ProductDocument>) ||
  mongoose.model<ProductDocument>("Product", ProductSchema);
