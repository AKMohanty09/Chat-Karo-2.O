
"use client";

import { Avatar, AvatarFallback } from "../ui/avatar";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import type { UserProfile } from "@/lib/types";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";


type UserListProps = {
    users: UserProfile[];
}

export function UserList({ users }: UserListProps) {
    const router = useRouter();
    const { user: loggedInUser } = useUser();
    const firestore = useFirestore();
    const [creatingChat, setCreatingChat] = useState(false);
    const { toast } = useToast();

    const handleUserClick = async (targetUser: UserProfile) => {
        if (!loggedInUser || creatingChat) return;

        setCreatingChat(true);

        try {
            const conversationsRef = collection(firestore, 'conversations');
            // Check if a conversation already exists between these two users
            const q = query(conversationsRef, 
                where('participants', 'in', [[loggedInUser.uid, targetUser.uid], [targetUser.uid, loggedInUser.uid]])
            );
            const querySnapshot = await getDocs(q);
            let existingConvId: string | null = null;
            
            if (!querySnapshot.empty) {
                // Check permissions on existing conversations
                const accessibleDocs = querySnapshot.docs.filter(doc => doc.data().participants.includes(loggedInUser.uid));
                if(accessibleDocs.length > 0) {
                    existingConvId = accessibleDocs[0].id;
                }
            }

            if (existingConvId) {
                router.push(`/conversations/${existingConvId}`);
            } else {
                // Create a new conversation
                const newConvData = {
                    participants: [loggedInUser.uid, targetUser.uid],
                    lastMessage: {
                        text: 'Conversation started',
                        timestamp: serverTimestamp(),
                        senderId: loggedInUser.uid,
                    },
                    unreadCounts: {
                        [loggedInUser.uid]: 0,
                        [targetUser.uid]: 0,
                    }
                };

                addDoc(conversationsRef, newConvData)
                    .then((newDocRef) => {
                        router.push(`/conversations/${newDocRef.id}`);
                    })
                    .catch(async (serverError) => {
                        const permissionError = new FirestorePermissionError({
                          path: conversationsRef.path,
                          operation: 'create',
                          requestResourceData: newConvData,
                        });
                        errorEmitter.emit('permission-error', permissionError);
                    });
            }
        } catch (error: any) {
            // This will catch errors from getDocs if rules deny read access
            if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                  path: '/conversations',
                  operation: 'list',
                });
                errorEmitter.emit('permission-error', permissionError);
            } else {
                 toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Could not start a new conversation."
                })
            }
        } finally {
            setCreatingChat(false);
        }
    }

    const otherUsers = users.filter(u => u.uid !== loggedInUser?.uid);

    return (
        <div className="space-y-1 py-4">
            {otherUsers.map(user => (
                <div 
                    key={user.uid}
                    onClick={() => handleUserClick(user)}
                    className="flex items-center gap-4 p-2 rounded-md hover:bg-muted cursor-pointer"
                >
                    <Avatar className="h-10 w-10">
                        <AvatarFallback className="text-lg bg-primary/20 text-primary font-semibold">
                            {user.avatarFallback}
                        </AvatarFallback>
                    </Avatar>
                    <p className="font-medium">{user.name}</p>
                </div>
            ))}
        </div>
    )
}
