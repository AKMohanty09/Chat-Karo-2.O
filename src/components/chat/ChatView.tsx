"use client";

import type { Conversation } from "@/lib/data";
import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { Message } from "./Message";
import { useEffect, useRef, useState } from "react";
import type { Message as MessageType } from "@/lib/data";

type ChatViewProps = {
    conversation: Conversation;
    loggedInUserId: string;
};

export function ChatView({ conversation, loggedInUserId }: ChatViewProps) {
    const otherParticipant = conversation.participants.find(p => p.id !== loggedInUserId);
    const [messages, setMessages] = useState(conversation.messages);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);
    
    useEffect(() => {
      // Simulate another user typing
      const typingTimeout = setTimeout(() => {
        if (conversation.id === 'conv-1') {
          setIsTyping(true);
          const stopTypingTimeout = setTimeout(() => setIsTyping(false), 3000);
          return () => clearTimeout(stopTypingTimeout);
        }
      }, 2000);
      return () => clearTimeout(typingTimeout);
    }, [conversation.id]);

    const handleSendMessage = (newMessage: MessageType) => {
        setMessages(prevMessages => [...prevMessages, newMessage]);
        
        // Simulate a reply
        if (newMessage.text.toLowerCase().includes('project')) {
            setIsTyping(true);
            setTimeout(() => {
                const replyMessage: MessageType = {
                    id: `msg-${Date.now()}`,
                    senderId: otherParticipant?.id || 'user-1',
                    text: "Got it, I'll take a look.",
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    status: 'delivered',
                    type: 'text',
                };
                setMessages(prev => [...prev, replyMessage]);
                setIsTyping(false);
            }, 2000);
        }
    };
    
    const handleDeleteMessage = (messageId: string) => {
        setMessages(prevMessages => prevMessages.filter(m => m.id !== messageId));
    };

    return (
        <div className="flex h-screen flex-col bg-muted/20 dark:bg-background">
            <ChatHeader user={otherParticipant} />
            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <Message 
                        key={msg.id} 
                        message={msg} 
                        isOwnMessage={msg.senderId === loggedInUserId} 
                        onDelete={handleDeleteMessage}
                    />
                ))}
                {isTyping && otherParticipant && (
                    <div className="flex items-center space-x-2">
                         <div className="bg-muted p-3 rounded-lg rounded-bl-none">
                            <div className="flex items-center space-x-1">
                                <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-pulse delay-0"></span>
                                <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-pulse delay-200"></span>
                                <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-pulse delay-400"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>
            <MessageInput onSendMessage={handleSendMessage} loggedInUserId={loggedInUserId} />
        </div>
    );
}
