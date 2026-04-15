import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema(
  {
    // Vote Details
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },

    // Vote Type
    voteType: {
      type: String,
      enum: ['upvote', 'downvote'],
      default: 'upvote',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure one vote per user per complaint
voteSchema.index({ userId: 1, complaintId: 1 }, { unique: true });

const Vote = mongoose.model('Vote', voteSchema);

export default Vote;
