/** All notifications, with filters, mark as read and delete. */
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { ProviderSidebar } from '../libs/components/dashboard/ProviderSidebar';
import { Header } from '../libs/components/dashboard/Header';
import { ProviderHeader } from '../libs/components/dashboard/ProviderHeader';
import { tr, msg } from '../libs/i18n';
import { NotificationList } from '../libs/components/notifications/NotificationList';

import { FILTER_TABS, FilterTab } from '../libs/components/notifications/types';
import { notificationActions } from '../libs/components/notifications/notificationActions';
import { useNotificationFeed } from '../libs/components/notifications/useNotificationFeed';

type NotificationsListProps = Pick<ReturnType<typeof useNotificationFeed>, 'loading'>
  & Pick<ReturnType<typeof notificationActions>, 'handleNotificationClick' | 'formatTime' | 'handleDeleteNotification'>
  & { activeFilter: string; filteredNotifications: any };

function NotificationsList({ loading, filteredNotifications, activeFilter, handleNotificationClick, formatTime, handleDeleteNotification }: NotificationsListProps) {
  return (
    loading ? (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/30 dark:to-indigo-800/30 mx-auto mb-4 flex items-center justify-center">
          <span translate="no" className="notranslate material-symbols-outlined text-indigo-600 dark:text-indigo-400 text-2xl animate-spin">sync</span>
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{tr('Loading notifications...')}</p>
      </div>
    ) : filteredNotifications.length === 0 ? (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center">
        <div className="w-24 h-24 mx-auto mb-5 opacity-10">
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-slate-400">
            <path
              d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          {activeFilter === 'All' ? tr('No notifications yet') : activeFilter === 'Unread' ? tr('No unread notifications') : tr('No archived notifications')}
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1.5">
          {activeFilter === 'All' ? tr('You\'ll see notifications here when you receive them') : activeFilter === 'Unread' ? tr('All caught up!') : tr('No notifications have been archived yet')}
        </p>
      </div>
    ) : (
      <NotificationList
        filteredNotifications={filteredNotifications}
        handleNotificationClick={handleNotificationClick}
        formatTime={formatTime}
        handleDeleteNotification={handleDeleteNotification}
      />
    )
  );
}

type NotificationsHeaderProps = Pick<ReturnType<typeof useNotificationFeed>, 'unreadCount'>
  & Pick<ReturnType<typeof notificationActions>, 'markAllAsRead' | 'handleDeleteAll'>
  & { isMarkingAll: boolean; isDeletingAll: boolean; filteredNotifications: any };

