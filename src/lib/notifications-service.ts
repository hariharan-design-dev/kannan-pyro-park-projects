export interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

/**
 * Disconnected from Supabase public.notifications
 */
export async function fetchCustomerNotifications(): Promise<NotificationRecord[]> {
  return [];
}

/**
 * Disconnected from Supabase public.notifications
 */
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  return true;
}

/**
 * Disconnected from Supabase public.notifications
 */
export async function markAllNotificationsAsRead(): Promise<boolean> {
  return true;
}

/**
 * Disconnected from Supabase public.notifications
 */
export async function createOrderStatusNotification(
  userId: string,
  requestId: string,
  newStatus: string
): Promise<boolean> {
  return true;
}
