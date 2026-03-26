import mongoose, { Schema } from "mongoose";

const optionSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    code: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: "5m", // Automatically delete after 5 minutes
    },
  },
  { timestamps: true }
);

export const OTP = mongoose.models.OTP || mongoose.model("OTP", optionSchema);
