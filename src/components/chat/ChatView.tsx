
"use client";

import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { Message } from "./Message";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp, doc, updateDoc } from "firebase/firestore";
import type { Conversation, Message as MessageType, UserProfile } from "@/lib/types";

type ChatViewProps = {
    conversation: Conversation;
    loggedInUserId: string;
};

export function ChatView({ conversation, loggedInUserId }: ChatViewProps) {
    const firestore = useFirestore();
    const otherParticipantId = conversation.participants.find(p => p !== loggedInUserId);
    
    const { data: otherParticipant } = useDoc<UserProfile>(otherParticipantId ? doc(firestore, 'users', otherParticipantId) : null);

    const messagesQuery = useMemo(() => 
        query(collection(firestore, 'conversations', conversation.id, 'messages'), orderBy('timestamp', 'asc')),
        [firestore, conversation.id]
    );

    const { data: messages, loading: messagesLoading } = useCollection<MessageType>(messagesQuery);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);
    
    const handleSendMessage = async (text: string) => {
        if (text.trim()) {
            const messagesCol = collection(firestore, 'conversations', conversation.id, 'messages');
            const newMessage: Omit<MessageType, 'id'> = {
                senderId: loggedInUserId,
                text,
                timestamp: serverTimestamp(),
                status: 'sent',
                type: 'text',
            };
            await addDoc(messagesCol, newMessage);

            // Update the last message on the conversation
            const conversationDoc = doc(firestore, 'conversations', conversation.id);
            await updateDoc(conversationDoc, {
                lastMessage: {
                    text,
                    timestamp: serverTimestamp(),
                }
            });
        }
    };
    
    const handleDeleteMessage = (messageId: string) => {
        // Implement delete logic if needed
        console.log("Deleting message:", messageId);
    };

    return (
        <div className="flex h-screen flex-col bg-muted/20 dark:bg-background">
            <ChatHeader user={otherParticipant} />
            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading && <p>Loading messages...</p>}
                {messages?.map((msg) => (
                    <Message 
                        key={msg.id} 
                        message={msg} 
                        isOwnMessage={msg.senderId === loggedInUserId} 
                        onDelete={handleDeleteMessage}
                    />
                ))}
                <div ref={messagesEndRef} />
            </main>
            <MessageInput onSendMessage={handleSendMessage} />
        </div>
    );
}
