import { ChatList } from '@/components/chat/ChatList';
import { NewChatSheet } from '@/components/chat/NewChatSheet';
import { conversations, users } from '@/lib/data';
import { CircleUser, MessageSquarePlus } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b bg-card p-4">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">Chat Karo</h1>
        </div>
        <Link href="/login">
          <CircleUser className="h-8 w-8 text-muted-foreground" />
        </Link>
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
