import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_UNREAD_CHAT_COUNT } from '../../../apollo/user/chat';
import { getHeaders } from '../../../apollo/utils';
import { isLoggedIn } from '../../auth';
import { openChat } from '../../utils/openChat';
import { tr } from '../../i18n';

/** Header button with the number of unread messages. */
export const MessagesButton: React.FC = () => {
  const { data } = useQuery(GET_UNREAD_CHAT_COUNT, {
    skip: !isLoggedIn(),
    fetchPolicy: 'network-only',
    pollInterval: 30000,
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });
  const unread: number = data?.getUnreadChatCount || 0;

  return (
    <button
      type="button"
      onClick={() => openChat()}
      aria-label={unread ? tr('Messages, {unread} unread', { unread: unread }) : tr('Messages')}
      className="relative p-2.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-all duration-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-xl active:scale-95"
    >
      <span translate="no" className="notranslate material-symbols-outlined text-xl">chat</span>
      {unread > 0 && (
        <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 border-2 border-white dark:border-slate-900">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  );
};
