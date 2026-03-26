import mongoose from "mongoose";

const LinkedInSchema = new mongoose.Schema({
  fullName: String,
  headline: String,
  location: String,
  about: String,
  profileImage: String, // Cloudinary URL
  coverImage: String,   // Cloudinary URL
  profileUrl: String,
  experience: [{
    title: String,
    company: String,
    location: String,
    startDate: String, // String for flexibility (e.g., "Jan 2020")
    endDate: String,
    isCurrent: Boolean,
    description: String,
  }],
  education: [{
    school: String,
    degree: String,
    fieldOfStudy: String,
    startDate: String,
    endDate: String,
  }],
  skills: [String],
}, { timestamps: true });

export default mongoose.models.LinkedIn || mongoose.model("LinkedIn", LinkedInSchema);