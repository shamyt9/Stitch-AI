import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  fabricType: { type: String, required: true },
  price: { type: Number, required: true },
  colors: { type: [String], default: [] },
  fabricSize: { type: String },
  weightCategory: { type: String },
  thickness: { type: String },
  stretchability: { type: String },
  transparency: { type: String },
  pattern: { type: String },
  suitableFor: { type: [String], default: [] },
  season: { type: String },
  gender: { type: String },
  stockQuantity: { type: Number, default: 0 },
  tryOnCount: { type: Number, default: 0 },
  description: { type: String, required: true },
  images: [{ type: String }],
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", default: [] }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
