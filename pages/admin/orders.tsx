/** Admin list of all orders, with status changes and notes. */
import { oneOf } from '../../libs/graphql/oneOf';
import { OrderStatus } from '../../libs/graphql/schema.generated';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_ALL_ORDERS } from '../../apollo/admin/query';
import { CHANGE_ORDER_STATUS, ADD_ORDER_ADMIN_NOTES } from '../../apollo/admin/mutation';
import { filterDateToIso } from '@/libs/utils/filterDate';
import { tr, plural, msg } from '../../libs/i18n';

import { OrderDetailModal } from '../../libs/components/admin/orders/OrderDetailModal';
import { OrdersTable } from '../../libs/components/admin/orders/OrdersTable';
import { OrderFilters } from '../../libs/components/admin/orders/OrderFilters';
import { formatAdminDate as formatDate } from '@/libs/utils/formatAdminDate';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';

type AdminOrdersPaginationProps = { limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>>; totalOrders: any };

function AdminOrdersPagination({ totalOrders, limit, page, setPage }: AdminOrdersPaginationProps) {
  return (
    totalOrders > limit && (
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-600">{plural(totalOrders, msg('Showing {value} to {Math} of {n} order'), msg('Showing {value} to {Math} of {n} orders'), { value: ((page - 1) * limit) + 1, Math: Math.min(page * limit, totalOrders) })}</p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            {tr('Previous')}
          </button>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page * limit >= totalOrders}
            className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
          >
            {tr('Next')}
          </button>
        </div>
      </div>
    )
  );
}

type AdminOrdersBodyProps = Record<'statusFilter' | 'setStatusFilter' | 'ordersError' | 'orders' | 'setSelectedOrder' | 'selectedOrder' | 'handleAddNotes' | 'handleChangeStatus' | 'totalOrders', any>
  & { searchTerm: string; setSearchTerm: React.Dispatch<React.SetStateAction<string>>; dateRangeFilter: string; setDateRangeFilter: React.Dispatch<React.SetStateAction<string>>; startDate: string; setStartDate: React.Dispatch<React.SetStateAction<string>>; endDate: string; setEndDate: React.Dispatch<React.SetStateAction<string>>; amountMin: string; setAmountMin: React.Dispatch<React.SetStateAction<string>>; amountMax: string; setAmountMax: React.Dispatch<React.SetStateAction<string>>; ordersLoading: boolean; setNewStatus: React.Dispatch<React.SetStateAction<string>>; setAdminNotes: React.Dispatch<React.SetStateAction<string>>; newStatus: string; adminNotes: string; limit: number; page: number; setPage: React.Dispatch<React.SetStateAction<number>> };

function AdminOrdersBody({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, startDate, setStartDate, endDate, setEndDate, amountMin, setAmountMin, amountMax, setAmountMax, ordersLoading, ordersError, orders, setSelectedOrder, setNewStatus, setAdminNotes, selectedOrder, newStatus, adminNotes, handleAddNotes, handleChangeStatus, totalOrders, limit, page, setPage }: AdminOrdersBodyProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-dashboard-canvas">
      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
        <OrderFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          dateRangeFilter={dateRangeFilter}
          setDateRangeFilter={setDateRangeFilter}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          amountMin={amountMin}
          setAmountMin={setAmountMin}
          amountMax={amountMax}
          setAmountMax={setAmountMax}
        />

        <OrdersTable
          ordersLoading={ordersLoading}
          ordersError={ordersError}
          orders={orders}
          formatDate={formatDate}
          setSelectedOrder={setSelectedOrder}
          setNewStatus={setNewStatus}
          setAdminNotes={setAdminNotes}
        />

        {/* Order Detail Modal */}
        {selectedOrder && (
          <OrderDetailModal
            setSelectedOrder={setSelectedOrder}
            setNewStatus={setNewStatus}
            setAdminNotes={setAdminNotes}
            selectedOrder={selectedOrder}
            newStatus={newStatus}
            adminNotes={adminNotes}
            handleAddNotes={handleAddNotes}
            handleChangeStatus={handleChangeStatus}
          />
        )}

        {/* Pagination */}
        <AdminOrdersPagination totalOrders={totalOrders} limit={limit} page={page} setPage={setPage} />
      </div>
    </main>
  );
}

type UseOrderActionsArgs = Record<'router' | 'currentUser' | 'ordersData' | 'selectedOrder' | 'refetchOrders' | 'setSelectedOrder', any>
  & { setMounted: React.Dispatch<React.SetStateAction<boolean>>; newStatus: string; adminNotes: string; setNewStatus: React.Dispatch<React.SetStateAction<string>>; setAdminNotes: React.Dispatch<React.SetStateAction<string>> };

