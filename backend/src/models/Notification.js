import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      default: 'New Service Booking',
    },
    message: {
      type: String,
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    bookingNumber: {
      type: String,
      default: '',
    },
    customerName: {
      type: String,
      default: '',
    },
    phoneNumber: {
      type: String,
      default: '',
    },
    vehicleName: {
      type: String,
      default: '',
    },
    vehicleNumber: {
      type: String,
      default: '',
    },
    serviceType: {
      type: String,
      default: '',
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    channel: {
      type: String,
      enum: ['both', 'email', 'phone', 'in-app'],
      default: 'in-app',
    },
    recipientEmail: {
      type: String,
      default: '',
    },
    recipientPhone: {
      type: String,
      default: '',
    },
    status: {
      emailStatus: { type: String, default: 'sent' }, // 'sent' | 'pending' | 'skipped' | 'failed'
      smsStatus: { type: String, default: 'sent' }, // 'sent' | 'pending' | 'skipped' | 'failed'
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);
