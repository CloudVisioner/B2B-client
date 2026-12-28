/** Read, open and delete notifications. */
import { Notification } from './types';
import { useMutation } from '@apollo/client';
import { GET_NOTIFICATIONS, GET_UNREAD_NOTIFICATION_COUNT, DELETE_ALL_NOTIFICATIONS, DELETE_NOTIFICATION } from '../../../apollo/user/notification';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { tr, dateLocale, plural, msg } from '../../i18n';

type NotificationActionsProps =
  Record<'setIsMarkingAll' | 'markAllAsReadMutation' | 'refetch' | 'markAsRead' | 'router' | 'setIsDeletingAll', any>
  & {
    isProvider: boolean; getSearchFilter: () => { read: boolean; type: null; } | { read: null; type: null; };
    filteredNotifications: Notification[];
  };

function notificationClickHandlers({ markAsRead, router, isProvider, getSearchFilter }: Pick<NotificationActionsProps, 'markAsRead' | 'router' | 'isProvider' | 'getSearchFilter'>) {
  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if not already read
    if (!notification.read) {
      try {
        await markAsRead({ variables: { notificationId: notification._id } });
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    // Navigate based on notification type and related quote
    // If it's quote-related, navigate directly to the quote popup
    if (notification.type?.startsWith('ORDER_')) {
      router.push('/orders');
    } else if (notification.type === 'QUOTE_WITHDRAWN') {
      router.push('/service-requests');
    } else if (notification.relatedQuoteId) {
      // Navigate with quoteId - the pages will handle fetching and opening the quote view modal
      if (isProvider) {
        router.push(`/provider/jobs?quoteId=${notification.relatedQuoteId}`);
      } else {
        router.push(`/service-requests?quoteId=${notification.relatedQuoteId}`);
      }
    }
  };

  const [deleteNotificationMutation] = useMutation(DELETE_NOTIFICATION, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 100, search: getSearchFilter() } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await deleteNotificationMutation({ variables: { notificationId } });
    } catch (error: any) {
      console.error('Failed to delete notification:', error);
      alert(error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to delete notification. Please try again.'));
    }
  };

  return { handleNotificationClick, handleDeleteNotification };
}

/** Clicking a notification marks it read and opens the page it is about. */
export function notificationActions({ setIsMarkingAll, markAllAsReadMutation, refetch, markAsRead, router, isProvider, getSearchFilter, filteredNotifications, setIsDeletingAll }: NotificationActionsProps) {
  const markAllAsRead = async () => {
    setIsMarkingAll(true);
    try {
      await markAllAsReadMutation();
      if (refetch) await refetch();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    } finally {
      setIsMarkingAll(false);
    }
  };

  const { handleNotificationClick, handleDeleteNotification } = notificationClickHandlers({ markAsRead, router, isProvider, getSearchFilter });

  const [deleteAllNotificationsMutation] = useMutation(DELETE_ALL_NOTIFICATIONS, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 100, search: getSearchFilter() } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  const handleDeleteAll = async () => {
    if (!confirm(plural(filteredNotifications.length, msg('Are you sure you want to delete {n} notification? This action cannot be undone.'), msg('Are you sure you want to delete all {n} notifications? This action cannot be undone.')))) {
      return;
    }

    setIsDeletingAll(true);
    try {
      await deleteAllNotificationsMutation();
      if (refetch) await refetch();
    } catch (error: any) {
      console.error('Failed to delete all notifications:', error);
      alert(error?.graphQLErrors?.[0]?.message || error?.message || tr('Failed to delete notifications. Please try again.'));
    } finally {
      setIsDeletingAll(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return tr('{diffMins}m ago', { diffMins: diffMins });
    if (diffHours < 24) return tr('{diffHours}h ago', { diffHours: diffHours });
    if (diffDays < 7) return tr('{diffDays}d ago', { diffDays: diffDays });
    return date.toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric' });
  };

  return { markAllAsRead, handleDeleteAll, handleNotificationClick, formatTime, handleDeleteNotification };
}
