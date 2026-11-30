import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide customer name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide a contact phone number'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    serviceCentre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCentre',
      default: null,
    },
    serviceCentreName: {
      type: String,
      default: '',
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Please enter inquiry message'],
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Resolved'],
      default: 'New',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast searching and filtering
inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ phone: 1 });
inquirySchema.index({ name: 'text', message: 'text' });

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
