
"use client";

import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Check, CheckCheck, MoreHorizontal, Reply, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import Image from "next/image";
import React, { useState, useRef, type PointerEvent } from "react";
import { fromUnixTime, format } from 'date-fns';
import type { Message as MessageType, UserProfile } from "@/lib/types";
import { useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { useFirestore } from "@/firebase";

type MessageProps = {
    message: MessageType;
    isOwnMessage: boolean;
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

function ReplyCard({ message, senderName, isOwnMessage }: { message: NonNullable<MessageType['replyTo']>, senderName: string, isOwnMessage: boolean }) {
    return (
        <div className={cn(
            "mb-2 rounded-md border-l-2 border-accent p-2 text-sm",
            isOwnMessage ? "bg-white/30" : "bg-secondary"
        )}>
            <p className={cn("font-semibold", isOwnMessage && "text-primary-foreground/90")}>{senderName}</p>
            {message.type === 'image' && <p className={cn("text-muted-foreground", isOwnMessage && "text-primary-foreground/80")}>📷 Photo</p>}
            {message.type === 'voice' && <p className={cn("text-muted-foreground", isOwnMessage && "text-primary-foreground/80")}>🎤 Voice Message</p>}
            {(message.type === 'text' || message.type === 'reply') && <p className={cn("truncate", isOwnMessage ? "text-primary-foreground/80" : "text-muted-foreground" )}>{message.text}</p>}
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
             {/* Voice content UI remains the same */}
        </div>
    );
}

const LinkifiedText = ({ text, isOwnMessage }: { text: string; isOwnMessage: boolean }) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
  
    return (
      <p className="break-words">
        {parts.map((part, index) => {
          if (part.match(urlRegex)) {
            return (
              <a
                key={index}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()} // Prevent message drag when clicking link
                className={cn(
                    "underline",
                    isOwnMessage ? "hover:text-primary-foreground/80" : "hover:text-primary"
                )}
              >
                {part}
              </a>
            );
          }
          return part;
        })}
      </p>
    );
  };

export function Message({ message, isOwnMessage, onDelete, onReply }: MessageProps) {
    const firestore = useFirestore();
    const { data: sender } = useDoc<UserProfile>(doc(firestore, 'users', message.senderId));
    const { data: replySender } = useDoc<UserProfile>(message.replyTo?.senderId ? doc(firestore, 'users', message.replyTo.senderId) : null);

    const [dragX, setDragX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const messageRef = useRef<HTMLDivElement>(null);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const REPLY_THRESHOLD = 60;

    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        // No setIsDragging(true) here, we wait for movement
        messageRef.current?.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (!messageRef.current?.hasPointerCapture(e.pointerId)) return;

        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        
        // Only start dragging if horizontal movement is significant and more than vertical
        if (!isDragging) {
            if (Math.abs(deltaX) > 5 && Math.abs(deltaX) > Math.abs(deltaY)) {
                setIsDragging(true);
            } else if (Math.abs(deltaY) > 5) {
                // If vertical scroll is initiated, release capture
                messageRef.current?.releasePointerCapture(e.pointerId);
                return;
            }
        }
        
        if (isDragging) {
            // Only allow rightward drag
            const newDragX = Math.max(0, deltaX);
            setDragX(Math.min(newDragX, REPLY_THRESHOLD + 20));
        }
    };
    
    const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
        if (!messageRef.current?.hasPointerCapture(e.pointerId)) return;
        
        if (isDragging) {
            if (dragX >= REPLY_THRESHOLD) {
                onReply(message);
            }
        }

        setDragX(0);
        setIsDragging(false);
        messageRef.current?.releasePointerCapture(e.pointerId);
    };

    const messageContainerClasses = cn(
        "group relative w-fit max-w-[75%] items-start gap-3",
        isOwnMessage ? "ml-auto" : "mr-auto",
    );

    const messageBubbleClasses = cn(
        "max-w-full rounded-lg p-2",
        isOwnMessage
            ? "rounded-br-none bg-primary text-primary-foreground"
            : "rounded-bl-none bg-card shadow-sm dark:bg-card"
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
            default:
                return <LinkifiedText text={message.text} isOwnMessage={isOwnMessage} />;
        }
    }
    
    const replySenderName = message.replyTo?.senderId === sender?.uid ? "You" : replySender?.name || '...';
    
    const transitionClass = isDragging ? '' : 'transition-transform duration-200 ease-out';

    return (
        <div 
            className={cn("relative w-full", isOwnMessage ? "flex justify-end" : "flex justify-start")}
            style={{ touchAction: 'pan-y' }} // Allow vertical scroll on mobile
        >
            <div className="absolute inset-y-0 left-0 flex items-center pl-4">
                 <Reply className={cn("h-5 w-5 text-muted-foreground transition-opacity", dragX > 20 ? 'opacity-100' : 'opacity-0')} />
            </div>
            <div
                ref={messageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={cn(messageContainerClasses, transitionClass)}
                style={{ transform: `translateX(${dragX}px)` }}
            >
                <div className={messageBubbleClasses}>
                    {message.type === 'reply' && message.replyTo && <ReplyCard message={message.replyTo} senderName={replySenderName} isOwnMessage={isOwnMessage} />}

                    {renderMessageContent()}
                    
                    <div className="mt-1 flex items-center justify-end gap-2 text-xs">
                        <span className={cn(isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground")}>{formatTimestamp(message.timestamp)}</span>
                        {isOwnMessage && <ReadReceipt status={message.status} />}
                    </div>
                </div>

                <div className={cn(
                    "absolute top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100",
                    isOwnMessage ? "left-0 -translate-x-full pr-2" : "right-0 translate-x-full pl-2",
                    isDragging && 'opacity-0' // Hide on drag
                )}>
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
        </div>
    );
}
