import Complaint from '../models/Complaint.js';
import Comment from '../models/Comment.js';
import Vote from '../models/Vote.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import logger from '../utils/logger.js';

// Create Complaint
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, location, priority, images } = req.body;

    const newComplaint = new Complaint({
      title,
      description,
      category,
      location,
      priority: priority || 'medium',
      images: images || [],
      createdBy: req.userId,
    });

    await newComplaint.save();

    // Update user complaint count
    await User.findByIdAndUpdate(req.userId, {
      $inc: { totalComplaints: 1 },
    });

    // Log activity
    await ActivityLog.create({
      userId: req.userId,
      type: 'complaint_created',
      description: `Created complaint: ${title}`,
      relatedObjectType: 'Complaint',
      relatedObjectId: newComplaint._id,
    });

    logger.info(`✅ Complaint created: ${newComplaint.complaintId}`);

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: newComplaint,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Complaints (with filters)
export const getAllComplaints = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, category, priority, sortBy = 'createdAt' } = req.query;

    let query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const skip = (page - 1) * limit;

    let sortObj = {};
    if (sortBy === 'votes') {
      sortObj = { votes: -1 };
    } else if (sortBy === 'recent') {
      sortObj = { createdAt: -1 };
    } else {
      sortObj = { createdAt: -1 };
    }

    const complaints = await Complaint.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'fullName profileImage reputation')
      .populate('assignedTo', 'fullName')
      .populate('comments');

    const total = await Complaint.countDocuments(query);

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Complaint
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'fullName profileImage reputation')
      .populate('assignedTo', 'fullName')
      .populate({
        path: 'comments',
        populate: {
          path: 'userId',
          select: 'fullName profileImage',
        },
      });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// Update Complaint (Only by creator or admin)
export const updateComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, response } = req.body;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Check authorization
    if (
      complaint.createdBy.toString() !== req.userId &&
      req.user.role !== 'admin' &&
      req.user.role !== 'official'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this complaint',
      });
    }

    // Update fields
    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (priority) complaint.priority = priority;
    if (status) {
      const oldStatus = complaint.status;
      complaint.status = status;

      // Update resolved count if status changed to Resolved
      if (oldStatus !== 'Resolved' && status === 'Resolved') {
        complaint.resolvedAt = new Date();
        await User.findByIdAndUpdate(complaint.createdBy, {
          $inc: { resolvedComplaints: 1 },
        });
      }
    }
    if (response) {
      complaint.response = response;
      complaint.respondedBy = req.userId;
      complaint.respondedAt = new Date();
    }

    await complaint.save();

    // Log activity
    await ActivityLog.create({
      userId: req.userId,
      type: 'complaint_updated',
      description: `Updated complaint: ${complaint.complaintId}`,
      relatedObjectType: 'Complaint',
      relatedObjectId: complaint._id,
    });

    logger.info(`✅ Complaint updated: ${complaint.complaintId}`);

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Complaint
export const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (complaint.createdBy.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this complaint',
      });
    }

    await Complaint.findByIdAndDelete(req.params.id);

    logger.info(`✅ Complaint deleted: ${complaint.complaintId}`);

    return res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Vote on Complaint
export const voteComplaint = async (req, res, next) => {
  try {
    const { complaintId } = req.params;
    const { voteType = 'upvote' } = req.body;

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({
      userId: req.userId,
      complaintId,
    });

    if (existingVote) {
      // Remove vote if user is voting again
      await Vote.findByIdAndDelete(existingVote._id);
      complaint.votes -= 1;
      complaint.voterIds = complaint.voterIds.filter(
        (id) => id.toString() !== req.userId
      );
    } else {
      // Add new vote
      await Vote.create({
        userId: req.userId,
        complaintId,
        voteType,
      });
      complaint.votes += 1;
      complaint.voterIds.push(req.userId);
    }

    await complaint.save();

    logger.info(`✅ Vote recorded for complaint: ${complaintId}`);

    return res.status(200).json({
      success: true,
      message: existingVote ? 'Vote removed' : 'Vote recorded',
      votes: complaint.votes,
      hasVoted: !existingVote,
    });
  } catch (error) {
    next(error);
  }
};
