import mongoose, { Schema, Document } from 'mongoose';

export interface IVisitor extends Document {
  ip: string;
  userAgent: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  region?: string;
  country?: string;
  countryCode?: string;
  isMobile: boolean;
  referrer?: string;
  timestamp: Date;
}

const VisitorSchema = new Schema<IVisitor>({
  ip: { type: String, required: true },
  userAgent: { type: String, required: true },
  latitude: { type: Number },
  longitude: { type: Number },
  city: { type: String },
  region: { type: String },
  country: { type: String },
  countryCode: { type: String },
  isMobile: { type: Boolean, default: false },
  referrer: { type: String },
  timestamp: { type: Date, default: Date.now },
});

// Avoid recompiling model
const Visitor = mongoose.models.Visitor || mongoose.model<IVisitor>('Visitor', VisitorSchema);
export default Visitor;
