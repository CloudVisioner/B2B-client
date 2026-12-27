// Every backend code the screens show. The codes themselves never reach the screen.
// "context|Text" keys let the same English word have different Korean per record type.
import { msg, tr } from '.';

const LABELS = {
  request: {
    DRAFT: msg('request|Draft'), OPEN: msg('request|Open'), ACTIVE: msg('request|Active'), COMPLETED: msg('request|Completed'),
    CLOSED: msg('request|Closed'), CANCELLED: msg('request|Cancelled'),
  },
  quote: {
    PENDING: msg('quote|Pending'), ACCEPTED: msg('quote|Accepted'), REJECTED: msg('quote|Rejected'), EXPIRED: msg('quote|Expired'),
    CANCELLED: msg('quote|Cancelled'), DELETED: msg('quote|Deleted'),
  },
  order: {
    NEW: msg('order|New'), ACTIVE: msg('order|Active'), PENDING_PAYMENT: msg('order|Pending payment'), PAID: msg('order|Paid'),
    IN_PROGRESS: msg('order|In progress'), DELIVERED: msg('order|Delivered'), COMPLETED: msg('order|Completed'),
    CANCELLED: msg('order|Cancelled'), DISPUTE: msg('order|In dispute'),
  },
  urgency: { NORMAL: msg('urgency|Normal'), URGENT: msg('urgency|Urgent'), CRITICAL: msg('urgency|Critical') },
  role: {
    BUYER: msg('role|Buyer'), PROVIDER: msg('role|Provider'), ADMIN: msg('role|Admin'), SUPER_ADMIN: msg('role|Super admin'),
    CONTENT_ADMIN: msg('role|Content admin'), USER: msg('role|User'),
  },
  account: {
    ACTIVE: msg('account|Active'), INACTIVE: msg('account|Inactive'), PENDING: msg('account|Pending approval'),
    PENDING_REVIEW: msg('account|In review'), APPROVED: msg('account|Approved'), REJECTED: msg('account|Rejected'),
    SUSPENDED: msg('account|Suspended'), BLOCKED: msg('account|Blocked'), DELETED: msg('account|Deleted'), DELETE: msg('account|Deleted'),
    BLOCK: msg('account|Blocked'),
  },
  article: { DRAFT: msg('article|Draft'), PUBLISHED: msg('article|Published'), ARCHIVED: msg('article|Archived') },
} as const;

export type LabelKind = keyof typeof LABELS;

/** The text for a code, in the current language. Accepts any spelling ("in progress", "In_Progress"). */
export function codeLabel(kind: LabelKind, code: string | null | undefined): string {
  if (!code) return '';
  const table = LABELS[kind] as Record<string, string>;
  const key = table[String(code).toUpperCase().replace(/[\s-]+/g, '_')];
  return key ? tr(key) : String(code);
}
