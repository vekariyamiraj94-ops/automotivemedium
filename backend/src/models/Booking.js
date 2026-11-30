import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    // 6 Dedicated Simple Booking Fields
    customerName: {
      type: String,
      trim: true,
      default: '',
    },
    phoneNumber: {
      type: String,
      trim: true,
      default: '',
    },
    vehicleName: {
      type: String,
      trim: true,
      default: '',
    },
    vehicleNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    serviceType: {
      type: String,
      trim: true,
      default: 'General Service',
    },

    // Relational references for ecosystem compatibility (Optional)
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    serviceCentre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCentre',
      default: null,
    },
    servicePackages: [
      {
        package: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'ServicePackage',
        },
        name: String,
        price: Number,
      },
    ],
    partsUsed: [
      {
        part: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'InventoryPart',
        },
        name: String,
        quantity: { type: Number, default: 1 },
        unitPrice: Number,
        totalPrice: Number,
      },
    ],
    status: {
      type: String,
      enum: [
        'Booked',
        'Inspection',
        'In Progress',
        'Parts Replacement',
        'Ready',
        'Completed',
        'Cancelled',
      ],
      default: 'Booked',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    scheduledDate: {
      type: Date,
      default: Date.now,
    },
    labourCost: {
      type: Number,
      default: 0,
    },
    partsCost: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
    },
    assignedMechanic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    serviceAdvisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerFeedbackRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    smsNotification: {
      sent: { type: Boolean, default: false },
      provider: { type: String, default: null },
      messageId: { type: String, default: null },
      status: { type: String, default: 'pending' },
      recipient: { type: String, default: null },
      sentAt: { type: Date, default: null },
      error: { type: String, default: null },
      retryCount: { type: Number, default: 0 },
    },
    completedAt: {
      type: Date,
      default: null,
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

// Compound and single indexes for ultra-fast queries & aggregation performance
bookingSchema.index({ status: 1, bookingDate: -1 });
bookingSchema.index({ status: 1, scheduledDate: -1 });
bookingSchema.index({ status: 1, completedAt: -1 });
bookingSchema.index({ customerName: 1 });
bookingSchema.index({ phoneNumber: 1 });
bookingSchema.index({ vehicleNumber: 1 });
bookingSchema.index({ serviceCentre: 1, createdAt: -1 });
bookingSchema.index({ customer: 1 });
bookingSchema.index({ vehicle: 1 });
bookingSchema.index({ createdAt: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
