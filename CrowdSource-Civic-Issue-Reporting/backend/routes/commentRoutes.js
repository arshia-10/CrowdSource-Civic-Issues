import express from 'express';
import {
  createComment,
  getComments,
  updateComment,
  deleteComment,
  likeComment,
} from '../controllers/commentController.js';
import {
  validateComment,
  validateMongoId,
  validatePagination,
  handleValidationErrors,
} from '../middleware/validation.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get comments (public)
router.get(
  '/complaint/:complaintId',
  optionalAuthMiddleware,
  validatePagination,
  handleValidationErrors,
  getComments
);

// Create comment (protected)
router.post(
  '/complaint/:complaintId',
  authMiddleware,
  validateComment,
  handleValidationErrors,
  createComment
);

// Update comment (protected)
router.put(
  '/:id',
  authMiddleware,
  validateMongoId,
  validateComment,
  handleValidationErrors,
  updateComment
);

// Delete comment (protected)
router.delete(
  '/:id',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  deleteComment
);

// Like comment (protected)
router.post(
  '/:id/like',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  likeComment
);

export default router;
