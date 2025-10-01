"use client";

import type { User } from "@/lib/data";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useRouter } from "next/navigation";
import { loggedInUserId } from "@/lib/data";

type UserListProps = {
    users: User[];
}

export function UserList({ users }: UserListProps) {
    const router = useRouter();

    const handleUserClick = (userId: string) => {
        // In a real app, you'd check if a conversation exists or create a new one.
        // For now, we'll just navigate to a placeholder conversation ID.
        const newConvId = `conv-${Math.floor(Math.random() * 100)}`;
        router.push(`/conversations/${newConvId}`);
    }

    const otherUsers = users.filter(u => u.id !== loggedInUserId);

    return (
        <div className="space-y-1 py-4">
            {otherUsers.map(user => (
                <div 
                    key={user.id}
                    onClick={() => handleUserClick(user.id)}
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
