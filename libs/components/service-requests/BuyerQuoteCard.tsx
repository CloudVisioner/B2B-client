import { tr, dateLocale, currency } from '../../i18n';
import { codeLabel } from '../../i18n/labels';
import { openChat } from '../../utils/openChat';

type BuyerQuoteCardProps =
  Record<'quote' | 'handleReject' | 'handleAccept', any>
  & {
    rejectingQuote: string | null; acceptingQuote: string | null; isRejecting: boolean | undefined;
    isAccepting: boolean | undefined;
  };

type BuyerQuoteActionsProps = Pick<BuyerQuoteCardProps, 'quote' | 'handleReject' | 'rejectingQuote' | 'acceptingQuote' | 'isRejecting' | 'isAccepting' | 'handleAccept'>;

function BuyerQuoteActions({ quote, handleReject, rejectingQuote, acceptingQuote, isRejecting, isAccepting, handleAccept }: BuyerQuoteActionsProps) {
  return (
    quote.quoteStatus === 'PENDING' && (
      <>
        <button
          onClick={() => handleReject(quote._id)}
          disabled={rejectingQuote === quote._id || acceptingQuote === quote._id || isRejecting || isAccepting}
          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {(rejectingQuote === quote._id || isRejecting) ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-sm animate-spin">sync</span>
              {tr('Rejecting...')}
            </>
          ) : (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-sm">close</span>
              {tr('Reject')}
            </>
          )}
        </button>
        <button
          onClick={() => handleAccept(quote._id)}
          disabled={acceptingQuote === quote._id || rejectingQuote === quote._id || isAccepting || isRejecting}
          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {(acceptingQuote === quote._id || isAccepting) ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-sm animate-spin">sync</span>
              {tr('Accepting...')}
            </>
          ) : (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-sm">check_circle</span>
              {tr('Accept')}
            </>
          )}
        </button>
      </>
    )
  );
}

type BuyerQuoteMessageProps = Pick<BuyerQuoteCardProps, 'quote' | 'handleReject' | 'rejectingQuote' | 'acceptingQuote' | 'isRejecting' | 'isAccepting' | 'handleAccept'>;

function BuyerQuoteMessage({ quote, handleReject, rejectingQuote, acceptingQuote, isRejecting, isAccepting, handleAccept }: BuyerQuoteMessageProps) {
  return (
    <div className="flex items-center gap-2">
      <span className={`px-2 py-1 text-xs font-medium rounded ${
                    quote.quoteStatus === 'ACCEPTED' 
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : quote.quoteStatus === 'REJECTED'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
        {codeLabel('quote', quote.quoteStatus)}
      </span>
      <button type="button" onClick={() => openChat(quote._id)} className="px-3 py-1.5 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
        <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
        {tr('Message')}
      </button>
      <BuyerQuoteActions quote={quote} handleReject={handleReject} rejectingQuote={rejectingQuote} acceptingQuote={acceptingQuote} isRejecting={isRejecting} isAccepting={isAccepting} handleAccept={handleAccept} />
    </div>
  );
}

export function BuyerQuoteCard({ quote, handleReject, rejectingQuote, acceptingQuote, isRejecting, isAccepting, handleAccept }: BuyerQuoteCardProps) {
  return (
    <div
      className={`p-5 rounded-xl border transition-all ${
                    quote.quoteStatus === 'ACCEPTED'
                      ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800'
                      : quote.quoteStatus === 'REJECTED'
                      ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-md'
                  }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">{tr('Provider')}</p>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {quote.quoteProviderOrgData?.organizationName || tr('Unknown Provider')}
          </p>
        </div>
        <div className="text-right ml-4">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{currency()}{quote.quoteAmount?.toLocaleString()}</p>
        </div>
      </div>

      <div className="mb-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
          {quote.quoteMessage}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">
            {new Date(quote.createdAt).toLocaleDateString(dateLocale())}
          </span>
          {quote.quoteValidUntil && (
            <>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-400">{tr('Valid until {value}', { value: new Date(quote.quoteValidUntil).toLocaleDateString(dateLocale()) })}</span>
            </>
          )}
        </div>
        <BuyerQuoteMessage quote={quote} handleReject={handleReject} rejectingQuote={rejectingQuote} acceptingQuote={acceptingQuote} isRejecting={isRejecting} isAccepting={isAccepting} handleAccept={handleAccept} />
      </div>
    </div>
  );
}
