import { RequestSummaryCards } from './RequestSummaryCards';
import { tr, msg, plural } from '../../i18n';
import { friendlyError } from '../../utils/friendlyError';
import { ServiceRequest } from './types';
import { RequestCard } from './RequestCard';
import { ManagementLinks } from './ManagementLinks';
import { useRequestQuotes } from './useRequestQuotes';
import { useBuyerRequests } from './useBuyerRequests';
import { useRequestFilters } from './useRequestFilters';
import { requestActions } from './requestActions';
import { useRequestUpdates } from './useRequestUpdates';

type RequestListProps =
  Pick<ReturnType<typeof useBuyerRequests>, 'loading' | 'error' | 'serviceRequests'>
  & Pick<ReturnType<typeof useRequestFilters>, 'setSelectedRequest' | 'setIsModalOpen'>
  & Pick<ReturnType<typeof requestActions>, 'messageProvider' | 'handlePrimaryAction'>
  & {
    router: any; isUpdatingStatus: ReturnType<typeof useRequestUpdates>['isUpdatingStatus'];
    metaCounter: ReturnType<typeof useRequestQuotes>['metaCounter'];
  };

function RequestListNoServiceRequestsYet({ router }: Pick<RequestListProps, 'router'>) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
      <span translate="no" className="notranslate material-symbols-outlined text-6xl text-slate-300 mb-4">description</span>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{tr('No Service Requests Yet')}</h3>
      <p className="text-sm text-slate-500 mb-6">{tr('Create your first service request to get started')}</p>
      <button
        onClick={() => router.push('/post-job')}
        className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center gap-2 mx-auto"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">add</span>
        {tr('Post New Service Request')}
      </button>
    </div>
  );
}

type RequestCardsProps = Pick<RequestListProps, 'serviceRequests' | 'setSelectedRequest' | 'setIsModalOpen' | 'messageProvider' | 'handlePrimaryAction' | 'isUpdatingStatus'>;

function RequestCards({ serviceRequests, setSelectedRequest, setIsModalOpen, messageProvider, handlePrimaryAction, isUpdatingStatus }: RequestCardsProps) {
  return (
    <div className="space-y-4">
      {serviceRequests.map((req: ServiceRequest) => {
        const isOpen = req.reqStatus === 'OPEN';
        const isDraft = req.reqStatus === 'DRAFT';
        const isActive = req.reqStatus === 'ACTIVE';

        return (
          <RequestCard
            key={req._id}
            req={req}
            isOpen={isOpen}
            isDraft={isDraft}
            isActive={isActive}
            setSelectedRequest={setSelectedRequest}
            setIsModalOpen={setIsModalOpen}
            messageProvider={messageProvider}
            handlePrimaryAction={handlePrimaryAction}
            isUpdatingStatus={isUpdatingStatus}
          />
        );
      })}
    </div>
  );
}

export function RequestList({ metaCounter, loading, error, serviceRequests, router, setSelectedRequest, setIsModalOpen, messageProvider, handlePrimaryAction, isUpdatingStatus }: RequestListProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-[#F9FAFB] p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Summary row */}
        <RequestSummaryCards metaCounter={metaCounter} />

        {/* Request cards */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-lg p-6 animate-pulse">
                <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2 mb-6"></div>
                <div className="grid grid-cols-3 gap-6">
                  <div className="h-16 bg-slate-100 rounded"></div>
                  <div className="h-16 bg-slate-100 rounded"></div>
                  <div className="h-16 bg-slate-100 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600 font-bold">{tr('Error loading service requests')}</p>
            <p className="text-sm text-red-500 mt-2">{friendlyError(error, msg('your service requests'))}</p>
          </div>
        ) : serviceRequests.length === 0 ? (
          <RequestListNoServiceRequestsYet router={router} />
        ) : (
          <RequestCards serviceRequests={serviceRequests} setSelectedRequest={setSelectedRequest} setIsModalOpen={setIsModalOpen} messageProvider={messageProvider} handlePrimaryAction={handlePrimaryAction} isUpdatingStatus={isUpdatingStatus} />
        )}

        {/* Pagination - Show only if there are requests */}
        {serviceRequests.length > 0 && (
          <div className="flex flex-col items-center gap-3 py-8">
            <p className="text-sm text-slate-400 font-medium">{plural(metaCounter.total, msg('Displaying {count} of {n} Service Request'), msg('Displaying {count} of {n} Service Requests'), { count: serviceRequests.length })}</p>
          </div>
        )}

        {/* Management Footer */}
        <ManagementLinks router={router} />
        <div className="pb-8">
          <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
        </div>
      </div>
    </main>
  );
}
