
import Link from 'next/link';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { formatDistanceToNow, fromUnixTime } from 'date-fns';
import { useUser } from '@/firebase';
import { Skeleton } from '../ui/skeleton';
import type { Conversation, UserProfile } from '@/lib/types';
import { cn } from '@/lib/utils';

type ChatListProps = {
  conversations: Conversation[];
  allUsers: UserProfile[];
  loading: boolean;
};

export function ChatList({ conversations, allUsers, loading }: ChatListProps) {
  const { user: loggedInUser } = useUser();

  if (loading) {
    return (
      <div className="space-y-1 p-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 rounded-lg p-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const getOtherParticipant = (conversation: Conversation) => {
    if (!loggedInUser) return null;
    const otherId = conversation.participants.find((p) => p !== loggedInUser.uid);
    return allUsers.find(u => u.uid === otherId);
  };
  
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    // Firestore Timestamps can be seconds/nanoseconds objects
    const date = fromUnixTime(timestamp.seconds);
    return formatDistanceToNow(date, { addSuffix: true });
  }

  if (conversations.length === 0) {
    return <p className="p-4 text-center text-muted-foreground">No conversations yet. Start a new one!</p>
  }

  const sortedConversations = [...conversations].sort((a, b) => {
    const timeA = a.lastMessage?.timestamp?.seconds || 0;
    const timeB = b.lastMessage?.timestamp?.seconds || 0;
    return timeB - timeA;
  });


  return (
    <div className="space-y-1 p-2">
      {sortedConversations.map((conv) => {
        const otherUser = getOtherParticipant(conv);

        if (!otherUser) return null;
        
        const unreadCount = conv.unreadCounts?.[loggedInUser!.uid] || 0;
        const isLastMessageOwn = conv.lastMessage?.senderId === loggedInUser?.uid;
        let lastMessageText = conv.lastMessage?.text ? `${isLastMessageOwn ? 'You: ' : ''}${conv.lastMessage.text}` : 'No messages yet';

        return (
          <Link href={`/conversations/${conv.id}`} key={conv.id}>
            <div className="flex items-center space-x-4 rounded-lg p-3 transition-colors hover:bg-muted">
             <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="text-xl bg-primary/20 text-primary font-semibold">
                    {otherUser.avatarFallback}
                  </AvatarFallback>
                </Avatar>
                {otherUser.presence?.status === 'online' && (
                   <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
                )}
             </div>
              <div className="flex-1 overflow-hidden">
                <p className={cn("font-semibold truncate", unreadCount > 0 && "font-bold")}>{otherUser.name}</p>
                <p className={cn("text-sm text-muted-foreground truncate", unreadCount > 0 && "text-foreground font-medium")}>{lastMessageText}</p>
              </div>
              <div className="flex flex-col items-end space-y-1 text-xs">
                 <p className="text-muted-foreground whitespace-nowrap">{formatTimestamp(conv.lastMessage?.timestamp)}</p>
                 {unreadCount > 0 && (
                    <Badge className="w-5 h-5 flex items-center justify-center p-0">{unreadCount}</Badge>
                 )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
