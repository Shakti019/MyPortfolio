import mongoose, { Schema } from "mongoose";

const heroSchema = new Schema({
  title: { type: String, default: "Building Digital Experiences" },
  subtitle: { type: String, default: "Full Stack Developer" },
  description: { type: String, default: "I build accessible, pixel-perfect, performant, and delightful web experiences." },
  imageUrl: { type: String, default: "" },
});

const aboutSchema = new Schema({
  title: { type: String, default: "About Me" },
  content: { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  resumeUrl: { type: String, default: "" },
});

const contactSchema = new Schema({
  email: { type: String, default: "" },
  phone: { type: String, default: "" },
  github: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  twitter: { type: String, default: "" },
  address: { type: String, default: "" },
});

const pageContentSchema = new Schema(
  {
    hero: heroSchema,
    about: aboutSchema,
    contact: contactSchema,
  },
  { timestamps: true }
);

export const PageContent = mongoose.models.PageContent || mongoose.model("PageContent", pageContentSchema);
