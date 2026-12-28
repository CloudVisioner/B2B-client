import { tr, dateLocale } from '../../i18n';

interface BellPopupListProps {
  loading: boolean;
  error: any;
  refetch: any;
  recentNotifications: any;
  handleNotificationClick: any;
  handleDeleteNotification: any;
}

export function BellPopupList({ loading, error, refetch, recentNotifications, handleNotificationClick, handleDeleteNotification }: BellPopupListProps) {
  return (
    <div className="max-h-[480px] overflow-y-auto custom-scrollbar">
      {loading ? (
        <div className="px-5 py-8 text-center">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto mb-3 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-slate-400 text-lg animate-spin">sync</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{tr('Loading...')}</p>
        </div>
      ) : error ? (
        <div className="px-5 py-8 text-center">
          <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/20 mx-auto mb-3 flex items-center justify-center">
            <span translate="no" className="notranslate material-symbols-outlined text-red-500 text-lg">error</span>
          </div>
          <p className="text-xs text-red-500 dark:text-red-400 font-medium">{tr('Failed to load notifications')}</p>
          <button
            onClick={() => refetch()}
            className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            {tr('Retry')}
          </button>
        </div>
      ) : recentNotifications.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <div className="w-16 h-16 mx-auto mb-3 opacity-20">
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
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{tr('You\'re all caught up')}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{tr('No new notifications')}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
          {recentNotifications.map((notification) => (
            <div
              key={notification._id}
              className="group relative"
            >
              <button
              onClick={() => handleNotificationClick(notification)}
                className="w-full px-6 py-4 text-left hover:bg-gradient-to-r hover:from-slate-50/80 hover:to-white dark:hover:from-slate-800/50 dark:hover:to-slate-900/50 transition-all relative"
            >
              {/* Modern Active Indicator */}
              {!notification.read && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-indigo-600 rounded-r-full"></div>
              )}

              <div className="flex items-start gap-4">
                {/* Modern Status Icon */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 ${
                        notification.type === 'QUOTE_ACCEPTED'
                          ? 'bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/40 dark:to-emerald-800/40'
                            : notification.type === 'QUOTE_REJECTED'
                            ? 'bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/40 dark:to-red-800/40'
                            : notification.type === 'QUOTE_SENT'
                            ? 'bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/40 dark:to-amber-800/40'
                            : 'bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900/40 dark:to-slate-800/40'
                      }`}>
                  <span translate="no" className={`notranslate material-symbols-outlined text-base ${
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

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-relaxed mb-1 ${
                          notification.read
                            ? 'text-slate-600 dark:text-slate-400'
                            : 'text-slate-900 dark:text-white font-semibold'
                        }`}>
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {new Date(notification.createdAt).toLocaleTimeString(dateLocale(), {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {new Date(notification.createdAt).toLocaleDateString(dateLocale(), {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                  {/* Delete Button - Visible on Hover */}
                  <button
                    onClick={(e) => handleDeleteNotification(e, notification._id)}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300"
                    title={tr('Delete notification')}
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-base">delete</span>
                  </button>

                {/* Modern Unread Indicator */}
                {!notification.read && (
                  <div className="flex-shrink-0 w-2.5 h-2.5 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full mt-1.5 shadow-sm"></div>
                )}
              </div>
            </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
