import mongoose from "mongoose";

const StitchingOrderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tailorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fabricImage: { type: String },
  measurements: {
    chest: { type: Number },
    waist: { type: Number },
    hip: { type: Number },
    length: { type: Number },
    shoulder: { type: Number },
    sleeve: { type: Number },
    notes: { type: String }
  },
  status: { 
    type: String, 
    enum: ["pending", "accepted", "rejected", "in-progress", "ready", "completed"], 
    default: "pending" 
  },
  price: { type: Number },
  category: { type: String }, // shirt, pant, etc
  description: { type: String },
  urgent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const StitchingOrder = mongoose.model("StitchingOrder", StitchingOrderSchema);
