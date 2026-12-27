import { useEffect } from 'react';
import Script from 'next/script';

// Public ID, baked in at BUILD time. Empty at build = no widget.
const chatbotId = process.env.NEXT_PUBLIC_CHATBASE_CHATBOT_ID;

/** Chatbase's own queue: calls such as chatbase('open') made before the script loads are kept. */
function createQueue() {
  const w = window as any;
  if (w.chatbase && w.chatbase('getState') === 'initialized') return;
  const queue = (...args: unknown[]) => {
    (queue as any).q = (queue as any).q || [];
    (queue as any).q.push(args);
  };
  w.chatbase = new Proxy(queue, {
    get(target: any, prop: string) {
      if (prop === 'q') return target.q;
      return (...args: unknown[]) => target(prop, ...args);
    },
  });
}

/** The AI assistant bubble. Added once, in _app.tsx. */
export default function ChatbaseWidget() {
  useEffect(createQueue, []);
  if (!chatbotId) return null;
  // embed.min.js reads the chatbot ID from the script tag's id.
  return <Script src="https://www.chatbase.co/embed.min.js" id={chatbotId} strategy="lazyOnload" {...{ domain: 'www.chatbase.co' }} />;
}
