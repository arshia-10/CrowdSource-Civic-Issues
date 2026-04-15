import mongoose from 'mongoose';

const postCommentSchema = new mongoose.Schema(
  {
    // Relationships
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityPost',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    parentCommentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PostComment',
      sparse: true, // For nested replies
    },

    // Content
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      minlength: [1, 'Comment cannot be empty'],
      maxlength: [2000, 'Comment must not exceed 2000 characters'],
    },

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

    // Status
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
postCommentSchema.index({ postId: 1, createdAt: -1 });
postCommentSchema.index({ userId: 1, createdAt: -1 });
postCommentSchema.index({ parentCommentId: 1 }); // For nested replies

const PostComment = mongoose.model('PostComment', postCommentSchema);

export default PostComment;
