/** Loads notifications and the unread count. */
import { useQuery, useMutation } from '@apollo/client';
import { GET_NOTIFICATIONS, GET_UNREAD_NOTIFICATION_COUNT, MARK_NOTIFICATION_AS_READ, MARK_ALL_NOTIFICATIONS_AS_READ } from '../../../apollo/user/notification';
import { isLoggedIn } from '../../auth';
import { getHeaders } from '../../../apollo/utils';
import { useEffect, useMemo } from 'react';
import { Notification } from './types';
import { notificationText } from '../../i18n/notifications';

type UseNotificationFeedProps =
  {
    currentUser: any; getSearchFilter: () => { read: boolean; type: null; } | { read: null; type: null; };
  };

function useAllNotifications({ getSearchFilter, data }: Pick<UseNotificationFeedProps, 'getSearchFilter'> & { data: any }) {
  const [markAllAsReadMutation] = useMutation(MARK_ALL_NOTIFICATIONS_AS_READ, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 100, search: getSearchFilter() } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  // Extract notifications from response - handle both possible response structures
  // Also filter out any notifications with null type to prevent GraphQL errors
  const allNotifications: Notification[] = useMemo(() => {
    if (!data) return [];
    let rawNotifications: any[] = [];

    // Try getMyNotifications.list first (standard structure)
    if (data?.getMyNotifications?.list) {
      rawNotifications = data.getMyNotifications.list;
    } else if (Array.isArray(data)) {
      rawNotifications = data;
    }

    // Filter and map notifications, handling null types gracefully
    return rawNotifications
      .filter((n: any) => n && n._id) // Ensure notification has required fields
      .map((n: any) => ({
        ...n,
        // Ensure type is never null - default to 'QUOTE_SENT' if null
        type: n.type || 'QUOTE_SENT',
        // Ensure other required fields have defaults
        message: notificationText(n),
        read: n.read ?? false,
        createdAt: n.createdAt || new Date().toISOString(),
      }));
  }, [data]);

  return { allNotifications, markAllAsReadMutation };
}

export function useNotificationFeed({ currentUser, getSearchFilter }: UseNotificationFeedProps) {
  const { data, loading, error, refetch } = useQuery(GET_NOTIFICATIONS, {
    skip: !isLoggedIn() || !currentUser?._id,
    variables: {
      input: {
        page: 1,
        limit: 100,
        search: getSearchFilter(),
      },
    },
    fetchPolicy: 'network-only', // Always fetch from network to ensure fresh data
    pollInterval: 30000, // Poll every 30 seconds to get new notifications
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all', // Allow partial data even if some fields fail
    notifyOnNetworkStatusChange: true,
  });

  // Handle errors using useEffect instead of onError callback (Apollo best practice)
  useEffect(() => {
    if (error) {
      console.warn('Notification query error (handled gracefully):', error);
      // Don't throw - let errorPolicy: 'all' handle it
    }
  }, [error]);

  // Fetch unread count
  const { data: countData } = useQuery(GET_UNREAD_NOTIFICATION_COUNT, {
    skip: !isLoggedIn() || !currentUser?._id,
    variables: {
      input: {
        page: 1,
        limit: 1,
        search: {
          read: false,
          type: null,
        },
      },
    },
    fetchPolicy: 'cache-and-network',
    pollInterval: 30000,
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const [markAsRead] = useMutation(MARK_NOTIFICATION_AS_READ, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 100, search: getSearchFilter() } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  const { allNotifications, markAllAsReadMutation } = useAllNotifications({ getSearchFilter, data });

  const unreadCount = countData?.getUnreadNotificationCount ?? allNotifications.filter(n => !n.read).length;

  return { allNotifications, markAllAsReadMutation, refetch, markAsRead, unreadCount, loading };
}
