import { tr } from '../../i18n';

type NotificationListProps =
  Record<'filteredNotifications' | 'handleNotificationClick', any>
  & {
    formatTime: (dateString: string) => string; handleDeleteNotification: (notificationId: string) => Promise<void>;
  };

function NotificationDeleteButton({ handleDeleteNotification, notification }: Pick<NotificationListProps, 'handleDeleteNotification'> & { notification: any }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (confirm(tr('Are you sure you want to delete this notification?'))) {
          handleDeleteNotification(notification._id);
        }
      }}
      className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300"
      title={tr('Delete notification')}
    >
      <span translate="no" className="notranslate material-symbols-outlined text-lg">delete</span>
    </button>
  );
}

function NotificationStatusIcon({ notification }: { notification: any }) {
  return (
    <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 ${
                notification.type === 'QUOTE_ACCEPTED'
                  ? 'bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/40 dark:to-emerald-800/40'
                    : notification.type === 'QUOTE_REJECTED'
                    ? 'bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/40 dark:to-red-800/40'
                    : notification.type === 'QUOTE_SENT'
                    ? 'bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/40 dark:to-amber-800/40'
                    : 'bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900/40 dark:to-slate-800/40'
              }`}>
      <span translate="no" className={`notranslate material-symbols-outlined text-lg ${
                  notification.type === 'QUOTE_ACCEPTED'
                    ? 'text-emerald-600 dark:text-emerald-400'
                      : notification.type === 'QUOTE_REJECTED'
                      ? 'text-red-600 dark:text-red-400'
                      : notification.type === 'QUOTE_SENT'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-600 dark:text-slate-400'
                }`}>
          {notification.type === 'QUOTE_ACCEPTED' ? 'check_circle' : notification.type === 'QUOTE_REJECTED' ? 'cancel' : notification.type === 'QUOTE_SENT' ? 'request_quote' : 'notifications'}
      </span>
    </div>
  );
}

function NotificationListContent({ notification, formatTime }: Pick<NotificationListProps, 'formatTime'> & { notification: any }) {
  return (
    <div className="flex-1 min-w-0">
      <p className={`text-sm leading-relaxed mb-2 ${
                  notification.read
                    ? 'text-slate-600 dark:text-slate-400'
                    : 'text-slate-900 dark:text-white font-semibold'
                }`}>
        {notification.message}
      </p>
      <div className="flex items-center gap-2">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {formatTime(notification.createdAt)}
        </p>
        {notification.senderUserData?.userNick && (
          <>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {notification.senderUserData.userNick}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function NotificationList({ filteredNotifications, handleNotificationClick, formatTime, handleDeleteNotification }: NotificationListProps) {
  return (
    <div className="space-y-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      {filteredNotifications.map((notification) => (
        <div
          key={notification._id}
          className={`group relative ${
                      !notification.read ? 'bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900' : ''
                    }`}
        >
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleNotificationClick(notification)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target === e.currentTarget) handleNotificationClick(notification);
            }}
            className="cursor-pointer w-full px-6 py-5 text-left hover:bg-gradient-to-r hover:from-slate-50 hover:to-white dark:hover:from-slate-800/50 dark:hover:to-slate-900/50 transition-all relative"
        >
          {/* Modern Active Indicator */}
          {!notification.read && (
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-indigo-600 rounded-r-full"></div>
          )}

          <div className="flex items-start gap-4">
            {/* Modern Status Icon */}
            <NotificationStatusIcon notification={notification} />

            {/* Content */}
            <NotificationListContent notification={notification} formatTime={formatTime} />

              {/* Delete Button - Visible on Hover */}
              <NotificationDeleteButton handleDeleteNotification={handleDeleteNotification} notification={notification} />

            {/* Modern Indicators */}
            <div className="flex-shrink-0 flex items-center gap-2">
              {!notification.read && (
                <div className="w-2.5 h-2.5 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full shadow-sm"></div>
              )}
              <span translate="no" className="notranslate material-symbols-outlined text-slate-300 dark:text-slate-600 text-xl opacity-0 group-hover:opacity-100 transition-opacity">
                arrow_forward
              </span>
            </div>
          </div>
        </div>
        </div>
      ))}
    </div>
  );
}
