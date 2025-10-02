
// This component must be a Client Component to use hooks.
'use client';

import { ChatView } from "@/components/chat/ChatView";
import { useDoc, useUser } from "@/firebase";
import { doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { notFound } from "next/navigation";
import type { Conversation } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemo } from "react";

// 💡 It now receives a simple 'conversationId' prop.
export function ChatContainer({ conversationId }: { conversationId: string }) {
    const { user: loggedInUser, loading: userLoading } = useUser();
    const firestore = useFirestore();

    const conversationRef = useMemo(() => {
        // 💡 Use the clean 'conversationId' prop instead of 'params.id'.
        if (!firestore || !conversationId) return null;
        return doc(firestore, 'conversations', conversationId);
    }, [firestore, conversationId]); // Dependency changed to conversationId

    const { data: conversation, loading: conversationLoading } = useDoc<Conversation>(conversationRef);
    
    if (userLoading || conversationLoading) {
        return (
            <div className="flex h-screen flex-col">
                 <header className="flex items-center justify-between border-b bg-card p-2 md:p-3 shadow-sm">
                     <div className="flex items-center gap-3">
                         <Skeleton className="h-10 w-10 rounded-full" />
                         <div className="space-y-2">
                             <Skeleton className="h-4 w-24" />
                             <Skeleton className="h-3 w-16" />
                         </div>
                     </div>
                      <div className="flex items-center gap-2">
                            <Skeleton className="h-8 w-8" />
                            <Skeleton className="h-8 w-8" />
                      </div>
                 </header>
                 <main className="flex-1 overflow-y-auto p-4 space-y-4">
                     <div className="flex items-start gap-3">
                         <Skeleton className="h-8 w-8 rounded-full" />
                         <Skeleton className="h-12 w-48 rounded-lg" />
                     </div>
                     <div className="flex items-start gap-3 justify-end">
                         <Skeleton className="h-16 w-64 rounded-lg" />
                     </div>
                      <div className="flex items-start gap-3">
                         <Skeleton className="h-8 w-8 rounded-full" />
                         <Skeleton className="h-12 w-32 rounded-lg" />
                     </div>
                 </main>
                  <footer className="border-t bg-card p-2 md:p-4">
                     <Skeleton className="h-10 w-full rounded-full" />
                 </footer>
            </div>
        );
    }
    
    if (!loggedInUser) {
        return notFound();
    }
    
    if (!conversation) {
        return notFound();
    }
    
    if (!conversation.participants.includes(loggedInUser.uid)) {
        return notFound();
    }

    return <ChatView conversation={conversation} loggedInUserId={loggedInUser.uid} />;
}
