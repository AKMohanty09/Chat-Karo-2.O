/**
 * @fileoverview A Genkit flow that manages user presence by syncing status
 * from Firebase Realtime Database to Firestore.
 *
 * This flow is triggered whenever a user's status changes in the Realtime
 * Database under the `/status/{uid}` path. When a user disconnects, the
 * Realtime Database automatically updates their status to 'offline' thanks to
 * the `onDisconnect` handler set on the client. This flow detects that change
 * and updates the user's profile in Firestore to reflect their offline status
 * and the timestamp of the change.
 */
'use server';
import { ai } from '@/ai/genkit';
import { onValue } from 'firebase-admin/database';
import { adminDb } from '../firebase-admin';

export const presenceFlow = ai.defineFlow(
  {
    name: 'presenceFlow',
    trigger: {
      type: 'firebaseRTDB',
      // This will trigger the flow for any new or updated document in the /status collection
      ref: '/status/{uid}',
    },
  },
  async ({ uid }, { data, eventType }) => {
    // We only care about updates.
    if (eventType !== 'UPDATED') {
      return;
    }

    const { status, lastChanged } = data;

    // If the user is offline, update their Firestore document.
    if (status === 'offline') {
      const userDocRef = adminDb.collection('users').doc(uid);
      await userDocRef.update({
        presence: {
          status: 'offline',
          // The lastChanged timestamp comes from the Realtime Database event payload.
          lastChanged: lastChanged,
        },
      });
      console.log(`Updated presence for user ${uid} to offline.`);
    }
  }
);
