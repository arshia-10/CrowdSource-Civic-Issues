import admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

function initializeFirebase() {
  if (firebaseInitialized) return admin;

  try {
    // Option 1: Use service account JSON file (easiest - recommended)
    // Check: 1) env var, 2) backend/firebase-service-account.json, 3) project root
    const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      path.resolve(__dirname, '../firebase-service-account.json');

    if (fs.existsSync(credentialsPath)) {
      admin.initializeApp({ credential: admin.credential.cert(credentialsPath) });
      firebaseInitialized = true;
      logger.info('Firebase Admin SDK initialized (from JSON file)');
      return admin;
    }

    // Option 2: Use env vars (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (projectId && clientEmail && privateKey && !privateKey.includes('...')) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, '\n'),
        }),
      });
      firebaseInitialized = true;
      logger.info('Firebase Admin SDK initialized (from env)');
      return admin;
    }

    logger.warn(
      'Firebase Admin not configured. Add firebase-service-account.json to backend/ OR set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in .env'
    );
    return null;
  } catch (error) {
    logger.error('Firebase Admin initialization failed:', error.message);
    return null;
  }
}

export const getFirebaseAdmin = () => initializeFirebase();

export default getFirebaseAdmin;
