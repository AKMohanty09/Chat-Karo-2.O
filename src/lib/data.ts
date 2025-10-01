import type { ImagePlaceholder } from './placeholder-images';
import { PlaceHolderImages } from './placeholder-images';

export type User = {
  id: string;
  name: string;
  avatarFallback: string;
};

export type Message = {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'voice' | 'reply';
  imageUrl?: string;
  imageHint?: string;
  audioUrl?: string;
  replyTo?: Omit<Message, 'replyTo'>;
};

export type Conversation = {
  id: string;
  participants: User[];
  messages: Message[];
};

export const loggedInUserId = 'user-0';

export const users: User[] = [
  { id: 'user-0', name: 'You', avatarFallback: 'Y' },
  { id: 'user-1', name: 'Alina', avatarFallback: 'A' },
  { id: 'user-2', name: 'Ben', avatarFallback: 'B' },
  { id: 'user-3', name: 'Chloe', avatarFallback: 'C' },
  { id: 'user-4', name: 'David', avatarFallback: 'D' },
  { id: 'user-5', name: 'Eva', avatarFallback: 'E' },
];

const sharedImage = PlaceHolderImages.find(p => p.id === 'sharedImage1');

export const conversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: [users[0], users[1]],
    messages: [
      {
        id: 'msg-1-1',
        senderId: 'user-1',
        text: 'Hey! How are you doing?',
        timestamp: '10:00 AM',
        status: 'read',
        type: 'text',
      },
      {
        id: 'msg-1-2',
        senderId: 'user-0',
        text: "I'm good, thanks for asking! Just working on the new project. How about you?",
        timestamp: '10:01 AM',
        status: 'read',
        type: 'text',
      },
      {
        id: 'msg-1-3',
        senderId: 'user-1',
        text: "Same here. It's been a busy week!",
        timestamp: '10:02 AM',
        status: 'read',
        type: 'text',
      },
       {
        id: 'msg-1-4',
        senderId: 'user-0',
        text: "Tell me about it. Did you see the latest designs?",
        timestamp: '10:03 AM',
        status: 'delivered',
        type: 'text',
      },
    ],
  },
  {
    id: 'conv-2',
    participants: [users[0], users[2]],
    messages: [
      {
        id: 'msg-2-1',
        senderId: 'user-2',
        text: 'Can you send me the report?',
        timestamp: 'Yesterday',
        status: 'read',
        type: 'text',
      },
      {
        id: 'msg-2-2',
        senderId: 'user-0',
        text: "Sure, I'll send it over in a minute.",
        timestamp: 'Yesterday',
        status: 'read',
        type: 'text',
      },
    ],
  },
  {
    id: 'conv-3',
    participants: [users[0], users[3]],
    messages: [
       {
        id: 'msg-3-1',
        senderId: 'user-0',
        text: 'What a beautiful view!',
        timestamp: '9:30 AM',
        status: 'read',
        type: 'reply',
        replyTo: {
            id: 'msg-3-0',
            senderId: 'user-3',
            text: 'Check this out!',
            timestamp: '9:29 AM',
            status: 'read',
            type: 'image',
            imageUrl: sharedImage?.imageUrl,
        }
      },
      {
        id: 'msg-3-2',
        senderId: 'user-3',
        text: 'I know right! It was amazing.',
        timestamp: '9:31 AM',
        status: 'read',
        type: 'text',
      },
    ],
  },
  {
    id: 'conv-4',
    participants: [users[0], users[4]],
    messages: [
      {
        id: 'msg-4-1',
        senderId: 'user-4',
        text: "I'm not sure I can make it to the meeting. I'll explain later.",
        timestamp: '8:45 AM',
        status: 'read',
        type: 'voice',
        audioUrl: '#',
      },
      {
        id: 'msg-4-2',
        senderId: 'user-0',
        text: 'Okay, no problem. Hope everything is alright!',
        timestamp: '8:46 AM',
        status: 'sent',
        type: 'text',
      },
    ],
  },
];
