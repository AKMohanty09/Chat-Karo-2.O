
"use client";

import { ChatList } from '@/components/chat/ChatList';
import { NewChatSheet } from '@/components/chat/NewChatSheet';
import { useAuth, useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { LogOut, MessageSquarePlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Conversation, UserProfile } from '@/lib/types';
import { useMemo } from 'react';
import { getDatabase, ref, set, serverTimestamp as rtdbServerTimestamp } from "firebase/database";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function Home() {
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const handleLogout = async () => {
    if (user && firestore) {
        try {
            const db = getDatabase();
            // Set RTDB status to offline
            const userStatusDatabaseRef = ref(db, '/status/' + user.uid);
            await set(userStatusDatabaseRef, { status: 'offline', lastChanged: rtdbServerTimestamp() });
            
            // Set Firestore status to offline
            const userStatusFirestoreRef = doc(firestore, '/users/' + user.uid);
            const offlineData = { presence: { status: 'offline', lastChanged: serverTimestamp() } };
            await updateDoc(userStatusFirestoreRef, offlineData);
        } catch (error: any) {
            console.error("Error updating presence on logout:", error);
            const permissionError = new FirestorePermissionError({
              path: `/users/${user.uid}`,
              operation: 'update',
              requestResourceData: { presence: { status: 'offline' } },
            });
            errorEmitter.emit('permission-error', permissionError);
        }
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
      <header className="flex items-center justify-between border-b bg-card p-2 md:p-4">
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
      <footer className="p-2 md:p-4">
        <NewChatSheet users={users || []} />
      </footer>
    </div>
  );
}
