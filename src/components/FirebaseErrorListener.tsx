'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';

// This is a client component that listens for Firestore permission errors
// and displays them in a toast notification. This is useful for debugging
// security rules during development.
// It should be placed in your root layout or a top-level provider.
export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: any) => {
      console.error('Firestore Permission Error:', error);

      // Display a toast notification with the error details
      toast({
        variant: 'destructive',
        title: 'Firestore Permission Denied',
        description: (
          <pre className="mt-2 w-full rounded-md bg-slate-950 p-4">
            <code className="text-white">{error.message}</code>
          </pre>
        ),
      });
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  return null;
}
