import { apiFetch } from './api';

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  profileImage?: string;
  reputation: number;
  totalComplaints: number;
  resolvedComplaints: number;
  role: 'citizen' | 'official' | 'admin';
  isNewUser?: boolean;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  user: User;
}

export interface RegisterData {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  city: string;
  state: string;
  pinCode: string;
  occupation?: string;
}

// Register user
export const registerUser = async (data: RegisterData) => {
  try {
    const result = await apiFetch<LoginResponse>('/auth/register', {
      method: 'POST',
      body: data,
    });
    return result;
  } catch (error: any) {
    console.error('Registration failed:', error);
    throw error;
  }
};

// Login user
export const loginUser = (identifier: string, password: string) => {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { identifier, password },
  });
};

// Sync Firebase user to MongoDB (call after Firebase sign up/login)
export interface SyncFirebaseUserData {
  firebaseToken: string;
  fullName?: string;
  mobile?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  occupation?: string;
  addressLine1?: string;
  addressLine2?: string;
}

export const syncFirebaseUserToMongo = async (data: SyncFirebaseUserData) => {
  const result = await apiFetch<LoginResponse>('/auth/sync-firebase-user', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${data.firebaseToken}`,
    },
    body: {
      fullName: data.fullName,
      mobile: data.mobile,
      city: data.city,
      state: data.state,
      pinCode: data.pinCode,
      occupation: data.occupation,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
    },
  });
  return result;
};

// Logout
export const logoutUser = () => {
  return apiFetch('/auth/logout', {
    method: 'POST',
  });
};

// Refresh token
export const refreshAccessToken = (refreshToken: string) => {
  return apiFetch<{ token: string }>('/auth/refresh-token', {
    method: 'POST',
    body: { refreshToken },
  });
};

// Get user profile
export const getUserProfile = () => {
  return apiFetch<{ user: User }>('/users/profile', {
    method: 'GET',
  });
};

// Update user profile
export const updateUserProfile = (data: Partial<User>) => {
  return apiFetch<{ user: User }>('/users/profile', {
    method: 'PUT',
    body: data,
  });
};

// Get user statistics
export const getUserStats = () => {
  return apiFetch('/users/stats', {
    method: 'GET',
  });
};

// Get leaderboard
export const getLeaderboard = () => {
  return apiFetch('/users/leaderboard', {
    method: 'GET',
  });
};

// Get user complaints
export const getUserComplaints = (page = 1, limit = 10) => {
  return apiFetch(`/users/complaints?page=${page}&limit=${limit}`, {
    method: 'GET',
  });
};

// Get activity log
export const getActivityLog = (page = 1, limit = 20) => {
  return apiFetch(`/users/activity-log?page=${page}&limit=${limit}`, {
    method: 'GET',
  });
};
