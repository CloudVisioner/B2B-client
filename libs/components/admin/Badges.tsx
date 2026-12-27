import React from 'react';
import { tr } from '../../i18n';

const BADGE = 'inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-bold';

/** Marks a row that is demo data: it is never counted on the dashboard. */
export const DemoBadge = ({ show }: { show?: boolean }) =>
  show ? <span className={`${BADGE} border-violet-300 bg-violet-50 text-violet-700`}>{tr('Demo')}</span> : null;

export const HiddenBadge = ({ show }: { show?: boolean }) =>
  show ? <span className={`${BADGE} border-red-300 bg-red-100 text-red-700`}>{tr('Hidden by admin')}</span> : null;
