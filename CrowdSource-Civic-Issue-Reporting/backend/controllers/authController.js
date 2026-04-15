import User from '../models/User.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.js';
import { validateEmail, validateMobile, validatePassword } from '../utils/validators.js';
import { getFirebaseAdmin } from '../config/firebaseAdmin.js';
import bcryptjs from 'bcryptjs';
import logger from '../utils/logger.js';

// Register User
export const register = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      aadhaar,
      addressLine1,
      addressLine2,
      city,
      state,
      pinCode,
      occupation,
    } = req.body;

    // Validate email
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    // Validate mobile
    if (!validateMobile(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number. Must be 10 digits.',
      });
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet requirements',
        feedback: passwordValidation.criteria,
      });
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email ? 'Email already registered' : 'Mobile already registered',
      });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create user
    const newUser = new User({
      fullName,
      email,
      mobile,
      password: hashedPassword,
      aadhaar,
      addressLine1,
      addressLine2,
      city,
      state,
      pinCode,
      occupation,
      authMethods: ['password'],
    });

    await newUser.save();

    // Generate tokens
    const token = generateToken(newUser._id);
    const refreshToken = generateRefreshToken(newUser._id);

    logger.info(`✅ New user registered: ${email}`);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      refreshToken,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        mobile: newUser.mobile,
      },
    });
  } catch (error) {
    logger.error('Registration Error:', error.message);
    next(error);
  }
};

// Login User
export const login = async (req, res, next) => {
  try {
    const { identifier, password, rememberMe } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/Mobile and password are required',
      });
    }

    // Find user by email or mobile
    const user = await User.findOne({
      $or: [{ email: identifier }, { mobile: identifier }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/mobile or password',
      });
    }

    // Check if account is banned
    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been banned',
      });
    }

    // Verify password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/mobile or password',
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    logger.info(`✅ User logged in: ${user.email}`);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    logger.error('Login Error:', error.message);
    next(error);
  }
};

// Logout User
export const logout = async (req, res, next) => {
  try {
    // On client side, delete token from localStorage
    logger.info(`✅ User logged out: ${req.user.email}`);

    return res.status(200).json({
      success: true,
      message: 'Logout successful. Please delete the token from client side.',
    });
  } catch (error) {
    next(error);
  }
};

// Refresh Token
export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    // Verify refresh token (this would need to be imported)
    // const decoded = verifyRefreshToken(refreshToken);
    // For now, we'll skip this validation

    const newAccessToken = generateToken(req.user._id);

    return res.status(200).json({
      success: true,
      token: newAccessToken,
    });
  } catch (error) {
    logger.error('Refresh Token Error:', error.message);
    next(error);
  }
};

// Verify Email OTP (placeholder)
export const verifyEmailOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    // TODO: Implement OTP verification logic

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Send OTP to Email
export const sendEmailOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    // TODO: Implement email sending logic

    return res.status(200).json({
      success: true,
      message: 'OTP sent to your email',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sync Firebase user to MongoDB
 * Called after Firebase sign up/login to create or update user in MongoDB
 * Requires valid Firebase ID token in Authorization header
 */
export const syncFirebaseUser = async (req, res, next) => {
  try {
    const admin = getFirebaseAdmin();
    if (!admin) {
      return res.status(503).json({
        success: false,
        message: 'Firebase not configured. Please contact support.',
      });
    }

    const firebaseToken = req.headers.authorization?.replace('Bearer ', '').trim() ||
      req.body.firebaseToken;

    if (!firebaseToken) {
      return res.status(401).json({
        success: false,
        message: 'Firebase ID token is required',
      });
    }

    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(firebaseToken);
    } catch (verifyError) {
      logger.error('Firebase token verification failed:', verifyError.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Firebase token. Please sign in again.',
      });
    }

    const uid = decodedToken.uid;
    const email = decodedToken.email;

    // Enforce email verification: only verified Firebase users can be synced to MongoDB
    if (decodedToken.email_verified === false) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email first. Check your inbox for the verification link.',
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email not found in Firebase token',
      });
    }

    const {
      fullName,
      mobile,
      city,
      state,
      pinCode,
      occupation,
      addressLine1,
      addressLine2,
    } = req.body;

    // Validate mobile if provided (normalize to 10 digits)
    let normalizedMobile = null;
    if (mobile && typeof mobile === 'string') {
      const digitsOnly = mobile.replace(/\D/g, '').slice(-10);
      if (/^[6-9]\d{9}$/.test(digitsOnly)) {
        normalizedMobile = digitsOnly;
      }
    }

    // Find existing user by uid or email
    let user = await User.findOne({
      $or: [{ uid }, { email: email.toLowerCase() }],
    });

    const isNewUser = !user; // Track if this is a new user

    const userData = {
      uid,
      email: email.toLowerCase(),
      fullName: fullName || decodedToken.name || email.split('@')[0],
      ...(normalizedMobile && { mobile: normalizedMobile }),
      city: city || undefined,
      state: state || undefined,
      pinCode: pinCode || undefined,
      occupation: occupation || undefined,
      addressLine1: addressLine1 || undefined,
      addressLine2: addressLine2 || undefined,
      authMethods: ['firebase'],
      lastLogin: new Date(),
    };

    if (user) {
      // Update existing user (don't overwrite with empty values)
      Object.keys(userData).forEach((key) => {
        if (userData[key] !== undefined && userData[key] !== null) {
          user[key] = userData[key];
        }
      });
      await user.save();
      logger.info(`✅ Firebase user synced (updated): ${email}`);
    } else {
      // Create new user - no password for Firebase users
      user = new User({
        ...userData,
        role: 'citizen',
      });
      await user.save();
      logger.info(`✅ Firebase user synced (created): ${email}`);
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'User synced successfully',
      token,
      refreshToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile || '',
        role: user.role,
        profileImage: user.profileImage,
        isNewUser: isNewUser, // Flag to indicate if this is a new user
      },
    });
  } catch (error) {
    logger.error('Sync Firebase User Error:', error.message);
    next(error);
  }
};
