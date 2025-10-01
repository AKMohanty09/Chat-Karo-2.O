import { ChatView } from "@/components/chat/ChatView";
import { conversations, loggedInUserId } from "@/lib/data";
import type { Conversation, User } from "@/lib/data";
import { notFound } from "next/navigation";

export default function ConversationPage({ params }: { params: { id: string } }) {
    const conversation = conversations.find(c => c.id === params.id);

    if (!conversation) {
        // A more realistic scenario would be to create a new conversation
        // For this mockup, we'll just show not found for non-predefined convos
        if (params.id.startsWith('conv-')) {
          notFound();
        }
        // This is a new chat, create a dummy conversation
        const newConversation: Conversation = {
            id: params.id,
            participants: [],
            messages: []
        }
        return <ChatView conversation={newConversation} loggedInUserId={loggedInUserId} />;
    }

    return <ChatView conversation={conversation} loggedInUserId={loggedInUserId} />;
}
