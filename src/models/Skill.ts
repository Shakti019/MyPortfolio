import mongoose, { Schema } from "mongoose";

const skillSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: "Other" }, // Frontend, Backend, Tools, etc.
    level: { type: Number, min: 1, max: 100, default: 80 }, // Percentage
    icon: { type: String, default: "" }, // Icon name or URL
  },
  { timestamps: true }
);

export const Skill = mongoose.models.Skill || mongoose.model("Skill", skillSchema);
