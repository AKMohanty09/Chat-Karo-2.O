
"use client";

import { Avatar, AvatarFallback } from "../ui/avatar";

type TypingIndicatorProps = {
    avatarFallback?: string;
};

export function TypingIndicator({ avatarFallback }: TypingIndicatorProps) {
    return (
        <div className="flex items-end gap-3 max-w-[75%]">
             <Avatar className="h-8 w-8">
                <AvatarFallback>{avatarFallback}</AvatarFallback>
            </Avatar>
            <div className="max-w-[75%] rounded-lg p-2 rounded-bl-none bg-card shadow-sm dark:bg-card">
                 <div className="bouncing-loader">
                    <div />
                    <div />
                    <div />
                </div>
            </div>
        </div>
    );
};
