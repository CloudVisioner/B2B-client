import React from 'react';
import { StatusBadge, actionLabel, actionIcon, formatDate, mapCategory } from './requestDisplay';
import { HiddenBadge } from '../admin/Badges';
import { tr, plural, msg } from '../../i18n';

type RequestCardProps =
  Record<'req' | 'setSelectedRequest' | 'messageProvider' | 'handlePrimaryAction', any>
  & {
    isOpen: boolean; isDraft: boolean; isActive: boolean;
    setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>; isUpdatingStatus: boolean;
  };

function RequestCardStatusNote({ isOpen, req }: Pick<RequestCardProps, 'isOpen' | 'req'>) {
  return (
    isOpen && ((req.reqTotalQuotes != null && req.reqTotalQuotes > 0) || (req.reqNewQuotesCount != null && req.reqNewQuotesCount > 0)) && (
      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
        <div className="flex items-center gap-4">
          {req.reqTotalQuotes != null && req.reqTotalQuotes > 0 && (
            <p className="text-sm font-bold text-slate-700">{plural(req.reqTotalQuotes, msg('{n} Quote Received'), msg('{n} Quotes Received'))}</p>
          )}
          {(req.reqNewQuotesCount ?? 0) > 0 && (
            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{tr('+{reqNewQuotesCount} New', { reqNewQuotesCount: req.reqNewQuotesCount })}</span>
          )}
        </div>
      </div>
    )
  );
}

function RequestCardMetaGrid({ req }: Pick<RequestCardProps, 'req'>) {
  return (
    <div className="grid grid-cols-3 gap-6 mb-6">
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400">payments</span>
        <div>
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Budget')}</p>
          <p className="font-bold text-slate-700 text-sm">{req.reqBudgetRange || tr('Not set')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400">calendar_month</span>
        <div>
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Deadline')}</p>
          <p className="font-bold text-slate-700 text-sm">{req.reqDeadline ? formatDate(req.reqDeadline) : tr('Not set')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-slate-400">sell</span>
        <div>
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">{tr('Category')}</p>
          <p className="font-bold text-slate-700 text-sm">{req.reqCategory ? mapCategory(req.reqCategory) : tr('Uncategorized')}</p>
        </div>
      </div>
    </div>
  );
}

type RequestCardFooterProps = Pick<RequestCardProps, 'setSelectedRequest' | 'req' | 'setIsModalOpen' | 'messageProvider' | 'handlePrimaryAction' | 'isUpdatingStatus'>;

function RequestCardFooter({ setSelectedRequest, req, setIsModalOpen, messageProvider, handlePrimaryAction, isUpdatingStatus }: RequestCardFooterProps) {
  return (
    <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between">
      <button
        onClick={() => {
          setSelectedRequest(req);
          setIsModalOpen(true);
        }}
        className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
      >
        {tr('View Details')}
      </button>
      {(req.reqStatus === 'ACTIVE' || req.reqStatus === 'COMPLETED') && (
        <button type="button" onClick={() => messageProvider(req._id)} className="ml-auto mr-2 px-4 py-2 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-medium rounded-lg transition-all flex items-center gap-1.5">
          <span translate="no" className="notranslate material-symbols-outlined text-sm">chat</span>
          {tr('Message')}
        </button>
      )}
      <button 
        onClick={() => handlePrimaryAction(req)}
        disabled={isUpdatingStatus}
        className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
      >
        {actionIcon(req.reqStatus) && (
          <span translate="no" className="notranslate material-symbols-outlined text-sm">{actionIcon(req.reqStatus)}</span>
        )}
        {actionLabel(req.reqStatus)}
      </button>
    </div>
  );
}

export function RequestCard({ req, isOpen, isDraft, isActive, setSelectedRequest, setIsModalOpen, messageProvider, handlePrimaryAction, isUpdatingStatus }: RequestCardProps) {
  return (
    <div
      className="bg-white border border-slate-200 rounded-lg overflow-hidden card-hover transition-all duration-200"
    >
      {/* Card body */}
      <div className="p-6">
        {/* Title row */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-400 tracking-widest uppercase mb-1 block">
              #{req._id.slice(-6).toUpperCase()}
            </span>
            <h3 className="text-lg font-bold text-slate-900 leading-tight">{req.reqTitle}</h3>
          </div>
          <StatusBadge status={req.reqStatus} />
          <HiddenBadge show={(req as any).isHidden} />
        </div>

        {/* Meta grid */}
        <RequestCardMetaGrid req={req} />

        {/* Status-specific section */}
        <RequestCardStatusNote isOpen={isOpen} req={req} />

        {isDraft && (
          <div className="p-4 bg-slate-50 rounded-lg border border-dashed border-slate-300 flex items-center justify-center">
            <p className="text-sm font-medium text-slate-500 italic">{tr('Review required before publishing to marketplace')}</p>
          </div>
        )}

        {isActive && (
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold text-blue-700">{tr('Work in Progress')}</p>
              <span className="text-xs font-bold text-blue-600">50%</span>
            </div>
            <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: '50%' }}></div>
            </div>
          </div>
        )}
      </div>

      {/* Card footer */}
      <RequestCardFooter setSelectedRequest={setSelectedRequest} req={req} setIsModalOpen={setIsModalOpen} messageProvider={messageProvider} handlePrimaryAction={handlePrimaryAction} isUpdatingStatus={isUpdatingStatus} />
    </div>
  );
}
