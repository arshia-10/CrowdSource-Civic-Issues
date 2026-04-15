import express from 'express';
import {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  voteComplaint,
} from '../controllers/complaintController.js';
import {
  validateComplaint,
  validatePagination,
  validateMongoId,
  handleValidationErrors,
} from '../middleware/validation.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (no auth required)
router.get('/', optionalAuthMiddleware, validatePagination, handleValidationErrors, getAllComplaints);
router.get('/:id', optionalAuthMiddleware, validateMongoId, handleValidationErrors, getComplaintById);

// Protected routes
router.post(
  '/',
  authMiddleware,
  validateComplaint,
  handleValidationErrors,
  createComplaint
);

router.put(
  '/:id',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  updateComplaint
);

router.delete(
  '/:id',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  deleteComplaint
);

// Vote on complaint
router.post(
  '/:complaintId/vote',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  voteComplaint
);

export default router;
