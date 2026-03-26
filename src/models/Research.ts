import mongoose from 'mongoose';

export interface IResearch extends mongoose.Document {
  title: string;
  abstract: string;
  documentUrl?: string;
  link?: string;
  type: 'research_paper' | 'patent';
  publicationDate?: Date;
  isVisible: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ResearchSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for this research paper or patent.'],
    maxlength: [200, 'Title cannot be more than 200 characters'],
  },
  abstract: {
    type: String,
    required: [true, 'Please provide an abstract.'],
    maxlength: [2000, 'Abstract cannot be more than 2000 characters'],
  },
  documentUrl: {
    type: String,
    default: null,
  },
  link: {
    type: String,
    default: null,
  },
  type: {
    type: String,
    enum: ['research_paper', 'patent'],
    default: 'research_paper',
  },
  publicationDate: {
    type: Date,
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

export const Research = mongoose.models.Research || mongoose.model('Research', ResearchSchema);
