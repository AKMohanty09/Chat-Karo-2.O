
"use client";

import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { Message } from "./Message";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, writeBatch, deleteDoc, getDocs, where, getDoc } from "firebase/firestore";
import type { Conversation, Message as MessageType, UserProfile } from "@/lib/types";
import { getDatabase, ref, onValue, off, set, onDisconnect, serverTimestamp as rtdbServerTimestamp } from "firebase/database";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { cn } from "@/lib/utils";
import { TypingIndicator } from "./TypingIndicator";

type ChatViewProps = {
    conversation: Conversation;
    loggedInUserId: string;
};

export function ChatView({ conversation, loggedInUserId }: ChatViewProps) {
    const firestore = useFirestore();
    const otherParticipantId = conversation.participants.find(p => p !== loggedInUserId);
    const { toast } = useToast();

    // Presence Management
    useEffect(() => {
        if (!loggedInUserId || !firestore) return;

        const db = getDatabase();
        const userStatusDatabaseRef = ref(db, '/status/' + loggedInUserId);
        const userStatusFirestoreRef = doc(firestore, 'users', loggedInUserId);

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

        const unsubscribe = onValue(connectedRef, (snap) => {
            if (snap.val() === true) {
                // We're connected.
                onDisconnect(userStatusDatabaseRef).set(isOfflineForDatabase).catch((err) => {
                    console.error("Could not establish onDisconnect handler:", err);
                });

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
          if (loggedInUserId) {
            set(ref(db, '/status/' + loggedInUserId), isOfflineForDatabase);
            updateDoc(doc(firestore, 'users', loggedInUserId), isOfflineForFirestore);
          }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
          unsubscribe();
          window.removeEventListener('beforeunload', handleBeforeUnload);
          if (loggedInUserId) {
            // Set offline status when user navigates away from chat view
            set(userStatusDatabaseRef, isOfflineForDatabase);
            updateDoc(userStatusFirestoreRef, isOfflineForFirestore);
          }
        };
    }, [loggedInUserId, firestore]);

    const otherParticipantRef = useMemo(() => {
        if (!firestore || !otherParticipantId) return null;
        return doc(firestore, 'users', otherParticipantId);
    }, [firestore, otherParticipantId]);
    const { data: otherParticipant } = useDoc<UserProfile>(otherParticipantRef);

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

    // RTDB setup for typing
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
            const myTypingRef = ref(db, `typing/${conversation.id}/${loggedInUserId}`);
            set(myTypingRef, false);
        };
    }, [conversation.id, otherParticipantId, loggedInUserId]);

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

    // Scroll logic
    useEffect(() => {
        const mainEl = mainContentRef.current;
        if (!mainEl) return;
    
        const isScrolledToBottom = mainEl.scrollHeight - mainEl.clientHeight <= mainEl.scrollTop + 150;
        
        // Scroll to bottom on initial load
        if (!messagesLoading && mainEl.dataset.initialLoad !== 'done') {
          mainEl.scrollTop = mainEl.scrollHeight;
          mainEl.dataset.initialLoad = 'done';
          return;
        }
        
        // Scroll for new messages or typing indicator
        if (isScrolledToBottom) {
            mainEl.scrollTop = mainEl.scrollHeight;
        }
    
      }, [messages, messagesLoading, isOtherUserTyping]);

    // Mark messages as 'delivered' when recipient comes online
    useEffect(() => {
        if (otherParticipant?.presence?.status === 'online' && messages && firestore && loggedInUserId) {
            const batch = writeBatch(firestore);
            let updated = false;
            messages.forEach(message => {
                if (message.senderId === loggedInUserId && message.status === 'sent') {
                    const msgRef = doc(firestore, 'conversations', conversation.id, 'messages', message.id);
                    batch.update(msgRef, { status: 'delivered' });
                    updated = true;
                }
            });
            if (updated) {
                batch.commit().catch(async (serverError) => {
                    // This could get noisy, so for now we'll just log it.
                    console.error("Failed to update message status to delivered:", serverError);
                });
            }
        }
    }, [otherParticipant?.presence?.status, messages, firestore, loggedInUserId, conversation.id]);

    // Mark messages as 'read' when viewed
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
                 batch.commit().catch(async (serverError) => {
                    const permissionError = new FirestorePermissionError({
                      path: convRef.path,
                      operation: 'update',
                      requestResourceData: { [`unreadCounts.${loggedInUserId}`]: 0 },
                    });
                    errorEmitter.emit('permission-error', permissionError);
                 });
            }
        }
    }, [messages, firestore, loggedInUserId, conversation.id]);
    
    
    const handleSendMessage = (text: string, replyTo?: MessageType) => {
        if (text.trim()) {
            updateTypingStatus(false);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

            const messagesCol = collection(firestore, 'conversations', conversation.id, 'messages');
            const newMessage: Omit<MessageType, 'id'> = {
                senderId: loggedInUserId,
                text,
                timestamp: serverTimestamp(),
                status: otherParticipant?.presence?.status === 'online' ? 'delivered' : 'sent',
                type: replyTo ? 'reply' : 'text',
            };
            if (replyTo) {
                const { id, ...replyToData } = replyTo;
                newMessage.replyTo = replyToData;
            }

            addDoc(messagesCol, newMessage)
              .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: messagesCol.path,
                  operation: 'create',
                  requestResourceData: newMessage,
                });
                errorEmitter.emit('permission-error', permissionError);
              });


            // Update the last message and unread count on the conversation
            const conversationDoc = doc(firestore, 'conversations', conversation.id);
            const currentUnread = conversation.unreadCounts?.[otherParticipantId!] || 0;
            const updateData = {
                lastMessage: {
                    text,
                    timestamp: serverTimestamp(),
                    senderId: loggedInUserId,
                },
                [`unreadCounts.${otherParticipantId}`]: currentUnread + 1,
            };
            updateDoc(conversationDoc, updateData)
              .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: conversationDoc.path,
                  operation: 'update',
                  requestResourceData: updateData,
                });
                errorEmitter.emit('permission-error', permissionError);
              });
        }
    };
    
    const handleDeleteMessage = (messageId: string) => {
        const messageRef = doc(firestore, 'conversations', conversation.id, 'messages', messageId);
        deleteDoc(messageRef)
            .then(async () => {
                // If it was the last message, update the conversation's lastMessage
                if (conversation.lastMessage && messages?.slice(-1)[0]?.id === messageId) {
                    const newLastMessage = messages.length > 1 ? messages[messages.length - 2] : { text: 'Chat cleared', timestamp: serverTimestamp(), senderId: loggedInUserId };
                     const conversationDoc = doc(firestore, 'conversations', conversation.id);
                     const updateData = {
                         lastMessage: {
                             text: newLastMessage.text,
                             timestamp: newLastMessage.timestamp,
                             senderId: newLastMessage.senderId,
                         }
                     };
                     await updateDoc(conversationDoc, updateData)
                        .catch(async (serverError) => {
                            const permissionError = new FirestorePermissionError({
                                path: conversationDoc.path,
                                operation: 'update',
                                requestResourceData: updateData,
                            });
                            errorEmitter.emit('permission-error', permissionError);
                        });
                }
                toast({ title: "Message Deleted" });
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: messageRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };
    
    const handleClearChat = async () => {
        const messagesColRef = collection(firestore, 'conversations', conversation.id, 'messages');
        try {
            const querySnapshot = await getDocs(messagesColRef);
            if (querySnapshot.empty) {
                toast({ title: "Chat is already empty." });
                return;
            }
            
            const batch = writeBatch(firestore);
            querySnapshot.forEach(doc => {
                batch.delete(doc.ref);
            });

            // Also update the conversation's lastMessage
            const conversationDocRef = doc(firestore, 'conversations', conversation.id);
            batch.update(conversationDocRef, {
                lastMessage: {
                    text: 'Chat cleared',
                    timestamp: serverTimestamp(),
                    senderId: loggedInUserId,
                },
                [`unreadCounts.${loggedInUserId}`]: 0,
                [`unreadCounts.${otherParticipantId}`]: 0,
            });

            await batch.commit();

            toast({ title: "Chat cleared successfully." });

        } catch (error) {
             const permissionError = new FirestorePermissionError({
                path: messagesColRef.path,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
             toast({ variant: 'destructive', title: "Error", description: "Could not clear chat." });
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
            <ChatHeader user={otherParticipant} onClearChat={handleClearChat} />
            <main ref={mainContentRef} className="flex-1 overflow-y-auto p-4 space-y-2">
                {messagesLoading && <p className="text-center text-muted-foreground">Loading messages...</p>}
                {!messagesLoading && messages?.length === 0 && <p className="text-center text-muted-foreground">No messages yet. Say hi!</p>}
                {messages?.map((msg, index) => {
                    const prevMessage = index > 0 ? messages[index - 1] : null;
                    const showAvatar = !prevMessage || prevMessage.senderId !== msg.senderId;

                    return (
                        <Message 
                            key={msg.id} 
                            message={msg} 
                            isOwnMessage={msg.senderId === loggedInUserId}
                            showAvatar={showAvatar}
                            onDelete={handleDeleteMessage}
                            onReply={onReply}
                        />
                    );
                })}
                {isOtherUserTyping && <TypingIndicator avatarFallback={otherParticipant?.avatarFallback} />}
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

    