function useOrderActions({ router, currentUser, setMounted, ordersData, selectedOrder, newStatus, adminNotes, refetchOrders, setSelectedOrder, setNewStatus, setAdminNotes }: UseOrderActionsArgs) {
  const [changeOrderStatus] = useMutation(CHANGE_ORDER_STATUS);
  const [addOrderNotes] = useMutation(ADD_ORDER_ADMIN_NOTES);

  useAdminPageGuard(router, currentUser, setMounted);

  const orders = ordersData?.getAllOrders?.list || [];
  const totalOrders = ordersData?.getAllOrders?.metaCounter?.[0]?.total || 0;

  const handleChangeStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    try {
      await changeOrderStatus({ variables: { input: { orderId: selectedOrder._id, orderStatus: oneOf(OrderStatus, newStatus, selectedOrder.orderStatus), adminNotes: adminNotes || undefined } } });
      await refetchOrders();
      alert(tr('Order status updated successfully'));
      setSelectedOrder(null);
      setNewStatus('');
      setAdminNotes('');
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to update order status') }));
    }
  };

  const handleAddNotes = async () => {
    if (!selectedOrder || !adminNotes.trim()) {
      alert(tr('Please enter admin notes'));
      return;
    }
    try {
      await addOrderNotes({ variables: { input: { orderId: selectedOrder._id, adminNotes } } });
      await refetchOrders();
      alert(tr('Admin notes added successfully'));
      setAdminNotes('');
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message || tr('Failed to add admin notes') }));
    }
  };

  return { orders, handleAddNotes, handleChangeStatus, totalOrders };
}

export default function AdminOrdersPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [amountMin, setAmountMin] = useState<string>('');
  const [amountMax, setAmountMax] = useState<string>('');
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<string>('');
  const [adminNotes, setAdminNotes] = useState<string>('');

  const { data: ordersData, loading: ordersLoading, error: ordersError, refetch: refetchOrders } = useQuery(GET_ALL_ORDERS, {
    skip: !mounted || !isLoggedIn(),
    variables: {
      input: {
        page,
        limit,
        search: {
          ...(statusFilter !== 'all' && { orderStatus: statusFilter }),
          ...(searchTerm && { text: searchTerm }),
          ...(amountMin && { amountMin: parseFloat(amountMin) }),
          ...(amountMax && { amountMax: parseFloat(amountMax) }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(startDate) && { createdAtFrom: filterDateToIso(startDate) }),
          ...(dateRangeFilter === 'custom' && filterDateToIso(endDate, true) && { createdAtTo: filterDateToIso(endDate, true) }),
          ...(dateRangeFilter === 'today' && {
            createdAtFrom: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
            createdAtTo: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
          }),
          ...(dateRangeFilter === 'week' && {
            createdAtFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          }),
          ...(dateRangeFilter === 'month' && {
            createdAtFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          }),
        },
      },
    },
    fetchPolicy: 'network-only',
  });

  const { orders, handleAddNotes, handleChangeStatus, totalOrders } = useOrderActions({ router, currentUser, setMounted, ordersData, selectedOrder, newStatus, adminNotes, refetchOrders, setSelectedOrder, setNewStatus, setAdminNotes });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="hidden w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white md:block"></div>
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b"></div>
          <main className="flex-1 overflow-y-auto"></main>
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const role = getTokenRole();
  if (role && !isAdminPortalRole(role)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      {/* Sidebar - Navigation */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ── Header ── */}
        <AdminHeader title={tr('Orders Management')} subtitle={tr('Monitor and manage all orders')} />

        {/* ── Scrollable Body ── */}
        <AdminOrdersBody searchTerm={searchTerm} setSearchTerm={setSearchTerm} statusFilter={statusFilter} setStatusFilter={setStatusFilter} dateRangeFilter={dateRangeFilter} setDateRangeFilter={setDateRangeFilter} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} amountMin={amountMin} setAmountMin={setAmountMin} amountMax={amountMax} setAmountMax={setAmountMax} ordersLoading={ordersLoading} ordersError={ordersError} orders={orders} setSelectedOrder={setSelectedOrder} setNewStatus={setNewStatus} setAdminNotes={setAdminNotes} selectedOrder={selectedOrder} newStatus={newStatus} adminNotes={adminNotes} handleAddNotes={handleAddNotes} handleChangeStatus={handleChangeStatus} totalOrders={totalOrders} limit={limit} page={page} setPage={setPage} />
      </div>
    </div>
  );
}
