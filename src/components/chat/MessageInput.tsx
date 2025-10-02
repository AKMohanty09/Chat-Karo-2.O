
"use client";

import { useState, useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Send, X } from "lucide-react";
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
    const localInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => localInputRef.current!);


    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSendMessage(text, replyTo);
        setText("");
        if (replyTo) {
          onCancelReply();
        }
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
                        <p className="font-semibold text-primary">Replying</p>
                        <p className="truncate text-muted-foreground">{replyTo.text}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onCancelReply}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            )}
            <form onSubmit={handleSend} className="flex w-full items-center space-x-2">
                <Input
                    ref={localInputRef}
                    type="text"
                    placeholder="Type a message..."
                    value={text}
                    onChange={handleTextChange}
                    className="flex-1 rounded-full py-5"
                    autoComplete="off"
                />
                <Button type="submit" size="icon" className="rounded-full bg-primary hover:bg-accent shrink-0" disabled={!text.trim()}>
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send message</span>
                </Button>
            </form>
        </footer>
    )
});
MessageInput.displayName = "MessageInput";
