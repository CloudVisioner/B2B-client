import { tr, currency } from '../../../i18n';
import { ORDER_STATUSES, isFinished } from './orderStatus';
import { codeLabel } from '../../../i18n/labels';

type OrderDetailModalProps =
  Record<'setSelectedOrder' | 'setNewStatus' | 'setAdminNotes' | 'selectedOrder', any>
  & {
    newStatus: string; adminNotes: string; handleAddNotes: () => Promise<void>;
    handleChangeStatus: () => Promise<void>;
  };

function OrderStatusChanger({ newStatus, selectedOrder, setNewStatus }: Pick<OrderDetailModalProps, 'newStatus' | 'selectedOrder' | 'setNewStatus'>) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Change Status')}</label>
      <select
        value={newStatus}
        disabled={isFinished(selectedOrder.orderStatus)}
        onChange={(e) => setNewStatus(e.target.value)}
        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
      >
        {!ORDER_STATUSES.includes(selectedOrder.orderStatus) && <option value={selectedOrder.orderStatus}>{codeLabel('order', selectedOrder.orderStatus)}</option>}
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{codeLabel('order', s)}</option>)}
      </select>
      {isFinished(selectedOrder.orderStatus) && <p className="mt-2 text-sm text-slate-500">{tr('A completed or cancelled order cannot be changed.')}</p>}
    </div>
  );
}

export function OrderDetailModal({ setSelectedOrder, setNewStatus, setAdminNotes, selectedOrder, newStatus, adminNotes, handleAddNotes, handleChangeStatus }: OrderDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">{tr('Order Details')}</h3>
          <button onClick={() => { setSelectedOrder(null); setNewStatus(''); setAdminNotes(''); }} className="p-2 hover:bg-slate-100 rounded-lg">
            <span translate="no" className="notranslate material-symbols-outlined text-slate-600">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Order ID')}</label>
              <p className="text-sm text-slate-900 font-mono">{selectedOrder._id.slice(-8)}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Amount')}</label>
              <p className="text-sm text-slate-900 font-bold">{currency()}{(selectedOrder.orderAmount || 0).toLocaleString()}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Buyer')}</label>
              <p className="text-sm text-slate-900">{selectedOrder.orderBuyerOrgData?.organizationName || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">{tr('Provider')}</label>
              <p className="text-sm text-slate-900">{selectedOrder.orderProviderOrgData?.organizationName || 'N/A'}</p>
            </div>
          </div>
          <OrderStatusChanger newStatus={newStatus} selectedOrder={selectedOrder} setNewStatus={setNewStatus} />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">{tr('Admin Notes')}</label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={tr('Add internal admin notes...')}
            />
          </div>
        </div>
        <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
          <button onClick={() => { setSelectedOrder(null); setNewStatus(''); setAdminNotes(''); }} className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold">{tr('Close')}</button>
          <button onClick={handleAddNotes} className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-semibold">{tr('Add Notes')}</button>
          <button onClick={handleChangeStatus} disabled={isFinished(selectedOrder.orderStatus) || newStatus === selectedOrder.orderStatus} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold disabled:opacity-50">{tr('Update Status')}</button>
        </div>
      </div>
    </div>
  );
}
