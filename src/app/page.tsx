
"use client";

import { ChatList } from '@/components/chat/ChatList';
import { NewChatSheet } from '@/components/chat/NewChatSheet';
import { useAuth, useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { LogOut, MessageSquarePlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Conversation, UserProfile } from '@/lib/types';
import { useEffect, useMemo } from 'react';
import { getDatabase, ref, set, onDisconnect, serverTimestamp as rtdbServerTimestamp, onValue } from "firebase/database";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function Home() {
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  // Presence Management
  useEffect(() => {
    if (!user || !firestore) return;

    const db = getDatabase();
    const userStatusDatabaseRef = ref(db, '/status/' + user.uid);
    const userStatusFirestoreRef = doc(firestore, '/users/' + user.uid);

    const isOfflineForDatabase = {
      status: 'offline',
      lastChanged: rtdbServerTimestamp(),
    };

    const isOnlineForDatabase = {
      status: 'online',
      lastChanged: rtdbServerTimestamp(),
    };
    
    const isOfflineForFirestore = {
        presence: {
            status: 'offline',
            lastChanged: serverTimestamp(),
        }
    };
    
    const isOnlineForFirestore = {
        presence: {
            status: 'online',
            lastChanged: serverTimestamp(),
        }
    };

    const connectedRef = ref(db, '.info/connected');

    // Set up onDisconnect first
    onDisconnect(userStatusDatabaseRef).set(isOfflineForDatabase).then(() => {
        // This is a client-side only operation and doesn't need a permission error handler for the onDisconnect itself.
    });
     onDisconnect(userStatusFirestoreRef).update(isOfflineForFirestore).then(() => {
        // Firestore onDisconnect is best-effort and might not always fire. 
        // We rely on the RTDB one as the primary mechanism.
        // A cloud function triggered by RTDB status change would be the most robust solution.
    });


    const unsubscribe = onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
            // Set the user's status to 'online' in RTDB and Firestore
            set(userStatusDatabaseRef, isOnlineForDatabase);
            updateDoc(userStatusFirestoreRef, isOnlineForFirestore).catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: userStatusFirestoreRef.path,
                    operation: 'update',
                    requestResourceData: isOnlineForFirestore,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
    });

    const handleBeforeUnload = () => {
        if (user) {
            // Try to set offline status immediately
            set(ref(db, '/status/' + user.uid), isOfflineForDatabase);
            updateDoc(doc(firestore, '/users/' + user.uid), isOfflineForFirestore);
        }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
        unsubscribe();
        window.removeEventListener('beforeunload', handleBeforeUnload);
         // If the user is logging out, we can try to set them offline one last time
        if (user) {
            set(userStatusDatabaseRef, isOfflineForDatabase);
            updateDoc(userStatusFirestoreRef, isOfflineForFirestore);
        }
    };

  }, [user, firestore]);

  const handleLogout = async () => {
    if (user && firestore) {
        const db = getDatabase();
        const userStatusDatabaseRef = ref(db, '/status/' + user.uid);
        await set(userStatusDatabaseRef, { status: 'offline', lastChanged: rtdbServerTimestamp() });
        
        const userStatusFirestoreRef = doc(firestore, '/users/' + user.uid);
        const offlineData = { presence: { status: 'offline', lastChanged: serverTimestamp() } };
        await updateDoc(userStatusFirestoreRef, offlineData)
          .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
              path: userStatusFirestoreRef.path,
              operation: 'update',
              requestResourceData: offlineData,
            });
            errorEmitter.emit('permission-error', permissionError);
          });
    }
    await auth.signOut();
    router.push('/login');
  };

  const conversationsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'conversations'), where('participants', 'array-contains', user.uid));
  }, [firestore, user]);

  const { data: conversations, loading: conversationsLoading } = useCollection<Conversation>(conversationsQuery);
  
  const { data: users, loading: usersLoading } = useCollection<UserProfile>(collection(firestore, 'users'));

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b bg-card p-4">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">Chat Karo</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium hidden sm:inline">{user?.displayName || user?.email}</span>
          <button onClick={handleLogout} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
            <LogOut className="h-6 w-6" />
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        <ChatList conversations={conversations || []} allUsers={users || []} loading={conversationsLoading || usersLoading} />
      </main>
      <footer className="p-4">
        <NewChatSheet users={users || []} />
      </footer>
    </div>
  );
}
