import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
} from '../controllers/notificationController.js';
import { validateMongoId, validatePagination, handleValidationErrors } from '../middleware/validation.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get notifications
router.get(
  '/',
  validatePagination,
  handleValidationErrors,
  getNotifications
);

// Get unread count
router.get('/unread-count', getUnreadCount);

// Mark as read
router.put(
  '/:id/read',
  validateMongoId,
  handleValidationErrors,
  markAsRead
);

// Mark all as read
router.put('/read-all', markAllAsRead);

// Delete notification
router.delete(
  '/:id',
  validateMongoId,
  handleValidationErrors,
  deleteNotification
);

export default router;
