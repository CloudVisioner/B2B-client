import { msg } from '../../i18n';

export interface Notification {
  _id: string;
  type: 'QUOTE_SENT' | 'QUOTE_ACCEPTED' | 'QUOTE_REJECTED' | 'QUOTE_WITHDRAWN' | 'QUOTE_EXPIRED' | `ORDER_${string}` | null;
  message: string;
  read: boolean;
  createdAt: string;
  relatedQuoteId?: string;
  senderUserData?: {
    _id: string;
    userNick?: string;
    userEmail?: string;
  };
}

export const FILTER_TABS = [msg('All'), msg('Unread'), msg('Archived')] as const;

export type FilterTab = typeof FILTER_TABS[number];
