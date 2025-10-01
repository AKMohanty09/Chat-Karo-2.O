
import type { ImagePlaceholder } from './placeholder-images';
import { PlaceHolderImages } from './placeholder-images';
import type { Conversation, UserProfile } from './types';

// This file now only contains placeholder image logic.
// All user and conversation data is fetched from Firestore.

const sharedImage = PlaceHolderImages.find(p => p.id === 'sharedImage1');

// Example of how to use image (can be removed)
export const exampleImageUsage = {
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
};
