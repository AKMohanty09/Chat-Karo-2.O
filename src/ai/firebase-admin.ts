/**
 * @fileOverview Initializes the Firebase Admin SDK for server-side operations.
 *
 * This file handles the initialization of the Firebase Admin SDK, allowing
 * secure access to Firebase services like Firestore and Realtime Database
 * from a privileged, server-side environment (e.g., Genkit flows).
 *
 * It checks if the app is already initialized to prevent re-initialization
 * errors, which is common in development environments with hot-reloading.
 */
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getDatabase } from 'firebase-admin/database';

// A service account is required for the Admin SDK.
// We are using an environment variable to store the JSON credentials.
const serviceAccount = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON
  ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON)
  : undefined;

if (!getApps().length) {
  initializeApp({
    credential: serviceAccount ? cert(serviceAccount) : undefined,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  });
}

export const adminDb = getFirestore();
export const adminRtdb = getDatabase();
