import Comment from '../models/Comment.js';
import Complaint from '../models/Complaint.js';
import logger from '../utils/logger.js';

// Create Comment on Complaint
export const createComment = async (req, res, next) => {
  try {
    const { complaintId } = req.params;
    const { text } = req.body;

    // Check if complaint exists
    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Create comment
    const newComment = new Comment({
      complaintId,
      userId: req.userId,
      text,
    });

    await newComment.save();

    // Add comment to complaint
    complaint.comments.push(newComment._id);
    await complaint.save();

    // Populate user details
    await newComment.populate('userId', 'fullName profileImage');

    logger.info(`✅ Comment added to complaint: ${complaintId}`);

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: newComment,
    });
  } catch (error) {
    next(error);
  }
};

// Get Comments on Complaint
export const getComments = async (req, res, next) => {
  try {
    const { complaintId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const comments = await Comment.find({ complaintId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'fullName profileImage reputation');

    const total = await Comment.countDocuments({ complaintId });

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// Update Comment
export const updateComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Check authorization
    if (comment.userId.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this comment',
      });
    }

    comment.text = text;
    comment.isEdited = true;
    comment.editedAt = new Date();

    await comment.save();

    logger.info(`✅ Comment updated: ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Comment
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Check authorization
    if (comment.userId.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this comment',
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    // Remove from complaint
    await Complaint.findByIdAndUpdate(comment.complaintId, {
      $pull: { comments: req.params.id },
    });

    logger.info(`✅ Comment deleted: ${req.params.id}`);

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Like Comment
export const likeComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Check if user already liked
    const hasLiked = comment.likedBy.includes(req.userId);

    if (hasLiked) {
      comment.likedBy = comment.likedBy.filter(
        (id) => id.toString() !== req.userId
      );
      comment.likes -= 1;
    } else {
      comment.likedBy.push(req.userId);
      comment.likes += 1;
    }

    await comment.save();

    logger.info(`✅ Comment like toggled: ${req.params.id}`);

    return res.status(200).json({
      success: true,
      message: hasLiked ? 'Like removed' : 'Like added',
      likes: comment.likes,
      hasLiked: !hasLiked,
    });
  } catch (error) {
    next(error);
  }
};
