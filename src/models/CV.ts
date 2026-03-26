import mongoose, { Schema, Document } from "mongoose"

export interface ICVS extends Document {
  title: string
  url: string
  fileSize?: number
  uploadedAt?: Date
}

const CVSchema = new Schema<ICVS>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    fileSize: { type: Number },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

export const CVs = (mongoose.models.CVs || mongoose.model<ICVS>("CVs", CVSchema)) as mongoose.Model<ICVS>
