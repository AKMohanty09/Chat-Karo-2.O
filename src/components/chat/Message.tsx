
"use client";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Check, CheckCheck, MoreHorizontal, Play, Reply, Trash2, Pause } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import Image from "next/image";
import { useState } from "react";
import { Progress } from "../ui/progress";
import { fromUnixTime, format } from 'date-fns';
import type { Message as MessageType, UserProfile } from "@/lib/types";
import { useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";

type MessageProps = {
    message: MessageType;
    isOwnMessage: boolean;
    showAvatar: boolean;
    onDelete: (messageId: string) => void;
    onReply: (message: MessageType) => void;
};

function ReadReceipt({ status }: { status: MessageType['status'] }) {
    if (status === 'read') {
        return <CheckCheck className="h-4 w-4 text-primary" />;
    }
    if (status === 'delivered') {
        return <CheckCheck className="h-4 w-4" />;
    }
    return <Check className="h-4 w-4" />;
}

function ReplyCard({ message, senderName }: { message: NonNullable<MessageType['replyTo']>, senderName: string }) {
    return (
        <div className="mb-2 rounded-md border-l-2 border-primary bg-primary/10 p-2 text-sm">
            <p className="font-semibold">{senderName}</p>
            {message.type === 'image' && <p className="text-muted-foreground">📷 Photo</p>}
            {message.type === 'voice' && <p className="text-muted-foreground">🎤 Voice Message</p>}
            {message.type === 'text' && <p className="text-muted-foreground truncate">{message.text}</p>}
        </div>
    )
}

function ImageContent({ imageUrl, imageHint }: { imageUrl: string, imageHint?: string }) {
    return (
         <div className="relative aspect-video w-64 max-w-full cursor-pointer overflow-hidden rounded-md">
            <Image src={imageUrl} alt="Shared image" layout="fill" objectFit="cover" data-ai-hint={imageHint || 'photo'} />
        </div>
    )
}

function VoiceContent() {
    const [isPlaying, setIsPlaying] = useState(false);
    return (
        <div className="flex items-center gap-3 w-56">
            <Button size="icon" variant="ghost" className="shrink-0 rounded-full h-10 w-10" onClick={() => setIsPlaying(!isPlaying)}>
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <Progress value={isPlaying ? 40 : 0} className="h-1.5" />
            <span className="text-xs text-muted-foreground">0:12</span>
        </div>
    );
}

export function Message({ message, isOwnMessage, showAvatar, onDelete, onReply }: MessageProps) {
    const firestore = useFirestore();
    const { data: sender } = useDoc<UserProfile>(doc(firestore, 'users', message.senderId));
    const { data: replySender } = useDoc<UserProfile>(message.replyTo?.senderId ? doc(firestore, 'users', message.replyTo.senderId) : null);

    const messageContainerClasses = cn(
        "group relative flex items-start gap-3",
        !showAvatar && !isOwnMessage && "pl-11", // Add padding to align non-avatar messages
        isOwnMessage && "justify-end"
    );

    const messageBubbleClasses = cn(
        "max-w-xs rounded-lg p-3 md:max-w-md",
        isOwnMessage
            ? "rounded-br-none bg-primary text-primary-foreground"
            : "rounded-bl-none bg-card shadow-sm"
    );

    const formatTimestamp = (timestamp: any) => {
        if (!timestamp) return '';
        const date = fromUnixTime(timestamp.seconds);
        return format(date, 'p');
    }

    const renderMessageContent = () => {
        switch (message.type) {
            case 'image':
                return message.imageUrl ? <ImageContent imageUrl={message.imageUrl} imageHint={message.imageHint} /> : null;
            case 'voice':
                return <VoiceContent />;
            default: // Handles 'text' and 'reply'
                return <p className="break-words">{message.text}</p>;
        }
    }
    
    const replySenderName = message.replyTo?.senderId === sender?.uid ? "You" : replySender?.name || '...';

    return (
        <div className={messageContainerClasses}>
            {!isOwnMessage && sender && showAvatar && (
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-sm bg-primary/20 text-primary font-semibold">
                        {sender.avatarFallback}
                    </AvatarFallback>
                </Avatar>
            )}

            <div className={messageBubbleClasses}>
                {message.type === 'reply' && message.replyTo && <ReplyCard message={message.replyTo} senderName={replySenderName} />}

                {renderMessageContent()}
                
                <div className="mt-1 flex items-center justify-end gap-2 text-xs">
                    <span className={cn(isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground")}>{formatTimestamp(message.timestamp)}</span>
                    {isOwnMessage && <ReadReceipt status={message.status} />}
                </div>
            </div>

            <div className={cn("absolute top-0 opacity-0 transition-opacity group-hover:opacity-100", isOwnMessage ? "left-0 -translate-x-full pr-2" : "right-0 translate-x-full pl-2")}>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => onReply(message)}>
                            <Reply className="mr-2 h-4 w-4" />
                            <span>Reply</span>
                        </DropdownMenuItem>
                        {isOwnMessage && (
                            <DropdownMenuItem onClick={() => onDelete(message.id)} className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete</span>
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
