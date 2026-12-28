import React from 'react';
import { StatusBadge, formatDate, mapCategory } from './requestDisplay';
import { tr, currency } from '../../i18n';
import { codeLabel } from '../../i18n/labels';

type ViewProgressModalProps =
  Record<'progressRequest' | 'buyerOrganization' | 'acceptedQuote' | 'setSelectedRequest', any>
  & {
    setIsProgressModalOpen: React.Dispatch<React.SetStateAction<boolean>>; progressQuotesLoading: boolean;
    setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  };

function ProgressRequestInfo({ buyerOrganization, progressRequest }: Pick<ViewProgressModalProps, 'buyerOrganization' | 'progressRequest'>) {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg animate-slide-left" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
          <span translate="no" className="notranslate material-symbols-outlined text-white">business</span>
        </div>
        <h3 className="text-lg font-black text-slate-900">{tr('Company Request Information')}</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Organization')}</p>
            <p className="text-base font-bold text-slate-900">{buyerOrganization?.organizationName || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Industry')}</p>
            <p className="text-base font-medium text-slate-700">{buyerOrganization?.organizationIndustry || 'N/A'}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Category')}</p>
            <p className="text-base font-medium text-slate-700">{mapCategory(progressRequest.reqCategory)}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Budget Range')}</p>
            <p className="text-base font-bold text-indigo-600">{progressRequest.reqBudgetRange || 'N/A'}</p>
          </div>
        </div>
      </div>
      {progressRequest.reqDescription && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Description')}</p>
          <p className="text-sm text-slate-700 leading-relaxed">{progressRequest.reqDescription}</p>
        </div>
      )}
    </div>
  );
}

