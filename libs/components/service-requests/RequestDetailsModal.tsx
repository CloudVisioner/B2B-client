import React from 'react';
import { StatusBadge, actionLabel, actionIcon, formatDate, mapCategory } from './requestDisplay';
import { tr } from '../../i18n';
import { subCategoryLabel } from '../../utils/categories';
import { codeLabel } from '../../i18n/labels';

type RequestDetailsModalProps =
  Record<'selectedRequest' | 'setEditingRequest' | 'handleCancelRequest' | 'handlePrimaryAction', any>
  & {
    setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setIsEditModalOpen: React.Dispatch<React.SetStateAction<boolean>>; isUpdatingStatus: boolean;
  };

function RequestDetailsModalCategory({ selectedRequest }: Pick<RequestDetailsModalProps, 'selectedRequest'>) {
  return (
    <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-5 border border-amber-200">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
          <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">sell</span>
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Category')}</p>
          <p className="text-lg font-bold text-slate-900">
            {selectedRequest.reqCategory ? mapCategory(selectedRequest.reqCategory) : tr('Uncategorized')}
          </p>
          {selectedRequest.reqSubCategory && (
            <p className="text-sm text-slate-600 mt-1">{tr(subCategoryLabel(selectedRequest.reqSubCategory))}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function RequestDetailsModalModalHeader({ selectedRequest, setIsModalOpen }: Pick<RequestDetailsModalProps, 'selectedRequest' | 'setIsModalOpen'>) {
  return (
    <div className="px-8 py-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono font-bold text-slate-400 tracking-widest uppercase">
              #{selectedRequest._id.slice(-6).toUpperCase()}
            </span>
            <StatusBadge status={selectedRequest.reqStatus} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">{selectedRequest.reqTitle}</h2>
        </div>
        <button
          onClick={() => setIsModalOpen(false)}
          className="ml-4 p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-2xl">close</span>
        </button>
      </div>
    </div>
  );
}

function RequestDetailsModalQuotesInfoIfOpen({ selectedRequest }: Pick<RequestDetailsModalProps, 'selectedRequest'>) {
  return (
    selectedRequest.reqStatus === 'OPEN' && ((selectedRequest.reqTotalQuotes != null && selectedRequest.reqTotalQuotes > 0) || (selectedRequest.reqNewQuotesCount != null && selectedRequest.reqNewQuotesCount > 0)) && (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Quotes Received')}</p>
            {selectedRequest.reqTotalQuotes != null && selectedRequest.reqTotalQuotes > 0 && (
            <p className="text-2xl font-bold text-emerald-700">
                {selectedRequest.reqTotalQuotes}
            </p>
            )}
          </div>
          {(selectedRequest.reqNewQuotesCount ?? 0) > 0 && (
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">{tr('+{reqNewQuotesCount} New', { reqNewQuotesCount: selectedRequest.reqNewQuotesCount })}</span>
            </div>
          )}
        </div>
      </div>
    )
  );
}

function RequestDetailsModalRequiredSkills({ selectedRequest }: Pick<RequestDetailsModalProps, 'selectedRequest'>) {
  return (
    selectedRequest.reqSkillsNeeded && selectedRequest.reqSkillsNeeded.length > 0 && (
      <div>
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span translate="no" className="notranslate material-symbols-outlined text-base">psychology</span>
          {tr('Required Skills')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {selectedRequest.reqSkillsNeeded.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-lg border border-indigo-200"
            >
              <span translate="no" className="notranslate material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
              {skill}
            </span>
          ))}
        </div>
      </div>
    )
  );
}

type RequestDetailsModalModalFooterProps = Pick<RequestDetailsModalProps, 'setIsModalOpen' | 'selectedRequest' | 'setEditingRequest' | 'setIsEditModalOpen' | 'handleCancelRequest' | 'isUpdatingStatus' | 'handlePrimaryAction'>;

function RequestDetailsModalModalFooter({ setIsModalOpen, selectedRequest, setEditingRequest, setIsEditModalOpen, handleCancelRequest, isUpdatingStatus, handlePrimaryAction }: RequestDetailsModalModalFooterProps) {
  return (
    <div className="px-8 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
      <button
        onClick={() => setIsModalOpen(false)}
        className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-white rounded-lg transition-colors border border-slate-200"
      >
        {tr('Close')}
      </button>
      <div className="flex items-center gap-3">
        {(selectedRequest.reqStatus === 'DRAFT' || selectedRequest.reqStatus === 'OPEN') && (
          <button
            onClick={() => {
              setIsModalOpen(false);
              setEditingRequest(selectedRequest);
              setIsEditModalOpen(true);
            }}
            className="px-5 py-2.5 text-sm font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-200 flex items-center gap-2"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-base">edit</span>
            {tr('Edit')}
          </button>
        )}
        {(selectedRequest.reqStatus === 'DRAFT' || selectedRequest.reqStatus === 'OPEN') && (
          <button
            onClick={() => handleCancelRequest(selectedRequest)}
            disabled={isUpdatingStatus}
            className="px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 flex items-center gap-2 disabled:opacity-50"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-base">block</span>
            {tr('Cancel request')}
          </button>
        )}
        <button 
          onClick={() => handlePrimaryAction(selectedRequest)}
          disabled={isUpdatingStatus && selectedRequest.reqStatus === 'DRAFT'}
          className="bg-[var(--primary)] hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2"
        >
          {actionIcon(selectedRequest.reqStatus) && (
            <span translate="no" className="notranslate material-symbols-outlined text-sm">{actionIcon(selectedRequest.reqStatus)}</span>
          )}
          {actionLabel(selectedRequest.reqStatus)}
        </button>
      </div>
    </div>
  );
}

function RequestDetailsModalKeyDetailsGrid({ selectedRequest }: Pick<RequestDetailsModalProps, 'selectedRequest'>) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-xl p-5 border border-indigo-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">payments</span>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Budget Range')}</p>
            <p className="text-lg font-bold text-slate-900">{selectedRequest.reqBudgetRange || tr('Not specified')}</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-xl p-5 border border-emerald-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">calendar_month</span>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Deadline')}</p>
            <p className="text-lg font-bold text-slate-900">
              {selectedRequest.reqDeadline ? formatDate(selectedRequest.reqDeadline) : tr('Not set')}
            </p>
          </div>
        </div>
      </div>

      <RequestDetailsModalCategory selectedRequest={selectedRequest} />

      <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-5 border border-purple-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-white text-xl">speed</span>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Urgency')}</p>
            <p className="text-lg font-bold text-slate-900 capitalize">
              {codeLabel('urgency', selectedRequest.reqUrgency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function RequestTimestamps({ selectedRequest }: Pick<RequestDetailsModalProps, 'selectedRequest'>) {
  return (
    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Created')}</p>
        <p className="text-sm font-semibold text-slate-600">
          {selectedRequest.createdAt ? formatDate(selectedRequest.createdAt) : 'N/A'}
        </p>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Last Updated')}</p>
        <p className="text-sm font-semibold text-slate-600">
          {selectedRequest.updatedAt ? formatDate(selectedRequest.updatedAt) : 'N/A'}
        </p>
      </div>
    </div>
  );
}

export function RequestDetailsModal({ setIsModalOpen, selectedRequest, setEditingRequest, setIsEditModalOpen, handleCancelRequest, isUpdatingStatus, handlePrimaryAction }: RequestDetailsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setIsModalOpen(false)}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <RequestDetailsModalModalHeader selectedRequest={selectedRequest} setIsModalOpen={setIsModalOpen} />

        {/* Modal Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="space-y-6">
            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span translate="no" className="notranslate material-symbols-outlined text-base">description</span>
                {tr('Description')}
              </h3>
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedRequest.reqDescription || tr('No description provided.')}
                </p>
              </div>
            </div>

            {/* Key Details Grid */}
            <RequestDetailsModalKeyDetailsGrid selectedRequest={selectedRequest} />

            {/* Required Skills */}
            <RequestDetailsModalRequiredSkills selectedRequest={selectedRequest} />

            {/* Quotes Info (if open) */}
            <RequestDetailsModalQuotesInfoIfOpen selectedRequest={selectedRequest} />

            {/* Timestamps */}
            <RequestTimestamps selectedRequest={selectedRequest} />
          </div>
        </div>

        {/* Modal Footer */}
        <RequestDetailsModalModalFooter setIsModalOpen={setIsModalOpen} selectedRequest={selectedRequest} setEditingRequest={setEditingRequest} setIsEditModalOpen={setIsEditModalOpen} handleCancelRequest={handleCancelRequest} isUpdatingStatus={isUpdatingStatus} handlePrimaryAction={handlePrimaryAction} />
      </div>
    </div>
  );
}
