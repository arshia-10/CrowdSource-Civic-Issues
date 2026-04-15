import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    // User Activity
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Activity Details
    type: {
      type: String,
      enum: [
        'complaint_created',
        'complaint_updated',
        'complaint_resolved',
        'joined_group',
        'posted_comment',
        'voted',
        'profile_updated',
        'post_created',
        'group_created',
      ],
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Completed', 'In Progress', 'Pending'],
      default: 'Completed',
    },

    // Related Objects
    relatedObjectType: {
      type: String,
      enum: ['Complaint', 'Community', 'Service', 'Profile', 'Post', 'Group'],
      sparse: true,
    },
    relatedObjectId: {
      type: mongoose.Schema.Types.ObjectId,
      sparse: true,
      index: true,
    },

    // IP and Device Info (for security tracking)
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
activityLogSchema.index({ userId: 1, createdAt: -1 });
activityLogSchema.index({ type: 1, createdAt: -1 });
activityLogSchema.index({ createdAt: -1 });

// TTL Index: Auto-delete activity logs after 90 days
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

export default ActivityLog;
