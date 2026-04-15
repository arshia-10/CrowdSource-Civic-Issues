// Firebase Authentication System

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
  setPersistence,
  browserLocalPersistence,
  sendEmailVerification,
} from 'firebase/auth';
import { auth } from './firebase';

export interface UserData {
  id: string;
  uid: string;
  username: string;
  email: string;
  password?: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone?: string;
  aadhaar?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  occupation?: string;
  date_of_birth?: string;
  verified?: boolean;
  notifications_enabled?: boolean;
  created_at?: any;
  updated_at?: any;
}



// Enable persistent login
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Could not enable persistence:', err);
});

/**
 * Register a new user with email and password
 */
async function register(username: string, email: string, password: string): Promise<{ userData: UserData; verificaitonSent: boolean }> {
  try {
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Extract name parts from username
    const nameParts = username.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Create user data object (no Firestore needed)
    const userData: UserData = {
      id: firebaseUser.uid,
      uid: firebaseUser.uid,
      username: username,
      email: email,
      first_name: firstName,
      last_name: lastName,
      full_name: username,
      phone: '',
      aadhaar: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      pin_code: '',
      occupation: '',
      date_of_birth: '',
      verified: false,
      notifications_enabled: true,
    };

    // Send verification email
    try {
      await sendEmailVerification(firebaseUser);
      console.log('Verification email sent to:', email);
      return { userData, verificaitonSent: true };
    } catch (verificationError: any) {
      console.warn('Failed to send verification email:', verificationError);
      return { userData, verificaitonSent: false };
    }
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('Email already registered. Please sign in instead.');
    } else if (error.code === 'auth/weak-password') {
      throw new Error('Password is too weak. Please use at least 6 characters.');
    } else if (error.code === 'auth/invalid-email') {
      throw new Error('Invalid email address.');
    }
    throw new Error(error.message || 'Failed to register. Please try again.');
  }
}

/**
 * Sign in user with email and password
 */
async function login(email: string, password: string): Promise<UserData> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    let firebaseUser = userCredential.user;

    // Reload user to get fresh emailVerified status (important after email verification)
    await firebaseUser.reload();
    firebaseUser = auth.currentUser; // Get updated user object

    // Check if email is verified
    if (!firebaseUser?.emailVerified) {
      // Sign out the user since email is not verified
      await signOut(auth);
      throw new Error('Please verify your email first. Check your inbox for the verification link.');
    }

    // Create user data from Firebase user object (no Firestore needed)
    const userData: UserData = {
      id: firebaseUser.uid,
      uid: firebaseUser.uid,
      username: firebaseUser.email || '',
      email: firebaseUser.email || '',
      first_name: firebaseUser.displayName?.split(' ')[0] || firebaseUser.email?.split('@')[0] || '',
      last_name: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
      full_name: firebaseUser.displayName || firebaseUser.email || '',
      phone: '',
      aadhaar: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      pin_code: '',
      occupation: '',
      date_of_birth: '',
      verified: firebaseUser.emailVerified,
      notifications_enabled: true,
    };

    return userData;
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      throw new Error('User not found. Please sign up first.');
    } else if (error.code === 'auth/wrong-password') {
      throw new Error('Incorrect password. Please try again.');
    } else if (error.code === 'auth/invalid-email') {
      throw new Error('Invalid email address.');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('Too many failed login attempts. Please try again later.');
    }
    throw error;
  }
}



/**
 * Sign out current user
 */
async function logout(): Promise<void> {
  try {
    await signOut(auth);
    localStorage.removeItem('fixmycity_user');
  } catch (error: any) {
    throw new Error(error.message || 'Failed to logout');
  }
}

/**
 * Get current user's profile from Firebase Auth
 */
async function getProfile(): Promise<UserData> {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('No user logged in');
    }

    // Get profile from Firebase Auth (no Firestore needed)
    const userData: UserData = {
      id: currentUser.uid,
      uid: currentUser.uid,
      username: currentUser.email?.split('@')[0] || 'user',
      email: currentUser.email || '',
      first_name: currentUser.displayName?.split(' ')[0] || '',
      last_name: currentUser.displayName?.split(' ').slice(1).join(' ') || '',
      full_name: currentUser.displayName || currentUser.email || 'User',
      phone: '',
      aadhaar: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      pin_code: '',
      occupation: '',
      date_of_birth: '',
      verified: false,
      notifications_enabled: true,
    };

    return userData;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to fetch profile');
  }
}



/**
 * Listen to authentication state changes
 */
function onAuthStateChange(callback: (user: UserData | null) => void): () => void {
  return onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      // Create user data from Firebase Auth (no Firestore needed)
      const userData: UserData = {
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        username: firebaseUser.email?.split('@')[0] || 'user',
        email: firebaseUser.email || '',
        first_name: firebaseUser.displayName?.split(' ')[0] || '',
        last_name: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
        full_name: firebaseUser.displayName || firebaseUser.email || 'User',
        phone: '',
        aadhaar: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        pin_code: '',
        occupation: '',
        date_of_birth: '',
        verified: false,
        notifications_enabled: true,
      };
      callback(userData);
    } else {
      callback(null);
    }
  });
}

/**
 * Get current authenticated user
 */
function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}

/**
 * Get Firebase ID token for current user (for backend verification)
 * Force refresh to get latest token (important after email verification)
 */
async function getIdToken(forceRefresh: boolean = true): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  // Force refresh to get latest token with updated claims (like emailVerified)
  return user.getIdToken(forceRefresh);
}

export {
  register,
  login,
  logout,
  getProfile,
  onAuthStateChange,
  getCurrentUser,
  getIdToken,
  auth,
};
