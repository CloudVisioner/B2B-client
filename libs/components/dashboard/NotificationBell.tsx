import React, { useState, useEffect, useRef, useMemo } from 'react';
import { notificationText } from '../../i18n/notifications';
import { useRouter } from 'next/router';
import { useQuery, useMutation } from '@apollo/client';
import { GET_NOTIFICATIONS, GET_UNREAD_NOTIFICATION_COUNT, MARK_NOTIFICATION_AS_READ, MARK_ALL_NOTIFICATIONS_AS_READ, DELETE_NOTIFICATION } from '../../../apollo/user/notification';
import { getHeaders } from '../../../apollo/utils';
import { isLoggedIn, getJwtToken, decodeJWT } from '../../auth';
import { MessagesButton } from './MessagesButton';
import { tr } from '../../i18n';
import { BellPopup } from '../notifications/BellPopup';

interface Notification {
  _id: string;
  type: 'QUOTE_SENT' | 'QUOTE_ACCEPTED' | 'QUOTE_REJECTED' | 'QUOTE_WITHDRAWN' | 'QUOTE_EXPIRED' | `ORDER_${string}` | null;
  message: string;
  read: boolean;
  createdAt: string;
  relatedQuoteId?: string;
  senderUserData?: {
    _id: string;
    userNick?: string;
    userEmail?: string;
  };
}

type NotificationBellProps = { userId?: string; userRole?: string };

type NotificationPopupSlotProps = Record<'dropdownRef' | 'unreadCount' | 'recentNotifications' | 'markAllAsRead' | 'error' | 'refetch' | 'handleNotificationClick' | 'handleDeleteNotification' | 'router', any>
  & { isOpen: boolean; setIsOpen: React.Dispatch<React.SetStateAction<boolean>>; hasUnread: boolean; loading: boolean };

function NotificationPopupSlot({ isOpen, setIsOpen, dropdownRef, unreadCount, hasUnread, recentNotifications, markAllAsRead, loading, error, refetch, handleNotificationClick, handleDeleteNotification, router }: NotificationPopupSlotProps) {
  return (
    isOpen && (
      <>
        {/* Backdrop to prevent page interaction */}
        <div 
          className="fixed inset-0 z-[99998]"
          onClick={() => setIsOpen(false)}
        />
        <BellPopup
          dropdownRef={dropdownRef}
          unreadCount={unreadCount}
          hasUnread={hasUnread}
          recentNotifications={recentNotifications}
          markAllAsRead={markAllAsRead}
          loading={loading}
          error={error}
          refetch={refetch}
          handleNotificationClick={handleNotificationClick}
          handleDeleteNotification={handleDeleteNotification}
          setIsOpen={setIsOpen}
          router={router}
        />
      </>
    )
  );
}

type BellButtonProps = Record<'bellRef' | 'unreadCount', any>
  & { setIsOpen: React.Dispatch<React.SetStateAction<boolean>>; isOpen: boolean; hasUnread: boolean };

