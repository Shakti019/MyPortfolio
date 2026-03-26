import mongoose from 'mongoose';

export interface IAchievement extends mongoose.Document {
  title: string;
  description: string;
  image?: string; // Cloudinary URL
  category?: string;
  date?: Date;
  credentialUrl?: string;
  isVisible: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const AchievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for this achievement.'],
    maxlength: [150, 'Title cannot be more than 150 characters'],
  },
  description: {
    type: String,
    required: [true, 'Please provide a description.'],
    maxlength: [1000, 'Description cannot be more than 1000 characters'],
  },
  image: {
    type: String, // Cloudinary URL
    default: null,
  },
  category: {
    type: String,
    default: null, // e.g., 'Award', 'Certification', 'Recognition', etc.
  },
  date: {
    type: Date,
    default: null,
  },
  credentialUrl: {
    type: String,
    default: null,
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Achievement || mongoose.model<IAchievement>('Achievement', AchievementSchema);
