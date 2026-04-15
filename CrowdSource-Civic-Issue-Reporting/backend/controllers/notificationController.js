import Notification from '../models/Notification.js';
import logger from '../utils/logger.js';

// Get User Notifications
export const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, isRead } = req.query;

    let query = { userId: req.userId };

    if (isRead !== undefined) {
      query.isRead = isRead === 'true';
    }

    const skip = (page - 1) * limit;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      userId: req.userId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      total,
      unreadCount,
      page: parseInt(page),
      limit: parseInt(limit),
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

// Mark Notification as Read
export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// Mark All Notifications as Read
export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.userId, isRead: false },
      { isRead: true }
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
};

// Delete Notification
export const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    logger.info(`✅ Notification deleted: ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Create Notification (Internal use)
export const createNotification = async (
  userId,
  title,
  message,
  type,
  relatedObjectType,
  relatedObjectId,
  actionUrl
) => {
  try {
    const notification = new Notification({
      userId,
      title,
      message,
      type,
      relatedObjectType,
      relatedObjectId,
      actionUrl,
    });

    await notification.save();

    logger.info(`✅ Notification created for user: ${userId}`);

    return notification;
  } catch (error) {
    logger.error('Error creating notification:', error.message);
  }
};

// Get Unread Notifications Count
export const getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await Notification.countDocuments({
      userId: req.userId,
      isRead: false,
      isDeleted: false,
    });

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};
