
"use client";

import { Avatar, AvatarFallback } from "../ui/avatar";
import Link from "next/link";
import { ArrowLeft, MoreVertical, Trash2, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "./ThemeToggle";
import type { UserProfile } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, fromUnixTime } from "date-fns";
import { useEffect, useState } from "react";
import { CautionIcon } from "../icons/CautionIcon";

type ChatHeaderProps = {
    user?: UserProfile | null;
    onClearChat: () => void;
    onLogout: () => void;
}

const formatLastSeen = (timestamp: any) => {
    if (!timestamp) return 'Offline';
    const date = fromUnixTime(timestamp.seconds);
    return `Last seen ${formatDistanceToNow(date, { addSuffix: true })}`;
};

export function ChatHeader({ user, onClearChat, onLogout }: ChatHeaderProps) {
    const [statusText, setStatusText] = useState(user?.presence?.status === 'online' ? 'Online' : formatLastSeen(user?.presence?.lastChanged));

    useEffect(() => {
        const updateStatus = () => {
            if (user?.presence?.status === 'online') {
                setStatusText('Online');
            } else {
                setStatusText(formatLastSeen(user?.presence?.lastChanged));
            }
        };

        updateStatus();

        // Update last seen every minute
        const intervalId = setInterval(updateStatus, 60000);

        return () => clearInterval(intervalId);
    }, [user?.presence]);
    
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
                             {user.presence?.status === 'online' && (
                                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-card" />
                            )}
                        </div>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <div className="h-4">
                               <p className={cn("text-xs transition-colors", statusColor)}>{statusText}</p>
                            </div>
                        </div>
                    </>
                ) : (
                    <p className="font-semibold">New Chat</p>
                )}
            </div>
            <div className="flex items-center">
                 <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreVertical />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Clear Chat</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete all messages in this conversation for everyone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={onClearChat} className="bg-destructive hover:bg-destructive/90">
                            Clear Chat
                        </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Logout">
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <div className="flex justify-center">
                                <CautionIcon />
                            </div>
                            <AlertDialogTitle className="text-center">Confirm Logout</AlertDialogTitle>
                            <AlertDialogDescription className="text-center">
                                Are you sure you want to log out and go to the Physics Wallah page?
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="sm:justify-center">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={onLogout} className="bg-destructive hover:bg-destructive/90">
                                Logout
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                
                <ThemeToggle />
            </div>
        </header>
    )
}