function NotificationsHeader({ unreadCount, markAllAsRead, isMarkingAll, filteredNotifications, handleDeleteAll, isDeletingAll }: NotificationsHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{tr('Notifications')}</h1>
        {unreadCount > 0 && (
          <p className="text-sm text-slate-500 mt-1">{tr('{unreadCount} unread', { unreadCount: unreadCount })}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
      {unreadCount > 0 && (
        <button
          onClick={markAllAsRead}
          disabled={isMarkingAll}
          className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isMarkingAll ? tr('Marking...') : tr('Mark all as read')}
        </button>
      )}
        {filteredNotifications.length > 0 && (
          <button
            onClick={handleDeleteAll}
            disabled={isDeletingAll}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isDeletingAll ? (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-base animate-spin">sync</span>
                {tr('Deleting...')}
              </>
            ) : (
              <>
                <span translate="no" className="notranslate material-symbols-outlined text-base">delete</span>
                {tr('Delete all')}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

type NotificationsBodyProps = Pick<ReturnType<typeof useNotificationFeed>, 'unreadCount' | 'loading'>
  & Pick<ReturnType<typeof notificationActions>, 'markAllAsRead' | 'handleDeleteAll' | 'handleNotificationClick' | 'formatTime' | 'handleDeleteNotification'>
  & { isProvider: boolean; isMarkingAll: boolean; isDeletingAll: boolean; setActiveFilter: React.Dispatch<React.SetStateAction<string>>; activeFilter: string; filteredNotifications: any };

function NotificationsBody({ isProvider, unreadCount, markAllAsRead, isMarkingAll, filteredNotifications, handleDeleteAll, isDeletingAll, setActiveFilter, activeFilter, loading, handleNotificationClick, formatTime, handleDeleteNotification }: NotificationsBodyProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      {isProvider ? <ProviderHeader title={tr('Notifications')} /> : <Header title={tr('Notifications')} />}
      
      <main className="flex-1 overflow-y-auto bg-slate-50">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <NotificationsHeader unreadCount={unreadCount} markAllAsRead={markAllAsRead} isMarkingAll={isMarkingAll} filteredNotifications={filteredNotifications} handleDeleteAll={handleDeleteAll} isDeletingAll={isDeletingAll} />

          {/* Modern Filter Tabs */}
          <div className="flex items-center gap-2 mb-6">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeFilter === tab
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/30 scale-105'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {tr(tab)}
              </button>
            ))}
          </div>

          {/* Ultra-Modern Notifications List */}
          <NotificationsList loading={loading} filteredNotifications={filteredNotifications} activeFilter={activeFilter} handleNotificationClick={handleNotificationClick} formatTime={formatTime} handleDeleteNotification={handleDeleteNotification} />
        </div>
      </main>
    </div>
  );
}

type UseNotificationFilterArgs = { setMounted: React.Dispatch<React.SetStateAction<boolean>>; activeFilter: string; router: any };

function useNotificationFilter({ setMounted, router, activeFilter }: UseNotificationFilterArgs) {
  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login');
  }, [router]);

  // Fetch notifications
  const getSearchFilter = () => {
    if (activeFilter === 'Unread') {
      return { read: false, type: null };
    }
    if (activeFilter === 'Archived') {
      // Archived notifications are those marked as read (for now, backend may have archived field later)
      return { read: true, type: null };
    }
    // All notifications
    return { read: null, type: null };
  };

  return { getSearchFilter };
}

export default function NotificationsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>(msg('All'));
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const isProvider = String(currentUser?.userRole || getTokenRole()).toUpperCase() === 'PROVIDER';

  const { getSearchFilter } = useNotificationFilter({ setMounted, router, activeFilter });

  const { allNotifications, markAllAsReadMutation, refetch, markAsRead, unreadCount, loading } = useNotificationFeed({ currentUser, getSearchFilter });

  // Filter notifications based on active filter
  // Note: We fetch with backend filter, but also do client-side filtering for consistency
  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'All') {
      // Show all notifications regardless of read status
      return allNotifications;
    } else if (activeFilter === 'Unread') {
      // Show only unread notifications
      return allNotifications.filter(n => !n.read);
    } else if (activeFilter === 'Archived') {
      // Show only read notifications (archived = read)
      return allNotifications.filter(n => n.read);
    }
    return allNotifications;
  }, [allNotifications, activeFilter]);

  const { markAllAsRead, handleDeleteAll, handleNotificationClick, formatTime, handleDeleteNotification } = notificationActions({ setIsMarkingAll, markAllAsReadMutation, refetch, markAsRead, router, isProvider, getSearchFilter, filteredNotifications, setIsDeletingAll });

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }
  if (!isLoggedIn()) return null;

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden antialiased">
      {isProvider ? <ProviderSidebar /> : <Sidebar />}
      
      <NotificationsBody isProvider={isProvider} unreadCount={unreadCount} markAllAsRead={markAllAsRead} isMarkingAll={isMarkingAll} filteredNotifications={filteredNotifications} handleDeleteAll={handleDeleteAll} isDeletingAll={isDeletingAll} setActiveFilter={setActiveFilter} activeFilter={activeFilter} loading={loading} handleNotificationClick={handleNotificationClick} formatTime={formatTime} handleDeleteNotification={handleDeleteNotification} />
    </div>
  );
}
