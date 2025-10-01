import type { Conversation } from '@/lib/data';
import { loggedInUserId } from '@/lib/data';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';

type ChatListProps = {
  conversations: Conversation[];
};

export function ChatList({ conversations }: ChatListProps) {
  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants.find((p) => p.id !== loggedInUserId);
  };

  const getLastMessage = (conversation: Conversation) => {
    return conversation.messages[conversation.messages.length - 1];
  };
  
  const getUnreadCount = (conversation: Conversation) => {
    return conversation.messages.filter(m => m.senderId !== loggedInUserId && m.status !== 'read').length;
  }

  return (
    <div className="space-y-1 p-2">
      {conversations.map((conv) => {
        const otherUser = getOtherParticipant(conv);
        const lastMessage = getLastMessage(conv);
        const unreadCount = getUnreadCount(conv);

        if (!otherUser) return null;
        
        let lastMessageText = '';
        if (lastMessage) {
            switch (lastMessage.type) {
                case 'image':
                    lastMessageText = '📷 Photo';
                    break;
                case 'voice':
                    lastMessageText = '🎤 Voice message';
                    break;
                default:
                    lastMessageText = lastMessage.text;
            }
        }


        return (
          <Link href={`/conversations/${conv.id}`} key={conv.id}>
            <div className="flex items-center space-x-4 rounded-lg p-3 transition-colors hover:bg-muted">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-xl bg-primary/20 text-primary font-semibold">
                  {otherUser.avatarFallback}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{otherUser.name}</p>
                <p className="text-sm text-muted-foreground truncate">{lastMessageText}</p>
              </div>
              <div className="flex flex-col items-end space-y-1 text-xs">
                <p className="text-muted-foreground">{lastMessage?.timestamp}</p>
                {unreadCount > 0 && (
                  <Badge className="bg-primary text-primary-foreground">{unreadCount}</Badge>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
