import mongoose, { Schema, type Document } from "mongoose";

export interface OrderItemInput {
  productId: string;
  name: string;
  unit: string;
  price: number;
  mrp: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderEntity {
  orderId: string;
  items: OrderItemInput[];
  itemTotal: number;
  deliveryCharge: number;
  handlingFee: number;
  discount: number;
  promoCode: string | null;
  grandTotal: number;
  etaMinutes: number;
  address: string;
  status: "confirmed" | "packing" | "out_for_delivery" | "delivered";
  createdAt: string;
}

export interface OrderDocument extends Omit<OrderEntity, "createdAt">, Document {}

const OrderItemSchema = new Schema<OrderItemInput>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    unit: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<OrderDocument>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    items: { type: [OrderItemSchema], required: true },
    itemTotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    handlingFee: { type: Number, required: true },
    discount: { type: Number, required: true, default: 0 },
    promoCode: { type: String, default: null },
    grandTotal: { type: Number, required: true },
    etaMinutes: { type: Number, required: true, default: 8 },
    address: { type: String, default: "Koregaon Park, Pune" },
    status: {
      type: String,
      enum: ["confirmed", "packing", "out_for_delivery", "delivered"],
      default: "confirmed",
    },
  },
  { timestamps: true, versionKey: false }
);

export const OrderModel =
  (mongoose.models.Order as mongoose.Model<OrderDocument>) ||
  mongoose.model<OrderDocument>("Order", OrderSchema);
