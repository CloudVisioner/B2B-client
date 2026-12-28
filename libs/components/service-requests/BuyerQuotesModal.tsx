import { ServiceRequest } from './types';
import { useState } from 'react';
import { tr } from '../../i18n';
import { BuyerQuoteCard } from './BuyerQuoteCard';

/* ═══════════════════════════════════════════════════════════
   Premium Buyer Quotes Modal Component
   ═══════════════════════════════════════════════════════════ */
export type BuyerQuotesModalProps =
  {
    open: boolean; onClose: () => void; request: ServiceRequest; quotes: any[]; loading: boolean;
    onAcceptQuote: (quoteId: string) => Promise<void>; onRejectQuote: (quoteId: string) => Promise<void>;
    isAccepting?: boolean; isRejecting?: boolean; refetchQuotes?: () => Promise<any>;
  };

type BuyerQuotesListProps = Pick<BuyerQuotesModalProps, 'loading' | 'quotes' | 'isRejecting' | 'isAccepting'>
  & Record<'handleReject' | 'handleAccept', any>
  & { rejectingQuote: string | null; acceptingQuote: string | null };

function BuyerQuotesList({ loading, quotes, handleReject, rejectingQuote, acceptingQuote, isRejecting, isAccepting, handleAccept }: BuyerQuotesListProps) {
  return (
    loading ? (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-3 flex items-center justify-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-2xl animate-spin">sync</span>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{tr('Loading quotes...')}</p>
      </div>
    ) : quotes.length === 0 ? (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 opacity-20">
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-slate-400">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{tr('No quotes yet')}</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{tr('Providers haven\'t submitted quotes for this request')}</p>
      </div>
    ) : (
      <div className="space-y-3">
        {quotes.map((quote: any) => (
          <BuyerQuoteCard
            key={quote._id}
            quote={quote}
            handleReject={handleReject}
            rejectingQuote={rejectingQuote}
            acceptingQuote={acceptingQuote}
            isRejecting={isRejecting}
            isAccepting={isAccepting}
            handleAccept={handleAccept}
          />
        ))}
      </div>
    )
  );
}

export function BuyerQuotesModal({ open, onClose, request, quotes, loading, onAcceptQuote, onRejectQuote, isAccepting, isRejecting, refetchQuotes }: BuyerQuotesModalProps) {
  const [acceptingQuote, setAcceptingQuote] = useState<string | null>(null);
  const [rejectingQuote, setRejectingQuote] = useState<string | null>(null);

  if (!open) return null;

  const handleAccept = async (quoteId: string) => {
    setAcceptingQuote(quoteId);
    try {
      await onAcceptQuote(quoteId);
      if (refetchQuotes) await refetchQuotes();
    } finally {
      setAcceptingQuote(null);
    }
  };

  const handleReject = async (quoteId: string) => {
    setRejectingQuote(quoteId);
    try {
      await onRejectQuote(quoteId);
      if (refetchQuotes) await refetchQuotes();
    } finally {
      setRejectingQuote(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Simple Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{tr('Quotes Received')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {request.reqTitle || tr('Request #{value}', { value: request._id.slice(-6).toUpperCase() })}
              </p>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <BuyerQuotesList loading={loading} quotes={quotes} handleReject={handleReject} rejectingQuote={rejectingQuote} acceptingQuote={acceptingQuote} isRejecting={isRejecting} isAccepting={isAccepting} handleAccept={handleAccept} />
        </div>
      </div>
    </div>
  );
}
