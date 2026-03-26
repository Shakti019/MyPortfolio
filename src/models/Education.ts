import mongoose, { Schema } from "mongoose";

const educationSchema = new Schema(
  {
    degree: { type: String, required: true },
    school: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "Present" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Education = mongoose.models.Education || mongoose.model("Education", educationSchema);
