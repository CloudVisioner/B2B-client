import { msg, tr, getLocale } from '.';
import { demoKorean } from './demo-ko';

// What happened -> the sentence. Records made before messageKey existed are shown as stored.
const SENTENCES: Record<string, string> = {
  QUOTE_RECEIVED: msg('A new quote arrived for "{arg}".'),
  QUOTE_ACCEPTED: msg('Your quote was accepted! Order #{arg}'),
  QUOTE_ACCEPTED_TITLE: msg('Your quote for "{arg}" was accepted.'),
  QUOTE_OTHER_CHOSEN: msg('The buyer chose another quote for "{arg}".'),
  QUOTE_NOT_ACCEPTED: msg('Your quote for "{arg}" was not accepted.'),
  QUOTE_WITHDRAWN: msg('A provider withdrew their quote for "{arg}".'),
  QUOTE_EXPIRED_OWN: msg('Your quote for "{arg}" has expired.'),
  QUOTE_EXPIRED_RECEIVED: msg('A quote for "{arg}" has expired.'),
  REQUEST_CANCELLED: msg('The request "{arg}" was cancelled by the buyer.'),
  ORDER_STARTED: msg('Work started on "{arg}".'),
  ORDER_DELIVERED: msg('Delivered, please confirm: "{arg}"'),
  ORDER_COMPLETED: msg('The buyer confirmed as completed: "{arg}"'),
  ORDER_CANCELLED: msg('The buyer cancelled the order: "{arg}"'),
};

export function notificationText(n: { message?: string | null; messageKey?: string | null; messageArg?: string | null }): string {
  const sentence = n.messageKey ? SENTENCES[n.messageKey] : undefined;
  return sentence ? tr(sentence, { arg: getLocale() === 'ko' ? demoKorean(n.messageArg ?? '') : n.messageArg ?? '' }) : n.message || tr('Notification');
}
