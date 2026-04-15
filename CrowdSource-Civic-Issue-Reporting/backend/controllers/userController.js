import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import ActivityLog from '../models/ActivityLog.js';
import logger from '../utils/logger.js';

// Get User Profile
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Update User Profile
export const updateUserProfile = async (req, res, next) => {
  try {
    const { fullName, occupation, bio, profileImage, preferences } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        fullName,
        occupation,
        bio,
        profileImage,
        preferences,
      },
      { new: true, runValidators: true }
    );

    // Log activity
    await ActivityLog.create({
      userId: req.userId,
      type: 'profile_updated',
      description: 'Profile updated',
      relatedObjectType: 'Profile',
      relatedObjectId: updatedUser._id,
    });

    logger.info(`✅ User profile updated: ${req.userId}`);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Leaderboard Position
export const getLeaderboardRank = async (req, res, next) => {
  try {
    // Find user rank based on reputation
    const userRank = await User.countDocuments({
      reputation: { $gt: req.user.reputation },
    });

    const topUsers = await User.find()
      .sort({ reputation: -1 })
      .limit(10)
      .select('fullName reputation totalComplaints resolvedComplaints profileImage');

    return res.status(200).json({
      success: true,
      currentUserRank: userRank + 1,
      topUsers,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Statistics
export const getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    const stats = {
      totalComplaints: user.totalComplaints,
      resolvedComplaints: user.resolvedComplaints,
      reputation: user.reputation,
      leaderboardRank: user.leaderboardRank,
      totalVotes: 0, // Will be calculated from votes
      totalComments: 0, // Will be calculated from comments
    };

    // Calculate additional stats if needed
    const complaints = await Complaint.find({ createdBy: req.userId });
    stats.pendingComplaints = complaints.filter((c) => c.status !== 'Resolved').length;

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Complaints
export const getUserComplaints = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let query = { createdBy: req.userId };

    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'fullName profileImage')
      .populate('assignedTo', 'fullName');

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

// Delete User Account (Soft Delete)
export const deleteUserAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.userId, {
      isActive: false,
      isBanned: true,
    });

    logger.info(`✅ User account deleted: ${req.userId}`);

    return res.status(200).json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Change Password
export const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.userId).select('+password');

    const isPasswordValid = await bcryptjs.compare(oldPassword, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Old password is incorrect',
      });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    logger.info(`✅ Password changed: ${req.userId}`);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Get User Activity Log
export const getActivityLog = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const activities = await ActivityLog.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ActivityLog.countDocuments({ userId: req.userId });

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      activities,
    });
  } catch (error) {
    next(error);
  }
};
