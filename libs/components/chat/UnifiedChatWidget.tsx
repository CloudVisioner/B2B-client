'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/router';
import { CHAT_WS_URL } from '@/config/urls';
import { getJwtToken, isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { CHAT_QUERIES, GET_CHAT_CONVERSATION, GET_CHAT_THREADS, MARK_CHAT_READ, SEND_CHAT_MESSAGE } from '../../../apollo/user/chat';
import { OPEN_CHAT_EVENT } from '../../utils/openChat';
import { toastError } from '../../utils/toast';
import { tr, dateLocale } from '../../i18n';
import { setChatFocus } from '../../utils/demoFocus';

/** While the panel is open it also asks every few seconds, in case the live connection is down. */
const FALLBACK_POLL_MS = 15000;

const time = (value: string) => new Date(value).toLocaleString(dateLocale(), { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

/**
 * Listens on the WebSocket for "new message" and reloads the chat queries.
 * The socket carries no text: the queries read it, with their access check.
 * The token is sent as the first message, never in the address; it reconnects with a growing delay.
 */
function useChatSignals(token: string | null) {
  const client = useApolloClient();

  useEffect(() => {
    if (!token) return;
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let attempt = 0;

    const connect = () => {
      socket = new WebSocket(CHAT_WS_URL);
      socket.onopen = () => socket?.send(JSON.stringify({ event: 'auth', data: token }));
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.event === 'authenticated') attempt = 0;
          if (data.event === 'chat') client.refetchQueries({ include: CHAT_QUERIES });
        } catch {
          // not for us
        }
      };
      socket.onclose = (event) => {
        if (stopped || event.code === 4401) return; // 4401: the token is no longer good
        timer = setTimeout(connect, Math.min(1000 * 2 ** attempt++, 30000));
      };
    };
    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [token, client]);
}

type ChatConversationListProps = { quoteId: string | null; setQuoteId: React.Dispatch<React.SetStateAction<string | null>>; setIsOpen: React.Dispatch<React.SetStateAction<boolean>>; conversation: any };

function ChatConversationList({ quoteId, setQuoteId, conversation, setIsOpen }: ChatConversationListProps) {
  return (
    <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700">
      <div className="flex min-w-0 items-center gap-2">
        {quoteId && (
          <button onClick={() => setQuoteId(null)} aria-label={tr('All conversations')} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <span translate="no" className="notranslate material-symbols-outlined text-xl">arrow_back</span>
          </button>
        )}
        <div className="min-w-0">
          <h2 className="truncate font-bold text-slate-900 dark:text-white text-lg">{quoteId ? conversation?.otherName || tr('Messages') : tr('Messages')}</h2>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {quoteId ? conversation?.title || '' : tr('Private: only you and the other company')}
          </p>
        </div>
      </div>
      <button
        onClick={() => setIsOpen(false)}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label={tr('Close chat')}
      >
        <span translate="no" className="notranslate material-symbols-outlined text-xl">close</span>
      </button>
    </div>
  );
}

type ChatMessageInputProps = Record<'conversation' | 'submit', any>
  & { token: string | null; quoteId: string | null; text: string; setText: React.Dispatch<React.SetStateAction<string>>; sending: boolean };

function ChatMessageInput({ token, quoteId, conversation, text, setText, submit, sending }: ChatMessageInputProps) {
  return (
    token && quoteId && conversation && (
      conversation.canSend ? (
        <div className="flex items-center gap-2 border-t border-slate-200 dark:border-slate-700 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
            }}
            maxLength={1000}
            placeholder={tr('Type a message...')}
            aria-label={tr('Message')}
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white text-sm"
          />
          <button onClick={submit} disabled={!text.trim() || sending} aria-label={tr('Send')} className="rounded-xl bg-indigo-600 p-2.5 text-white disabled:opacity-50">
            <span translate="no" className="notranslate material-symbols-outlined text-lg">send</span>
          </button>
        </div>
      ) : (
        <p className="border-t border-slate-200 dark:border-slate-700 p-3 text-center text-xs text-slate-500">
          {tr('This conversation is closed: the quote is no longer active.')}
        </p>
      )
    )
  );
}

type ChatMessageAreaProps = Record<'note' | 'list' | 'threads' | 'chat' | 'conversation' | 'messages' | 'endRef', any>
  & { token: string | null; quoteId: string | null; setQuoteId: React.Dispatch<React.SetStateAction<string | null>> };

