import mongoose, { Schema } from "mongoose";

const themeConfigSchema = new Schema({
  primaryColor: { type: String, default: "#0f172a" }, // Slate-900 or similar
  secondaryColor: { type: String, default: "#f1f5f9" }, // Slate-100
  accentColor: { type: String, default: "#3b82f6" }, // Blue-500
  backgroundColor: { type: String, default: "#ffffff" },
  textColor: { type: String, default: "#0f172a" },
  fontFamily: { type: String, default: "system-ui" }, // For Apple font
  radius: { type: String, default: "0.5rem" },
}, { timestamps: true });

export const ThemeConfig = mongoose.models.ThemeConfig || mongoose.model("ThemeConfig", themeConfigSchema);
