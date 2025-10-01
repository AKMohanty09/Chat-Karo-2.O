
"use client";

import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { Message } from "./Message";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFirestore, useCollection, useDoc, useUser, useFirebase } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, writeBatch, where, getDocs, deleteDoc } from "firebase/firestore";
import type { Conversation, Message as MessageType, UserProfile } from "@/lib/types";
import { getDatabase, ref, onValue, off, set, serverTimestamp as rtdbServerTimestamp } from "firebase/database";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


type ChatViewProps = {
    conversation: Conversation;
    loggedInUserId: string;
};

export function ChatView({ conversation, loggedInUserId }: ChatViewProps) {
    const { firestore } = useFirebase();
    const router = useRouter();
    const otherParticipantId = conversation.participants.find(p => p !== loggedInUserId);
    const { toast } = useToast();

    const { data: otherParticipant } = useDoc<UserProfile>(otherParticipantId ? doc(firestore, 'users', otherParticipantId) : null);

    const messagesQuery = useMemo(() => 
        query(collection(firestore, 'conversations', conversation.id, 'messages'), orderBy('timestamp', 'asc')),
        [firestore, conversation.id]
    );

    const { data: messages, loading: messagesLoading } = useCollection<MessageType>(messagesQuery);
    
    const mainContentRef = useRef<HTMLDivElement>(null);

    // Typing and presence state
    const [isTyping, setIsTyping] = useState(false);
    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // RTDB setup for typing and presence
    useEffect(() => {
        if (!conversation.id || !otherParticipantId) return;

        const db = getDatabase();
        const typingRef = ref(db, `typing/${conversation.id}/${otherParticipantId}`);

        const onTypingChange = (snapshot: any) => {
            setIsOtherUserTyping(snapshot.val() === true);
        };

        onValue(typingRef, onTypingChange);

        return () => {
            off(typingRef, 'value', onTypingChange);
        };
    }, [conversation.id, otherParticipantId]);

    const updateTypingStatus = (typing: boolean) => {
        if (typing !== isTyping) {
            setIsTyping(typing);
            const db = getDatabase();
            const myTypingRef = ref(db, `typing/${conversation.id}/${loggedInUserId}`);
            set(myTypingRef, typing);
        }
    };

    const handleInputChange = (text: string) => {
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        updateTypingStatus(true);
        typingTimeoutRef.current = setTimeout(() => {
            updateTypingStatus(false);
        }, 3000);
    };


    useEffect(() => {
        // Scroll to bottom on initial load
        if (mainContentRef.current) {
            mainContentRef.current.scrollTop = mainContentRef.current.scrollHeight;
        }
    }, []);

    useEffect(() => {
        // Smart scroll-to-bottom
        const mainEl = mainContentRef.current;
        if (mainEl) {
            const isScrolledToBottom = mainEl.scrollHeight - mainEl.clientHeight <= mainEl.scrollTop + 100; // 100px threshold
            if (isScrolledToBottom) {
                mainEl.scrollTop = mainEl.scrollHeight;
            }
        }
    }, [messages]);


    // Mark messages as read
    useEffect(() => {
        if (messages && messages.length > 0 && firestore && loggedInUserId) {
            const batch = writeBatch(firestore);
            let unreadCount = 0;
            messages.forEach(message => {
                if (message.senderId !== loggedInUserId && message.status !== 'read') {
                    const msgRef = doc(firestore, 'conversations', conversation.id, 'messages', message.id);
                    batch.update(msgRef, { status: 'read' });
                    unreadCount++;
                }
            });

            if (unreadCount > 0) {
                 const convRef = doc(firestore, 'conversations', conversation.id);
                 batch.update(convRef, {
                    [`unreadCounts.${loggedInUserId}`]: 0
                 });
                 batch.commit().catch(console.error);
            }
        }
    }, [messages, firestore, loggedInUserId, conversation.id]);
    
    
    const handleSendMessage = async (text: string, replyTo?: MessageType) => {
        if (text.trim()) {
            updateTypingStatus(false);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

            const messagesCol = collection(firestore, 'conversations', conversation.id, 'messages');
            const newMessage: Omit<MessageType, 'id'> = {
                senderId: loggedInUserId,
                text,
                timestamp: serverTimestamp(),
                status: 'sent',
                type: replyTo ? 'reply' : 'text',
            };
            if (replyTo) {
                const { id, ...replyToData } = replyTo;
                newMessage.replyTo = replyToData;
            }

            await addDoc(messagesCol, newMessage);

            // Update the last message and unread count on the conversation
            const conversationDoc = doc(firestore, 'conversations', conversation.id);
            const currentUnread = conversation.unreadCounts?.[otherParticipantId!] || 0;
            await updateDoc(conversationDoc, {
                lastMessage: {
                    text,
                    timestamp: serverTimestamp(),
                    senderId: loggedInUserId,
                },
                [`unreadCounts.${otherParticipantId}`]: currentUnread + 1,
            });
        }
    };
    
    const handleDeleteMessage = async (messageId: string) => {
        try {
            const messageRef = doc(firestore, 'conversations', conversation.id, 'messages', messageId);
            await deleteDoc(messageRef);

            // If it was the last message, update the conversation's lastMessage
            if (conversation.lastMessage && messages?.slice(-1)[0]?.id === messageId) {
                const newLastMessage = messages.length > 1 ? messages[messages.length - 2] : { text: 'Message deleted', timestamp: serverTimestamp(), senderId: loggedInUserId };
                 const conversationDoc = doc(firestore, 'conversations', conversation.id);
                 await updateDoc(conversationDoc, {
                     lastMessage: {
                         text: newLastMessage.text,
                         timestamp: newLastMessage.timestamp,
                         senderId: newLastMessage.senderId,
                     }
                 });
            }

            toast({
                title: "Message Deleted",
            });
        } catch (error) {
            console.error("Error deleting message:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not delete the message."
            });
        }
    };

    const [replyTo, setReplyTo] = useState<MessageType | undefined>(undefined);

    const onReply = (message: MessageType) => {
        setReplyTo(message);
    }
    
    const cancelReply = () => {
        setReplyTo(undefined);
    }

    return (
        <div className="flex h-screen flex-col bg-muted/20 dark:bg-background">
            <ChatHeader user={otherParticipant} isTyping={isOtherUserTyping} />
            <main ref={mainContentRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading && <p className="text-center text-muted-foreground">Loading messages...</p>}
                {messages?.map((msg) => (
                    <Message 
                        key={msg.id} 
                        message={msg} 
                        isOwnMessage={msg.senderId === loggedInUserId}
                        onDelete={handleDeleteMessage}
                        onReply={onReply}
                    />
                ))}
            </main>
            <MessageInput 
                onSendMessage={handleSendMessage} 
                onInputChange={handleInputChange}
                replyTo={replyTo}
                onCancelReply={cancelReply}
            />
        </div>
    );
}
