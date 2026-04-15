import jwt from 'jsonwebtoken';

// Generate JWT Token
export const generateToken = (userId, expiresIn = process.env.JWT_EXPIRE) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn,
  });
};

// Generate Refresh Token
export const generateRefreshToken = (userId, expiresIn = process.env.JWT_REFRESH_EXPIRE) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn,
  });
};

// Verify JWT Token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Verify Refresh Token
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

// Decode Token without verification
export const decodeToken = (token) => {
  return jwt.decode(token);
};
