"use client";

import { ChatList } from '@/components/chat/ChatList';
import { NewChatSheet } from '@/components/chat/NewChatSheet';
import { conversations, users } from '@/lib/data';
import { CircleUser, LogOut, MessageSquarePlus } from 'lucide-react';
import Link from 'next/link';
import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function Home() {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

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
        <ChatList conversations={conversations} />
      </main>
      <footer className="p-4">
        <NewChatSheet users={users} />
      </footer>
    </div>
  );
}
