import { ServiceRequest } from './types';
import { tr, dateLocale, currency } from '../../i18n';
import { codeLabel } from '../../i18n/labels';
import { openChat } from '../../utils/openChat';

type ViewQuotesModalProps =
  {
    open: boolean; onClose: () => void; job: ServiceRequest | null; quotes: any[]; loading: boolean;
    providerOrgId?: string; currentUserId?: string; onEditQuote?: (quote: any) => void;
    onDeleteQuote?: (quoteId: string) => void; onResubmitQuote?: (quote: any) => void; deletingQuote?: boolean;
  };

// ── View Quotes Modal (split mine vs others)
export function ViewQuotesModal({
  open, onClose, job, quotes, loading, providerOrgId, currentUserId, onEditQuote, onDeleteQuote, onResubmitQuote,
  deletingQuote,
}: ViewQuotesModalProps) {
  if (!open || !job) return null;
  // Classify quotes based on provider organization ID and (fallback) creator user ID
  const mine = (quotes || []).filter((q: any) => {
    const orgId = q?.quoteProviderOrgData?._id;
    const creatorId = q?.quoteCreatedByUserData?._id;
    return (providerOrgId && orgId === providerOrgId) || (currentUserId && creatorId === currentUserId);
  });
  const others = (quotes || []).filter((q: any) => {
    const orgId = q?.quoteProviderOrgData?._id;
    const creatorId = q?.quoteCreatedByUserData?._id;
    const isMine =
      (providerOrgId && orgId === providerOrgId) || (currentUserId && creatorId === currentUserId);
    return !isMine;
  });
  const myQuote = mine[0];
  const canEditDelete = myQuote && myQuote.quoteStatus === 'PENDING';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Simple Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{tr('Quotes')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{job.reqTitle || job._id.slice(-6)}</p>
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
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-3 flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-2xl animate-spin">sync</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{tr('Loading quotes...')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Others Left */}
              <div>
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">{tr('Other Quotes ({count})', { count: others.length })}</h4>
                {others.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto mb-3 flex items-center justify-center">
                      <span translate="no" className="notranslate material-symbols-outlined text-slate-400">inbox</span>
                    </div>
                    <p className="text-sm font-medium text-slate-600">{tr('No other quotes yet')}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {others.map((q: any) => (
                      <div key={q._id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Provider')}</p>
                            <p className="text-base font-bold text-slate-900 truncate">
                              {q.quoteProviderOrgData?.organizationName || tr('Unknown Org')}
                            </p>
                          </div>
                          <div className="text-right ml-4">
                            <p className="text-2xl font-bold text-slate-900">{currency()}{q.quoteAmount?.toLocaleString()}</p>
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 mb-4 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">{q.quoteMessage}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                          <span className="text-xs font-medium text-slate-500">
                            {new Date(q.createdAt).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            q.quoteStatus === 'ACCEPTED' 
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : q.quoteStatus === 'REJECTED'
                              ? 'bg-red-100 text-red-700 border border-red-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {codeLabel('quote', q.quoteStatus)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mine Right */}
              <div>
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">{tr('My Quote')}</h4>
                {!myQuote ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto mb-3 flex items-center justify-center">
                      <span translate="no" className="notranslate material-symbols-outlined text-slate-400">request_quote</span>
                    </div>
                    <p className="text-sm font-medium text-slate-600">{tr('You have not proposed a quote for this request.')}</p>
                  </div>
                ) : (
                  <div className="bg-white border-2 border-indigo-200 rounded-xl p-6 shadow-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('My Organization')}</p>
                        <p className="text-base font-bold text-slate-900">
                          {myQuote.quoteProviderOrgData?.organizationName || tr('My Organization')}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-2xl font-bold text-indigo-600">{currency()}{myQuote.quoteAmount?.toLocaleString()}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 mb-4 leading-relaxed bg-indigo-50 p-3 rounded-lg border border-indigo-100">{myQuote.quoteMessage}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mb-4">
                      <span className="text-xs font-medium text-slate-500">
                        {new Date(myQuote.createdAt).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        myQuote.quoteStatus === 'ACCEPTED' 
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : myQuote.quoteStatus === 'REJECTED'
                          ? 'bg-red-100 text-red-700 border border-red-200'
                          : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                      }`}>
                        {codeLabel('quote', myQuote.quoteStatus)}
                      </span>
                    </div>
                    
                    <div className="mb-3 flex justify-end">
                      <button type="button" onClick={() => openChat(myQuote._id)} className="px-3 py-1.5 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
                        <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
                        {tr('Message buyer')}
                      </button>
                    </div>

                    {/* Edit & Delete Buttons for PENDING quotes */}
                    {canEditDelete && (
                      <div className="pt-4 border-t border-slate-100 flex gap-3">
                        {onEditQuote && (
                          <button
                            onClick={() => {
                              onEditQuote(myQuote);
                            }}
                            className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm"
                          >
                            <span translate="no" className="notranslate material-symbols-outlined text-base">edit</span>
                            {tr('Edit Quote')}
                          </button>
                        )}
                        {onDeleteQuote && (
                          <button
                            onClick={() => {
                              if (confirm(tr('Are you sure you want to delete this quote? You can submit a new one after deletion.'))) {
                                onDeleteQuote(myQuote._id);
                              }
                            }}
                            disabled={deletingQuote}
                            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                          >
                            {deletingQuote ? (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-base animate-spin">sync</span>
                                {tr('Deleting...')}
                              </>
                            ) : (
                              <>
                                <span translate="no" className="notranslate material-symbols-outlined text-base">delete</span>
                                {tr('Delete')}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                    
                    {/* Resubmit Button for REJECTED quotes */}
                    {myQuote.quoteStatus === 'REJECTED' && onResubmitQuote && job && job.reqStatus === 'OPEN' && (
                      <div className="pt-4 border-t border-slate-100">
                        <button
                          onClick={() => {
                            onResubmitQuote(myQuote);
                          }}
                          className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                          <span translate="no" className="notranslate material-symbols-outlined text-base">refresh</span>
                          {tr('Resubmit Modified Quote')}
                        </button>
                        <p className="text-xs text-slate-500 mt-2 text-center">
                          {tr('Submit a revised quote with updated terms, pricing, or approach')}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
