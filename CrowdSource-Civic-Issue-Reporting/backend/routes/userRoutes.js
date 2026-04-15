import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getLeaderboardRank,
  getUserStats,
  getUserComplaints,
  deleteUserAccount,
  changePassword,
  getActivityLog,
} from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(authMiddleware);

// User profile routes
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.delete('/account', deleteUserAccount);
router.post('/change-password', changePassword);

// User statistics and leaderboard
router.get('/leaderboard', getLeaderboardRank);
router.get('/stats', getUserStats);
router.get('/complaints', getUserComplaints);
router.get('/activity-log', getActivityLog);

export default router;
