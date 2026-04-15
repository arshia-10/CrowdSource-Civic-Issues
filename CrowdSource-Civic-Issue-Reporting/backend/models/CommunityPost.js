import mongoose from 'mongoose';

const communityPostSchema = new mongoose.Schema(
  {
    // Relationships
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityGroup',
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Content
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [300, 'Title must not exceed 300 characters'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      maxlength: [5000, 'Content must not exceed 5000 characters'],
    },

    // Media
    images: [
      {
        type: String, // URL
      },
    ],

    // Engagement
    likes: {
      type: Number,
      default: 0,
    },
    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PostComment',
      },
    ],
    shares: {
      type: Number,
      default: 0,
    },

    // Status
    isPinned: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },

    // Tracking
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
communityPostSchema.index({ groupId: 1, createdAt: -1 });
communityPostSchema.index({ authorId: 1, createdAt: -1 });
communityPostSchema.index({ isPinned: 1, createdAt: -1 });
communityPostSchema.index({ likes: -1 }); // For trending posts

const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);

export default CommunityPost;
