
"use client";

import { useState, useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Paperclip, Mic, Send, Smile, X } from "lucide-react";
import type { Message } from "@/lib/types";

type MessageInputProps = {
    onSendMessage: (text: string, replyTo?: Message) => void;
    onInputChange: (text: string) => void;
    replyTo?: Message;
    onCancelReply: () => void;
}

export const MessageInput = forwardRef<HTMLInputElement, MessageInputProps>(
    ({ onSendMessage, onInputChange, replyTo, onCancelReply }, ref) => {
    const [text, setText] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const localInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => localInputRef.current!);


    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        onSendMessage(text, replyTo);
        setText("");
        onCancelReply();
    };
    
    const handleAttachmentClick = () => {
        fileInputRef.current?.click();
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setText(e.target.value);
        onInputChange(e.target.value);
    }

    return (
        <footer className="border-t bg-card p-2 md:p-4">
            {replyTo && (
                <div className="mb-2 flex items-center justify-between rounded-md bg-muted p-2">
                    <div className="text-sm overflow-hidden">
                        <p className="font-semibold">Replying to {replyTo.senderId === 'user-0' ? 'yourself' : 'them'}</p>
                        <p className="truncate text-muted-foreground">{replyTo.text}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onCancelReply}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            )}
            <form onSubmit={handleSend} className="flex w-full items-center space-x-2">
                <Button type="button" variant="ghost" size="icon" onClick={handleAttachmentClick}>
                    <Paperclip className="h-5 w-5" />
                    <span className="sr-only">Attach file</span>
                </Button>
                <Input type="file" ref={fileInputRef} className="hidden" />

                <div className="relative flex-1">
                    <Input
                        ref={localInputRef}
                        type="text"
                        placeholder="Type a message..."
                        value={text}
                        onChange={handleTextChange}
                        className="rounded-full py-5 pr-12"
                        autoComplete="off"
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
});
MessageInput.displayName = "MessageInput";
