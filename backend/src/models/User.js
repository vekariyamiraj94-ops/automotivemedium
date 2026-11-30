import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'service_advisor', 'mechanic', 'customer'],
      default: 'customer',
    },
    serviceCentre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCentre',
      default: null,
    },
    phone: {
      type: String,
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    notifications: {
      emailNotifications: { type: Boolean, default: true },
      bookingNotifications: { type: Boolean, default: true },
      bookingChannel: {
        type: String,
        enum: ['both', 'email', 'phone'],
        default: 'both',
      },
      alertEmail: {
        type: String,
        default: '',
        trim: true,
      },
      alertPhone: {
        type: String,
        default: '',
        trim: true,
      },
      smsProvider: {
        type: String,
        enum: ['fast2sms', 'twilio', 'none'],
        default: 'fast2sms',
      },
      fast2smsApiKey: {
        type: String,
        default: '',
        trim: true,
      },
      twilioAccountSid: {
        type: String,
        default: '',
        trim: true,
      },
      twilioAuthToken: {
        type: String,
        default: '',
        trim: true,
      },
      twilioPhoneNumber: {
        type: String,
        default: '',
        trim: true,
      },
      lowStockAlerts: { type: Boolean, default: true },
      serviceUpdates: { type: Boolean, default: true },
    },
    language: {
      type: String,
      enum: ['English', 'Hindi', 'Gujarati'],
      default: 'English',
    },
    dateFormat: {
      type: String,
      enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
      default: 'DD/MM/YYYY',
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password helper
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model('User', userSchema);
