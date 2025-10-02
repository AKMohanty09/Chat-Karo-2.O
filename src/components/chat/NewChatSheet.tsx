
"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MessageSquarePlus } from "lucide-react";
import { UserList } from "./UserList";
import type { UserProfile } from "@/lib/types";

type NewChatSheetProps = {
    users: UserProfile[];
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export function NewChatSheet({ users, isOpen, setIsOpen }: NewChatSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button className="w-full" size="lg">
          <MessageSquarePlus className="mr-2 h-5 w-5" />
          New Conversation
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Start a new chat</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
            <UserList users={users} setIsOpen={setIsOpen} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
