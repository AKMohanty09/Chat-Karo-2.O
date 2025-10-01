
"use client";

import { Avatar, AvatarFallback } from "../ui/avatar";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "./ThemeToggle";
import type { UserProfile } from "@/lib/types";

type ChatHeaderProps = {
    user?: UserProfile | null;
}

export function ChatHeader({ user }: ChatHeaderProps) {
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
                        <Avatar className="h-10 w-10">
                            <AvatarFallback className="text-lg bg-primary/20 text-primary font-semibold">
                                {user.avatarFallback}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-primary">online</p>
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
