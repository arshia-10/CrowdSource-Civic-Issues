import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    // Relationships
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Notification Details
    title: {
      type: String,
      required: [true, 'Notification title is required'],
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
    },
    type: {
      type: String,
      enum: ['update', 'announcement', 'success', 'warning', 'error'],
      default: 'update',
      index: true,
    },

    // Related Object
    relatedObjectType: {
      type: String,
      enum: ['complaint', 'post', 'group', 'system'],
      sparse: true,
    },
    relatedObjectId: {
      type: mongoose.Schema.Types.ObjectId,
      sparse: true,
    },

    // Status
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },

    // Action URL (for frontend navigation)
    actionUrl: String,
  },
  {
    timestamps: true,
  }
);

// TTL Index: Auto-delete notifications after 30 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

// Indexes for quick queries
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
