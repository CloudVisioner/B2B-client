import { tr } from '../../../i18n';
import { codeLabel } from '../../../i18n/labels';
import { DemoBadge, HiddenBadge } from '../Badges';

type RequestsTableProps =
  Record<'requestsError' | 'requests' | 'setSelectedRequest', any>
  & {
    requestsLoading: boolean; formatDate: (dateString: string) => string;
    handleCloseRequest: (requestId: string) => Promise<void>;
    handleHide: (id: string, hidden: boolean) => Promise<void>;
  };

type RequestRowActionsProps = Pick<RequestsTableProps, 'formatDate' | 'setSelectedRequest' | 'handleCloseRequest' | 'handleHide'>
  & { req: any };

function RequestRowActions({ req, formatDate, setSelectedRequest, handleCloseRequest, handleHide }: RequestRowActionsProps) {
  return (
    <tr key={req._id} className="hover:bg-slate-50">
      <td className="px-6 py-4"><span className="text-sm font-mono text-slate-600">{req._id.slice(-8)}</span></td>
      <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{req.reqTitle}</span></td>
      <td className="px-6 py-4"><span className="text-sm text-slate-600">{req.reqBuyerOrgData?.organizationName}</span></td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    req.reqStatus === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                    req.reqStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>{codeLabel('request', req.reqStatus)}</span>
          <HiddenBadge show={req.isHidden} />
          <DemoBadge show={req.isDemo} />
        </div>
      </td>
      <td className="px-6 py-4"><span className="text-sm text-slate-600">{req.reqTotalQuotes || 0}</span></td>
      <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(req.createdAt)}</span></td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <button onClick={() => setSelectedRequest(req)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg">
            <span translate="no" className="notranslate material-symbols-outlined text-lg">visibility</span>
          </button>
          {req.reqStatus !== 'CLOSED' && (
            <button onClick={() => handleCloseRequest(req._id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg" title={tr('Close Request')}>
              <span translate="no" className="notranslate material-symbols-outlined text-lg">lock</span>
            </button>
          )}
          <button onClick={() => handleHide(req._id, !req.isHidden)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title={req.isHidden ? tr('Unhide') : tr('Hide')}>
            <span translate="no" className="notranslate material-symbols-outlined text-lg">{req.isHidden ? 'visibility_off' : 'hide_source'}</span>
          </button>
        </div>
      </td>
    </tr>
  );
}

export function RequestsTable({ requestsLoading, requestsError, requests, formatDate, setSelectedRequest, handleCloseRequest, handleHide }: RequestsTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('ID')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Title')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Buyer Org')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Quotes')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requestsLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('Loading service requests...')}
                </td>
              </tr>
            ) : requestsError ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-red-500">{tr('Error loading service requests: {message}', { message: requestsError.message })}</td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('No service requests found')}
                </td>
              </tr>
            ) : (
              requests.map((req: any) => (
              <RequestRowActions key={req._id} req={req} formatDate={formatDate} setSelectedRequest={setSelectedRequest} handleCloseRequest={handleCloseRequest} handleHide={handleHide} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
