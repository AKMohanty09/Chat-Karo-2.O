
'use client';

import { useState, useEffect } from 'react';
import { onSnapshot, query, collection, getDocs, type Query, type DocumentData } from 'firebase/firestore';
import { useFirestore } from '../provider';

interface DocWithId<T> extends DocumentData {
    id: string;
    data: T;
}

export function useCollection<T>(q: Query<DocumentData> | null) {
  const [data, setData] = useState<Array<T & { id: string }> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    if (!q) {
      setData([]);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const docs = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Array<T & { id: string }>;
        setData(docs);
        setLoading(false);
      },
      (err) => {
        console.error("useCollection error:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [q ? q.path : '', q ? JSON.stringify(q.toJSON()) : '']);

  return { data, loading, error };
}
