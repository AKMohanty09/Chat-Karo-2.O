'use client';
import { initializeFirebase } from './index';
import { FirebaseProvider, type FirebaseContextValue } from './provider';
import type { ReactNode } from 'react';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

let firebaseContextValue: FirebaseContextValue;

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  if (!firebaseContextValue) {
    firebaseContextValue = initializeFirebase();
  }
  return (
    <FirebaseProvider value={firebaseContextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
