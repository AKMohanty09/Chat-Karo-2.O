
import { ChatContainer } from "@/components/chat/ChatContainer";

// This is now a clean Server Component that extracts the ID.
export default function ConversationPage({ params }: { params: { id: string } }) {
    // It passes the 'id' as a simple string prop to the client component.
    return <ChatContainer conversationId={params.id} />;
}
