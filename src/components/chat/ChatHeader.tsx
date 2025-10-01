
"use client";

import { Avatar, AvatarFallback } from "../ui/avatar";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "./ThemeToggle";
import type { UserProfile } from "@/lib/types";

type ChatHeaderProps = {
    user?: UserProfile | null;
    isTyping: boolean;
}

export function ChatHeader({ user, isTyping }: ChatHeaderProps) {
    const statusText = isTyping ? "typing..." : user?.presence?.status === 'online' ? 'online' : 'offline';
    const statusColor = user?.presence?.status === 'online' ? 'text-primary' : 'text-muted-foreground';

    return (
        <header className="flex items-center justify-between border-b bg-card p-2 md:p-3 shadow-sm">
            <div className="flex items-center gap-3">
                <Button asChild variant="ghost" size="icon" className="md:hidden">
                    <Link href="/">
                        <ArrowLeft />
                    </Link>
                </Button>
                {user ? (
                    <>
                        <div className="relative">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback className="text-lg bg-primary/20 text-primary font-semibold">
                                    {user.avatarFallback}
                                </AvatarFallback>
                            </Avatar>
                             {user.presence?.status === 'online' && !isTyping && (
                                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-card" />
                            )}
                        </div>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className={`text-xs transition-colors ${statusColor}`}>{statusText}</p>
                        </div>
                    </>
                ) : (
                    <p className="font-semibold">New Chat</p>
                )}
            </div>
            <ThemeToggle />
        </header>
    )
}
