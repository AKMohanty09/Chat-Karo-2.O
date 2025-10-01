
'use client';

import { ChatView } from "@/components/chat/ChatView";
import { useDoc, useUser } from "@/firebase";
import { doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { notFound } from "next/navigation";
import type { Conversation } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemo } from "react";

export default function ConversationPage({ params }: { params: { id: string } }) {
    const { user: loggedInUser, loading: userLoading } = useUser();
    const firestore = useFirestore();

    // The useMemo hook is what was causing the issue with the new Next.js params behavior.
    // React and Next.js are now smart enough to handle this without memoization,
    // and this avoids the direct access warning.
    const conversationRef = useMemo(() => {
        if (!firestore) return null;
        return doc(firestore, 'conversations', params.id);
    }, [firestore, params.id]);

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
        // Should be handled by AuthGuard, but as a fallback
        return notFound();
    }
    
    if (!conversation) {
        // This could be a new chat, handle creation logic or show not found
        // For now, if the ID doesn't point to a doc, it's a page not found
        return notFound();
    }
    
    if (!conversation.participants.includes(loggedInUser.uid)) {
        // User is not part of this conversation
        return notFound();
    }


    return <ChatView conversation={conversation} loggedInUserId={loggedInUser.uid} />;
}
