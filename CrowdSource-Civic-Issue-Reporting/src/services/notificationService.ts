import { apiFetch } from './api';

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'update' | 'announcement' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

// Get notifications
export const getNotifications = (page = 1, limit = 10, isRead?: boolean) => {
  let query = `?page=${page}&limit=${limit}`;
  if (isRead !== undefined) query += `&isRead=${isRead}`;

  return apiFetch<{ notifications: Notification[]; total: number; unreadCount: number }>(
    `/notifications${query}`,
    {
      method: 'GET',
    }
  );
};

// Get unread count
export const getUnreadCount = () => {
  return apiFetch<{ unreadCount: number }>('/notifications/unread-count', {
    method: 'GET',
  });
};

// Mark as read
export const markNotificationAsRead = (id: string) => {
  return apiFetch(`/notifications/${id}/read`, {
    method: 'PUT',
  });
};

// Mark all as read
export const markAllNotificationsAsRead = () => {
  return apiFetch('/notifications/read-all', {
    method: 'PUT',
  });
};

// Delete notification
export const deleteNotification = (id: string) => {
  return apiFetch(`/notifications/${id}`, {
    method: 'DELETE',
  });
};
