
import type { Timestamp } from "firebase/firestore";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatarFallback: string;
  presence?: {
    status: 'online' | 'offline';
    lastChanged: Timestamp | any;
  }
}

export interface Message {
  id: string; // Document ID from Firestore
  senderId: string;
  text: string;
  timestamp: Timestamp | any; // Firestore ServerTimestamp
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'voice' | 'reply';
  imageUrl?: string;
  imageHint?: string;
  audioUrl?: string;
  replyTo?: Omit<Message, 'id' | 'replyTo'>;
}

export interface Conversation {
  id: string; // Document ID from Firestore
  participants: string[]; // Array of user UIDs
  lastMessage?: {
    text: string;
    timestamp: Timestamp | any;
    senderId: string;
  };
  unreadCounts?: {
    [userId: string]: number;
  }
}
