import mongoose, { Schema } from "mongoose";

const experienceSchema = new Schema(
  {
    position: { type: String, required: true },
    company: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "Present" },
    description: { type: String, default: "" },
    location: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Experience = mongoose.models.Experience || mongoose.model("Experience", experienceSchema);