function ProgressProviderInfo({ acceptedQuote }: Pick<ViewProgressModalProps, 'acceptedQuote'>) {
  return (
    acceptedQuote && (
      <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl border-2 border-emerald-200 p-6 shadow-lg animate-slide-right" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <span translate="no" className="notranslate material-symbols-outlined text-white">storefront</span>
          </div>
          <h3 className="text-lg font-black text-slate-900">{tr('Accepted Quote Provider')}</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Provider Organization')}</p>
              <p className="text-base font-bold text-slate-900">{acceptedQuote.quoteProviderOrgData?.organizationName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Quote Amount')}</p>
              <p className="text-2xl font-black text-emerald-600">{currency()}{acceptedQuote.quoteAmount?.toLocaleString() || '0'}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Status')}</p>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                <span translate="no" className="notranslate material-symbols-outlined text-sm mr-1">check_circle</span>
                {tr('ACCEPTED')}
              </span>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{tr('Valid Until')}</p>
              <p className="text-base font-medium text-slate-700">
                {acceptedQuote.quoteValidUntil ? formatDate(acceptedQuote.quoteValidUntil) : 'N/A'}
              </p>
            </div>
          </div>
        </div>
        {acceptedQuote.quoteMessage && (
          <div className="mt-4 pt-4 border-t border-emerald-200">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Provider Message')}</p>
            <p className="text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">{acceptedQuote.quoteMessage}</p>
          </div>
        )}
      </div>
    )
  );
}

type ProgressModalBodyProps = Pick<ViewProgressModalProps, 'progressQuotesLoading' | 'buyerOrganization' | 'progressRequest' | 'acceptedQuote'>;

function ProgressModalBody({ progressQuotesLoading, buyerOrganization, progressRequest, acceptedQuote }: ProgressModalBodyProps) {
  return (
    <div className="p-8 space-y-6">
      {progressQuotesLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
        </div>
      ) : (
        <>
          {/* Company Request Info - Animated */}
          <ProgressRequestInfo buyerOrganization={buyerOrganization} progressRequest={progressRequest} />

          {/* Quote Provider Info - Animated */}
          <ProgressProviderInfo acceptedQuote={acceptedQuote} />

          {/* Project Timeline - Animated */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-lg animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                <span translate="no" className="notranslate material-symbols-outlined text-white">schedule</span>
              </div>
              <h3 className="text-lg font-black text-slate-900">{tr('Project Timeline')}</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                  <span translate="no" className="notranslate material-symbols-outlined text-indigo-600">event</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Deadline')}</p>
                  <p className="text-base font-bold text-slate-900">{progressRequest.reqDeadline ? formatDate(progressRequest.reqDeadline) : 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <span translate="no" className="notranslate material-symbols-outlined text-amber-600">priority_high</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{tr('Urgency')}</p>
                  <p className="text-base font-bold text-slate-900">{codeLabel('urgency', progressRequest.reqUrgency)}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

type ProjectProgressStepsProps = Pick<ViewProgressModalProps, 'progressRequest' | 'setIsProgressModalOpen' | 'progressQuotesLoading' | 'buyerOrganization' | 'acceptedQuote' | 'setSelectedRequest' | 'setIsModalOpen'>;

function ProjectProgressSteps({ progressRequest, setIsProgressModalOpen, progressQuotesLoading, buyerOrganization, acceptedQuote, setSelectedRequest, setIsModalOpen }: ProjectProgressStepsProps) {
  return (
    <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full my-8 modal-content">
      {/* Animated Header */}
      <div className="relative px-8 py-8 border-b border-slate-200 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
          <div className="relative flex items-start justify-between">
          <div className="flex-1 animate-slide-left">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <span translate="no" className="notranslate material-symbols-outlined text-white text-2xl">trending_up</span>
              </div>
              <StatusBadge status={progressRequest.reqStatus} />
            </div>
            <h2 className="text-3xl font-black text-white mb-2">{progressRequest.reqTitle}</h2>
            <p className="text-indigo-100 font-medium">{tr('Active Project Progress')}</p>
          </div>
          <button
            onClick={() => setIsProgressModalOpen(false)}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm"
          >
            <span translate="no" className="notranslate material-symbols-outlined text-white text-2xl">close</span>
          </button>
        </div>
      </div>

      {/* Modal Body with Animations */}
      <ProgressModalBody progressQuotesLoading={progressQuotesLoading} buyerOrganization={buyerOrganization} progressRequest={progressRequest} acceptedQuote={acceptedQuote} />

      {/* Modal Footer */}
      <div className="px-8 py-6 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
        <button
          onClick={() => setIsProgressModalOpen(false)}
          className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-white transition-all shadow-sm"
        >
          {tr('Close')}
        </button>
        <button
          onClick={() => {
            setIsProgressModalOpen(false);
            setSelectedRequest(progressRequest);
            setIsModalOpen(true);
          }}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg flex items-center gap-2"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
          {tr('View Full Details')}
        </button>
      </div>
    </div>
  );
}

export function ViewProgressModal({ setIsProgressModalOpen, progressRequest, progressQuotesLoading, buyerOrganization, acceptedQuote, setSelectedRequest, setIsModalOpen }: ViewProgressModalProps) {
  return (
    <>
      <style jsx>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideUpFadeIn {
              from { 
                opacity: 0;
                transform: translateY(20px);
              }
              to { 
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes slideInLeft {
              from {
                opacity: 0;
                transform: translateX(-30px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
            @keyframes slideInRight {
              from {
                opacity: 0;
                transform: translateX(30px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
            @keyframes slideInUp {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .modal-backdrop {
              animation: fadeIn 0.3s ease-in;
            }
            .modal-content {
              animation: slideUpFadeIn 0.5s ease-out;
            }
            .animate-slide-left {
              animation: slideInLeft 0.7s ease-out;
            }
            .animate-slide-right {
              animation: slideInRight 0.7s ease-out;
            }
            .animate-slide-up {
              animation: slideInUp 0.7s ease-out;
            }
          `}</style>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] modal-backdrop"
        onClick={() => setIsProgressModalOpen(false)}
      />
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 overflow-y-auto">
        <ProjectProgressSteps progressRequest={progressRequest} setIsProgressModalOpen={setIsProgressModalOpen} progressQuotesLoading={progressQuotesLoading} buyerOrganization={buyerOrganization} acceptedQuote={acceptedQuote} setSelectedRequest={setSelectedRequest} setIsModalOpen={setIsModalOpen} />
      </div>
    </>
  );
}
