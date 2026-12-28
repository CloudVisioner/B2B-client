import { tr, msg } from '../../../i18n';

export function isBuyerOrgType(t: string | undefined) {
  return t === 'BUYER';
}

export function isProviderOrgType(t: string | undefined) {
  return t === 'SERVICE_PROVIDER' || t === 'PROVIDER';
}

type FormatOrgActivityProps =
  {
    organizationType?: string; requestCount?: number | null; quoteCount?: number | null; orderCount?: number | null;
    memberCount?: number | null;
  };

export function formatOrgActivity(org: FormatOrgActivityProps) {
  const members = Number(org.memberCount) || 0;
  const counted = (n: number, one: string, many: string) => tr(n === 1 ? one : many, { n });
  const membersText = counted(members, msg('{n} member'), msg('{n} members'));
  const r = Number(org.requestCount) || 0;
  const q = Number(org.quoteCount) || 0;
  const o = Number(org.orderCount) || 0;
  const requests = counted(r, msg('{n} service request'), msg('{n} service requests'));
  const quotes = counted(q, msg('{n} quote'), msg('{n} quotes'));
  const orders = counted(o, msg('{n} order'), msg('{n} orders'));
  if (isBuyerOrgType(org.organizationType)) return [requests, orders, membersText].join(' · ');
  if (isProviderOrgType(org.organizationType)) return [quotes, orders, membersText].join(' · ');
  return [requests, quotes, orders, membersText].join(' · ');
}
