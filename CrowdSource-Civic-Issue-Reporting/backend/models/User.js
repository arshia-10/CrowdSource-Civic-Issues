import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    // Firebase Integration
    uid: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    // Authentication
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      index: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email'
      ],
    },
    mobile: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit mobile number'],
    },
    password: {
      type: String,
      minlength: 8,
      select: false, // Don't return password by default
    },

    // Personal Information
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    dateOfBirth: Date,
    aadhaar: {
      type: String,
      unique: true,
      sparse: true,
      // Store encrypted in production
    },

    // Address
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pinCode: String,

    // Profile
    occupation: String,
    profileImage: {
      type: String,
      default: null,
    },
    avatar: String,
    bio: {
      type: String,
      maxlength: 500,
    },

    // Account Status
    role: {
      type: String,
      enum: ['citizen', 'official', 'admin'],
      default: 'citizen',
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },

    // Reputation System
    reputation: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalComplaints: {
      type: Number,
      default: 0,
    },
    resolvedComplaints: {
      type: Number,
      default: 0,
    },
    leaderboardRank: {
      type: Number,
      default: null,
    },

    // Badges
    badges: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Badge',
      },
    ],

    // Preferences
    preferences: {
      notifications: { type: Boolean, default: true },
      emailUpdates: { type: Boolean, default: true },
      smsAlerts: { type: Boolean, default: false },
      language: { type: String, default: 'en' },
      theme: { type: String, default: 'light' },
    },

    // Auth Methods
    authMethods: {
      type: [String],
      enum: ['password', 'otp', 'biometric', 'firebase'],
      default: ['password'],
    },
    rememberToken: String,

    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    lastLogin: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
userSchema.index({ email: 1, isActive: 1 });
userSchema.index({ mobile: 1, isActive: 1 });
userSchema.index({ reputation: -1 }); // For leaderboard queries
userSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);

export default User;
