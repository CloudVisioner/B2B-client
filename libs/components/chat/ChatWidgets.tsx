import React from 'react';
import { UnifiedChatWidget } from './UnifiedChatWidget';

/** Added once in _app.tsx: the private message panel. The AI assistant bubble is Chatbase (see ChatbaseWidget.tsx). */
export const ChatWidgets: React.FC = () => <UnifiedChatWidget />;
