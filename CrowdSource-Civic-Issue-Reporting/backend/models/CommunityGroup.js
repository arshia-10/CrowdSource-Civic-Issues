import mongoose from 'mongoose';

const communityGroupSchema = new mongoose.Schema(
  {
    // Group Details
    name: {
      type: String,
      required: [true, 'Group name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: [1000, 'Description must not exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: [
        'Environment',
        'Safety',
        'Cleanliness',
        'Transportation',
        'Health',
        'Education',
      ],
      required: true,
      index: true,
    },

    // Members Management
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
      },
    ],
    memberCount: {
      type: Number,
      default: 0,
    },
    founders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // Media
    groupImage: {
      type: String,
      default: null,
    },

    // External communication link (e.g., WhatsApp group)
    whatsappLink: {
      type: String,
      default: null,
    },

    // Activity Tracking
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    totalPosts: {
      type: Number,
      default: 0,
    },

    // Group Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
communityGroupSchema.index({ category: 1, isActive: 1 });
communityGroupSchema.index({ lastActivity: -1 });
communityGroupSchema.index({ memberCount: -1 });

const CommunityGroup = mongoose.model('CommunityGroup', communityGroupSchema);

export default CommunityGroup;
