import mongoose, { Schema, Document } from 'mongoose';

export interface IContactMessage extends Document {
  email: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

const ContactMessageSchema = new Schema<IContactMessage>({
  email: { 
    type: String, 
    required: [true, 'Email is required'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  message: { 
    type: String, 
    required: [true, 'Message is required'],
    minlength: [10, 'Message must be at least 10 characters'],
    maxlength: [5000, 'Message cannot exceed 5000 characters'],
  },
  timestamp: { 
    type: Date, 
    default: Date.now,
  },
  read: {
    type: Boolean,
    default: false,
  },
});

const ContactMessage = mongoose.models.ContactMessage || mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);

export default ContactMessage;
