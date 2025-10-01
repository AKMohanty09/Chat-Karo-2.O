"use client";

import { useState, useRef } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Paperclip, Mic, Send, Smile } from "lucide-react";
import type { Message } from "@/lib/data";

type MessageInputProps = {
    onSendMessage: (message: Message) => void;
    loggedInUserId: string;
}

export function MessageInput({ onSendMessage, loggedInUserId }: MessageInputProps) {
    const [text, setText] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim()) {
            const newMessage: Message = {
                id: `msg-${Date.now()}`,
                senderId: loggedInUserId,
                text,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: 'sent',
                type: 'text',
            };
            onSendMessage(newMessage);
            setText("");
        }
    };
    
    const handleAttachmentClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <footer className="border-t bg-card p-2 md:p-4">
            <form onSubmit={handleSend} className="flex w-full items-center space-x-2">
                <Button type="button" variant="ghost" size="icon" onClick={handleAttachmentClick}>
                    <Paperclip className="h-5 w-5" />
                    <span className="sr-only">Attach file</span>
                </Button>
                <Input type="file" ref={fileInputRef} className="hidden" />

                <div className="relative flex-1">
                    <Input
                        type="text"
                        placeholder="Type a message..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="rounded-full py-5 pr-12"
                    />
                    <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2">
                        <Smile className="h-5 w-5 text-muted-foreground" />
                        <span className="sr-only">Add emoji</span>
                    </Button>
                </div>
                
                {text ? (
                    <Button type="submit" size="icon" className="rounded-full bg-primary hover:bg-accent shrink-0">
                        <Send className="h-5 w-5" />
                        <span className="sr-only">Send message</span>
                    </Button>
                ) : (
                    <Button type="button" variant="ghost" size="icon" className="rounded-full shrink-0">
                        <Mic className="h-5 w-5" />
                        <span className="sr-only">Record voice message</span>
                    </Button>
                )}
            </form>
        </footer>
    )
}
