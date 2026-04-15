import express from 'express';
import {
  register,
  login,
  logout,
  refreshAccessToken,
  sendEmailOTP,
  verifyEmailOTP,
  syncFirebaseUser,
} from '../controllers/authController.js';
import { validateRegister, validateLogin, handleValidationErrors } from '../middleware/validation.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', validateRegister, handleValidationErrors, register);
router.post('/login', validateLogin, handleValidationErrors, login);
router.post('/sync-firebase-user', syncFirebaseUser);
router.post('/send-otp', sendEmailOTP);
router.post('/verify-otp', verifyEmailOTP);

// Protected routes
router.post('/logout', authMiddleware, logout);
router.post('/refresh-token', authMiddleware, refreshAccessToken);

export default router;
