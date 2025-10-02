
"use client";

import { ChatList } from '@/components/chat/ChatList';
import { NewChatSheet } from '@/components/chat/NewChatSheet';
import { useAuth, useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Conversation, UserProfile } from '@/lib/types';
import { useMemo, useState } from 'react';
import { ChatKaroLogo } from '@/components/icons/ChatKaroLogo';

export default function Home() {
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleLogout = async () => {
    // The onDisconnect handler in ChatView is now responsible for presence.
    // No need to manually set offline here, which simplifies the logic
    // and prevents race conditions on logout.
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
          <ChatKaroLogo className="h-8 w-8 text-primary" />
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
        <NewChatSheet users={users || []} isOpen={isSheetOpen} setIsOpen={setIsSheetOpen} />
      </footer>
    </div>
  );
}
