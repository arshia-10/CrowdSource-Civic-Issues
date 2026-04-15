import express from 'express';
import {
  createCommunityGroup,
  getAllCommunityGroups,
  getCommunityGroupById,
  joinCommunityGroup,
  leaveCommunityGroup,
  createCommunityPost,
  getCommunityGroupPosts,
  likeCommunityPost,
} from '../controllers/communityController.js';
import {
  validateCommunityGroup,
  validateCommunityPost,
  validateMongoId,
  validatePagination,
  handleValidationErrors,
} from '../middleware/validation.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Community Group Routes
router.get(
  '/groups',
  optionalAuthMiddleware,
  validatePagination,
  handleValidationErrors,
  getAllCommunityGroups
);

router.get(
  '/groups/:id',
  optionalAuthMiddleware,
  validateMongoId,
  handleValidationErrors,
  getCommunityGroupById
);

router.post(
  '/groups',
  authMiddleware,
  validateCommunityGroup,
  handleValidationErrors,
  createCommunityGroup
);

router.post(
  '/groups/:id/join',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  joinCommunityGroup
);

router.post(
  '/groups/:id/leave',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  leaveCommunityGroup
);

// Community Post Routes
router.get(
  '/groups/:groupId/posts',
  optionalAuthMiddleware,
  validatePagination,
  handleValidationErrors,
  getCommunityGroupPosts
);

router.post(
  '/groups/:groupId/posts',
  authMiddleware,
  validateCommunityPost,
  handleValidationErrors,
  createCommunityPost
);

router.post(
  '/posts/:postId/like',
  authMiddleware,
  validateMongoId,
  handleValidationErrors,
  likeCommunityPost
);

export default router;