function ChatMessageArea({ token, note, quoteId, list, threads, setQuoteId, chat, conversation, messages, endRef }: ChatMessageAreaProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f6f6f8] dark:bg-slate-900">
      {!token ? (
        note(tr('Log in to see your messages.'))
      ) : !quoteId ? (
        list.error ? note(tr('Could not load your messages.'))
        : !list.data ? note('Loading...')
        : threads.length === 0 ? note(tr('No messages yet. Use the "Message" button on a quote or an order.'))
        : (
          <ul>
            {threads.map((t) => (
              <li key={t.quoteId}>
                <button onClick={() => setQuoteId(t.quoteId)} className="w-full border-b border-slate-200 dark:border-slate-800 px-5 py-3 text-left hover:bg-white dark:hover:bg-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-slate-900 dark:text-white">{t.otherName}</span>
                    {t.unread > 0 && <span className="min-w-[20px] rounded-full bg-red-500 px-1.5 text-center text-xs font-bold text-white">{t.unread}</span>}
                  </div>
                  <p className="truncate text-xs text-slate-500">{t.title}</p>
                  <p className="truncate text-sm text-slate-600 dark:text-slate-300">{t.lastText}</p>
                  <p className="text-[11px] text-slate-400">{time(t.lastAt)}</p>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : chat.error && !conversation ? (
        note(tr('Could not open this conversation.'))
      ) : !conversation ? (
        note('Loading...')
      ) : (
        <div className="space-y-2 p-4">
          {messages.length === 0 && note(tr('Write the first message.'))}
          {messages.map((m) => (
            <div key={m._id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${m.mine ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'}`}>
                <p className="whitespace-pre-wrap break-words text-sm">{m.text}</p>
                <p className={`mt-1 text-[10px] ${m.mine ? 'text-indigo-200' : 'text-slate-400'}`}>{time(m.createdAt)}</p>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      )}
    </div>
  );
}

function useChatWidgetState() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Log in and log out change the page, so look again then (and when the panel opens).
  useEffect(() => setToken(isLoggedIn() ? getJwtToken() : null), [router.asPath, isOpen]);
  useChatSignals(token);

  useEffect(() => setChatFocus(isOpen ? quoteId || undefined : undefined), [isOpen, quoteId]);
  // "Switch side" in the demo arrives with ?chat=<quote id>
  useEffect(() => {
    const wanted = router.query.chat;
    if (typeof wanted !== 'string' || !/^[a-f0-9]{24}$/.test(wanted) || !isLoggedIn()) return;
    setQuoteId(wanted);
    setIsOpen(true);
    const query = { ...router.query };
    delete query.chat;
    void router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
  }, [router.query.chat]);

  useEffect(() => {
    const open = (event: Event) => {
      setQuoteId((event as CustomEvent).detail?.quoteId || null);
      setText('');
      setIsOpen(true);
      try {
        (window as any).chatbase?.('close');
      } catch {
        // the assistant is not loaded yet
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);

  const context = { headers: token ? getHeaders() : {} };
  const list = useQuery(GET_CHAT_THREADS, {
    skip: !isOpen || !token || !!quoteId,
    fetchPolicy: 'network-only',
    pollInterval: FALLBACK_POLL_MS,
    context,
  });
  const chat = useQuery(GET_CHAT_CONVERSATION, {
    skip: !isOpen || !token || !quoteId,
    variables: { quoteId: quoteId ?? '' },
    fetchPolicy: 'network-only',
    pollInterval: FALLBACK_POLL_MS,
    context,
  });

  return { chat, quoteId, list, context, isOpen, endRef, text, setText, setQuoteId, setIsOpen, token };
}

/**
 * Private messages between the buyer and the provider of one quote (and of the order made from it).
 * Opened by openChat() from the header, the navbar and the "Message" buttons.
 */
export const UnifiedChatWidget: React.FC = () => {
  const { chat, quoteId, list, context, isOpen, endRef, text, setText, setQuoteId, setIsOpen, token } = useChatWidgetState();
  const conversation = chat.data?.getChatConversation?.quoteId === quoteId ? chat.data.getChatConversation : null;
  const messages: Array<{ _id: string; text: string; mine: boolean; createdAt: string }> = conversation?.messages || [];
  const threads: Array<{ quoteId: string; title: string; otherName: string; lastText: string; lastAt: string; unread: number }> =
    list.data?.getChatThreads || [];

  const [markRead] = useMutation(MARK_CHAT_READ, { context });
  const [send, { loading: sending }] = useMutation(SEND_CHAT_MESSAGE, { context, refetchQueries: CHAT_QUERIES });

  const lastId = messages[messages.length - 1]?._id;
  const read = useCallback(async () => {
    if (!quoteId) return;
    const { data } = await markRead({ variables: { quoteId } });
    if (data?.markChatRead) chat.client.refetchQueries({ include: ['UnreadChatCount'] });
  }, [quoteId, markRead, chat.client]);

  useEffect(() => {
    if (!isOpen || !lastId) return;
    endRef.current?.scrollIntoView({ block: 'end' });
    read().catch(() => undefined);
  }, [isOpen, lastId, read]);

  const submit = async () => {
    const message = text.trim();
    if (!message || !quoteId || sending) return;
    try {
      await send({ variables: { input: { quoteId, text: message } } });
      setText('');
    } catch (error) {
      toastError(error as Error, tr('Your message was not sent.'));
    }
  };

  if (!isOpen) return null;

  const note = (message: string) => <p className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">{message}</p>;

  return (
    <motion.div
      role="dialog"
      aria-label={tr('Messages')}
      initial={{ x: 420, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 260 }}
      className="fixed bottom-24 right-6 z-[999999] w-[380px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-8rem)] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl flex flex-col border border-slate-200 dark:border-slate-700 overflow-hidden backdrop-blur-xl"
    >
      <ChatConversationList quoteId={quoteId} setQuoteId={setQuoteId} conversation={conversation} setIsOpen={setIsOpen} />

      <ChatMessageArea token={token} note={note} quoteId={quoteId} list={list} threads={threads} setQuoteId={setQuoteId} chat={chat} conversation={conversation} messages={messages} endRef={endRef} />

      <ChatMessageInput token={token} quoteId={quoteId} conversation={conversation} text={text} setText={setText} submit={submit} sending={sending} />
    </motion.div>
  );
};
