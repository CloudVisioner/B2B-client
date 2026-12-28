import { tr, currency } from '../../../i18n';
import { codeLabel } from '../../../i18n/labels';
import { DemoBadge } from '../Badges';

type OrdersTableProps =
  Record<'ordersError' | 'orders' | 'setSelectedOrder' | 'setNewStatus' | 'setAdminNotes', any>
  & { ordersLoading: boolean; formatDate: (dateString: string) => string };

type OrderRowActionsProps = Pick<OrdersTableProps, 'formatDate' | 'setSelectedOrder' | 'setNewStatus' | 'setAdminNotes'>
  & { order: any };

function OrderRowActions({ order, formatDate, setSelectedOrder, setNewStatus, setAdminNotes }: OrderRowActionsProps) {
  return (
    <tr key={order._id} className="hover:bg-slate-50">
      <td className="px-6 py-4"><span className="text-sm font-mono text-slate-600">{order._id.slice(-8)}</span></td>
      <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{order.orderBuyerOrgData?.organizationName || 'N/A'}</span></td>
      <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{order.orderProviderOrgData?.organizationName || 'N/A'}</span></td>
      <td className="px-6 py-4"><span className="text-sm font-bold text-slate-900">{currency()}{(order.orderAmount || 0).toLocaleString()}</span></td>
      <td className="px-6 py-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  order.orderStatus === 'ACTIVE' ? 'bg-blue-100 text-blue-700' :
                  order.orderStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                  order.orderStatus === 'DISPUTE' ? 'bg-red-100 text-red-700' :
                  'bg-slate-100 text-slate-700'
                }`}>{codeLabel('order', order.orderStatus)}</span>
        <span className="ml-2"><DemoBadge show={order.isDemo} /></span>
      </td>
      <td className="px-6 py-4"><span className="text-sm text-slate-500">{formatDate(order.createdAt)}</span></td>
      <td className="px-6 py-4">
        <button onClick={() => { setSelectedOrder(order); setNewStatus(order.orderStatus); setAdminNotes(order.adminNotes || ''); }} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg" title={tr('Edit Order')}>
          <span translate="no" className="notranslate material-symbols-outlined text-lg">edit</span>
        </button>
      </td>
    </tr>
  );
}

export function OrdersTable({ ordersLoading, ordersError, orders, formatDate, setSelectedOrder, setNewStatus, setAdminNotes }: OrdersTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('ID')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Buyer')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Provider')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Amount')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Status')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Created')}</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{tr('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ordersLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('Loading orders...')}
                </td>
              </tr>
            ) : ordersError ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-red-500">{tr('Error loading orders: {message}', { message: ordersError.message })}</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {tr('No orders found')}
                </td>
              </tr>
            ) : (
              orders.map((order: any) => (
              <OrderRowActions key={order._id} order={order} formatDate={formatDate} setSelectedOrder={setSelectedOrder} setNewStatus={setNewStatus} setAdminNotes={setAdminNotes} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