function BellButton({ bellRef, setIsOpen, isOpen, hasUnread, unreadCount }: BellButtonProps) {
  return (
    <button
      ref={bellRef}
      onClick={() => {
        // Show popup with "Ghost Notification" message
        setIsOpen(!isOpen);
      }}
      className="relative p-2.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-all duration-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-xl active:scale-95"
    >
      <span translate="no" 
        className={`notranslate material-symbols-outlined text-xl transition-all duration-300 ${
          isOpen ? 'rotate-12 scale-110' : 'hover:scale-110'
        }`}
      >
        notifications
      </span>
      
      {/* Modern Pulsing Indicator */}
      {hasUnread && (
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full border-2 border-white dark:border-slate-900 shadow-lg">
          <span className="absolute inset-0 bg-amber-500 rounded-full animate-ping opacity-75"></span>
          {unreadCount > 0 && unreadCount <= 99 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 border-2 border-white dark:border-slate-900">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </span>
      )}
    </button>
  );
}

function useBellNotifications({ data }: { data: any }) {
  const [markAllAsReadMutation] = useMutation(MARK_ALL_NOTIFICATIONS_AS_READ, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 50, search: { read: null, type: null } } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  const [deleteNotificationMutation] = useMutation(DELETE_NOTIFICATION, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 50, search: { read: null, type: null } } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  // Extract notifications from response - handle both possible response structures
  // Also filter out any notifications with null type to prevent GraphQL errors
  const notifications: Notification[] = useMemo(() => {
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

  // Use count from query if available, otherwise calculate from notifications list
  const calculatedUnreadCount = notifications.filter(n => !n.read).length;

  return { calculatedUnreadCount, deleteNotificationMutation, markAllAsReadMutation, notifications };
}

type UseBellActionsArgs = Record<'dropdownRef' | 'bellRef' | 'markAsRead' | 'router' | 'deleteNotificationMutation' | 'markAllAsReadMutation' | 'refetch', any>
  & { setIsOpen: React.Dispatch<React.SetStateAction<boolean>>; isOpen: boolean; userRole: string | undefined };

function useCloseOnOutsideClick({ dropdownRef, bellRef, setIsOpen, isOpen }: Pick<UseBellActionsArgs, 'dropdownRef' | 'bellRef' | 'setIsOpen' | 'isOpen'>) {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        bellRef.current &&
        !bellRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);
}

function useBellActions({ dropdownRef, bellRef, setIsOpen, isOpen, markAsRead, router, userRole, deleteNotificationMutation, markAllAsReadMutation, refetch }: UseBellActionsArgs) {
  useCloseOnOutsideClick({ dropdownRef, bellRef, setIsOpen, isOpen });

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if not already read
    if (!notification.read) {
      try {
        await markAsRead({ variables: { notificationId: notification._id } });
      } catch (error) {
        console.error(tr('Failed to mark notification as read:'), error);
      }
    }

    // Navigate based on notification type and related quote
    if (notification.type?.startsWith('ORDER_')) {
      router.push('/orders');
    } else if (notification.type === 'QUOTE_WITHDRAWN') {
      router.push('/service-requests');
    } else if (notification.relatedQuoteId) {
      // Navigate with quoteId - the pages will handle fetching and opening the quote view modal
      if (userRole === 'BUYER' || userRole === 'buyer') {
        router.push(`/service-requests?quoteId=${notification.relatedQuoteId}`);
      } else if (userRole === 'PROVIDER' || userRole === 'provider') {
        router.push(`/provider/jobs?quoteId=${notification.relatedQuoteId}`);
      } else {
        // Fallback for other roles
        router.push(`/service-requests?quoteId=${notification.relatedQuoteId}`);
      }
    }
    setIsOpen(false);
  };

  const handleDeleteNotification = async (e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation(); // Prevent triggering the notification click
    try {
      await deleteNotificationMutation({ variables: { notificationId } });
    } catch (error) {
      console.error(tr('Failed to delete notification:'), error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await markAllAsReadMutation();
      if (refetch) await refetch();
    } catch (error) {
      console.error(tr('Failed to mark all as read:'), error);
    }
  };

  return { markAllAsRead, handleNotificationClick, handleDeleteNotification };
}

function useUnreadCountQuery({ userId }: { userId: string | undefined }) {
  const getUserId = (): string | null => {
    if (userId && userId.trim() && userId.length === 24) return userId;
    const token = getJwtToken();
    if (token) {
      try {
        const claims = decodeJWT(token);
        const id = claims?._id || claims?.userId;
        if (id && id.trim() && id.length === 24) return id;
      } catch (e) {
        // Ignore
      }
    }
    return null;
  };

  const validUserId = getUserId();

  // Fetch unread count for badge
  const { data: countData } = useQuery(GET_UNREAD_NOTIFICATION_COUNT, {
    skip: !isLoggedIn() || !validUserId,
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
    pollInterval: 30000, // Poll every 30 seconds
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all',
  });

  return { validUserId, countData };
}

function useBellQueries({ userId }: { userId: string | undefined }) {
  const { validUserId, countData } = useUnreadCountQuery({ userId });

  // Fetch recent notifications for dropdown - always fetch ALL notifications (read: null) to show both unread and read
  const { data, loading, error, refetch } = useQuery(GET_NOTIFICATIONS, {
    skip: !isLoggedIn() || !validUserId,
    variables: {
      input: {
        page: 1,
        limit: 50, // Increased limit to show more notifications
        search: {
          read: null, // Fetch ALL notifications (both read and unread)
          type: null,
        },
      },
    },
    fetchPolicy: 'network-only', // Always fetch from network to ensure fresh data
    pollInterval: 30000, // Poll every 30 seconds
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    errorPolicy: 'all', // Allow partial data even if some fields fail
    notifyOnNetworkStatusChange: true,
  });

  // Handle errors using useEffect instead of onError callback (Apollo best practice)
  useEffect(() => {
    if (error) {
      console.warn(tr('Notification query error (handled gracefully):'), error);
      // Don't throw - let errorPolicy: 'all' handle it
    }
  }, [error]);

  const [markAsRead] = useMutation(MARK_NOTIFICATION_AS_READ, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
    refetchQueries: [
      { query: GET_NOTIFICATIONS, variables: { input: { page: 1, limit: 50, search: { read: null, type: null } } } },
      { query: GET_UNREAD_NOTIFICATION_COUNT, variables: { input: { page: 1, limit: 1, search: { read: false, type: null } } } },
    ],
    awaitRefetchQueries: true,
  });

  return { data, countData, markAsRead, refetch, loading, error };
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ userId, userRole }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);

  // Get userId from props or JWT token
  const { data, countData, markAsRead, refetch, loading, error } = useBellQueries({ userId });

  const { calculatedUnreadCount, deleteNotificationMutation, markAllAsReadMutation, notifications } = useBellNotifications({ data });
  const unreadCount = countData?.getUnreadNotificationCount ?? calculatedUnreadCount;

  // Close dropdown when clicking outside
  const { markAllAsRead, handleNotificationClick, handleDeleteNotification } = useBellActions({ dropdownRef, bellRef, setIsOpen, isOpen, markAsRead, router, userRole, deleteNotificationMutation, markAllAsReadMutation, refetch });

  // Show only unread notifications in the dropdown
  const unreadNotifications = notifications.filter(n => !n.read);
  const recentNotifications = unreadNotifications.slice(0, 5); // Only show unread, max 5
  const hasUnread = unreadCount > 0;

  return (
    <div className="relative flex items-center gap-1">
      <MessagesButton />
      {/* Modern Bell Button */}
      <BellButton bellRef={bellRef} setIsOpen={setIsOpen} isOpen={isOpen} hasUnread={hasUnread} unreadCount={unreadCount} />

      {/* Notification Popup */}
      <NotificationPopupSlot isOpen={isOpen} setIsOpen={setIsOpen} dropdownRef={dropdownRef} unreadCount={unreadCount} hasUnread={hasUnread} recentNotifications={recentNotifications} markAllAsRead={markAllAsRead} loading={loading} error={error} refetch={refetch} handleNotificationClick={handleNotificationClick} handleDeleteNotification={handleDeleteNotification} router={router} />
    </div>
  );
};
