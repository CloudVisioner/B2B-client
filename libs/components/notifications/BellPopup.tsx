import { tr } from '../../i18n';
import { BellPopupList } from './BellPopupList';

type BellPopupProps =
  Record<
    'dropdownRef' | 'unreadCount' | 'recentNotifications' | 'error' | 'refetch' | 'handleNotificationClick'
    | 'handleDeleteNotification' | 'setIsOpen' | 'router',
    any>
  & { hasUnread: boolean; markAllAsRead: () => Promise<void>; loading: boolean };

function BellPopupHeader({ hasUnread, recentNotifications, markAllAsRead }: Pick<BellPopupProps, 'hasUnread' | 'recentNotifications' | 'markAllAsRead'>) {
  return (
    hasUnread && recentNotifications.length > 0 && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          markAllAsRead();
        }}
        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1.5"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-sm">done_all</span>
        {tr('Mark all as read')}
      </button>
    )
  );
}

export function BellPopup({ dropdownRef, unreadCount, hasUnread, recentNotifications, markAllAsRead, loading, error, refetch, handleNotificationClick, handleDeleteNotification, setIsOpen, router }: BellPopupProps) {
  return (
    <div
        ref={dropdownRef}
        className="fixed right-4 top-20 w-[420px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/50 dark:border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden z-[99999] animate-in slide-in-from-top-3 fade-in duration-300"
        style={{
          boxShadow: '0 25px 80px -12px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          fontFamily: "'Inter', sans-serif",
        }}
      >
      {/* Modern Header */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between bg-gradient-to-r from-slate-50/50 to-white dark:from-slate-800/50 dark:to-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-white text-sm">notifications</span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{tr('Notifications')}</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <BellPopupHeader hasUnread={hasUnread} recentNotifications={recentNotifications} markAllAsRead={markAllAsRead} />
      </div>

      {/* Modern Notifications List with Custom Scrollbar */}
      <BellPopupList
        loading={loading}
        error={error}
        refetch={refetch}
        recentNotifications={recentNotifications}
        handleNotificationClick={handleNotificationClick}
        handleDeleteNotification={handleDeleteNotification}
      />

      {/* Modern Footer */}
      {recentNotifications.length > 0 && (
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800/50 bg-gradient-to-r from-slate-50/50 to-white dark:from-slate-800/50 dark:to-slate-900/50">
          <button
            onClick={() => {
              setIsOpen(false);
              router.push('/notifications');
            }}
            className="w-full text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-all flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 group"
          >
            {tr('View all notifications')}
            <span translate="no" className="notranslate material-symbols-outlined text-sm transition-transform group-hover:translate-x-0.5">arrow_forward</span>
          </button>
        </div>
      )}
    </div>
  );
}
