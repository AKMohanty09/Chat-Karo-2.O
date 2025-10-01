# **App Name**: Chat Karo

## Core Features:

- User Authentication: Secure user authentication using JWT and hashed passwords, with secure cookie storage on the Next.js frontend.
- Real-Time Instant Messaging: Instant bi-directional chat communication using Socket.IO for low-latency message delivery.
- Typing Indicator: Real-time 'User is typing...' status using Socket.IO events to enhance the chat experience.
- Read Receipts: Visual read receipts (e.g., green double checkmark) updated in real-time via Socket.IO upon message view.
- Image Sharing: Secure image uploads to Cloudinary with URLs stored in MongoDB for media-rich conversations.
- Message Replies: Functionality to reply to specific messages, visually rendering the quoted original message above the new reply.
- Message Deletion: Allows removal of messages by either soft delete (removing from user view) or hard delete (permanently deleting within a time limit).
- Theme Toggle: Dark and light theme with a toggle button, mobile-only.
- Messaging List: User name profile pic as per the first letter of name, unread messages in numbers, and last message in the list. A button at the bottom shows a list of users to start a conversation.
- Voice Messaging: Send voice messages.

## Style Guidelines:

- Primary color: Fresh Green (#4CAF50) for the main accents, symbolizing freshness and growth.
- Background color: Clean White (#F9F9F9) to maintain a simple and modern aesthetic.
- Accent color: A desaturated, darker green (#43A047) will be used for interactive elements to create a visual hierarchy.
- Body and headline font: 'Karla', a humanist sans-serif combining modern look with a little warmth and personality, suitable for both headlines and body text.
- Simple and consistent icons for navigation and actions, ensuring clarity and usability on mobile devices.
- Mobile-first responsive design optimized for small screens, scaling up gracefully to larger screens.
- Subtle animations and transitions for loading states, message delivery, and UI interactions to enhance the user experience.