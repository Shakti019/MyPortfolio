import mongoose from 'mongoose';

export interface IProject extends mongoose.Document {
  githubId?: string;
  title: string;
  description: string;
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
  tags?: string[];
  isVisible: boolean;
  startDate?: Date;
  endDate?: Date;
  isCurrentlyWorking?: boolean;
  readme?: string;
  fileStructure?: any[];
}

const ProjectSchema = new mongoose.Schema({
  githubId: {
    type: String,
    sparse: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a title for this project.'],
    maxlength: [100, 'Title cannot be more than 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Please provide a description for this project.'],
  },
  image: {
    type: String, // Cloudinary URL
  },
  githubUrl: {
    type: String,
  },
  liveUrl: {
    type: String,
  },
  tags: {
    type: [String],
    default: []
  },
  isVisible: {
    type: Boolean,
    default: false,
  },
  startDate: {
    type: Date,
  },
  endDate: {
    type: Date,
  },
  isCurrentlyWorking: {
    type: Boolean,
    default: false,
  },
  readme: {
    type: String,
  },
  fileStructure: {
    type: [Object],
    default: undefined,
  },
}, { timestamps: true });

// Prevent overwrite if compiling multiple times in dev
export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
