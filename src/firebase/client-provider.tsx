'use client';
import { initializeFirebase } from '.';
import { FirebaseProvider, type FirebaseContextValue } from './provider';
import type { ReactNode } from 'react';

let firebaseContextValue: FirebaseContextValue;

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  if (!firebaseContextValue) {
    firebaseContextValue = initializeFirebase();
  }
  return (
    <FirebaseProvider value={firebaseContextValue}>{children}</FirebaseProvider>
  );
}
