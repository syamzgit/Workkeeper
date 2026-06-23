/**
 * notificationService.ts — calls the .NET backend (/api/notifications).
 */
import { http } from "@/lib/httpClient";
import { APIResponse, Notification, NotificationPreferences } from "@/types";

interface BackendNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  timestamp: string;
  isRead: boolean;
  channel?: string;
  category?: string;
}

interface BackendPaged<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function mapChannel(c?: string): Notification["channel"] {
  switch ((c || "").toLowerCase()) {
    case "email":
      return "email";
    case "msteams":
      return "msTeams";
    default:
      return "inApp";
  }
}

function mapNotification(n: BackendNotification): Notification {
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    type: (n.type || "info").toLowerCase() as Notification["type"],
    timestamp: n.timestamp,
    read: n.isRead,
    channel: mapChannel(n.channel),
    category: n.category as Notification["category"],
  };
}

export async function fetchNotifications(): Promise<APIResponse<Notification[]>> {
  const { data } = await http.get<BackendPaged<BackendNotification>>(
    "/notifications",
    { params: { page: 1, pageSize: 100 } },
  );
  return { success: true, data: (data?.items ?? []).map(mapNotification) };
}

export async function fetchUnreadNotificationsCount(): Promise<APIResponse<number>> {
  const { data } = await http.get<number>("/notifications/unread-count");
  return { success: true, data: typeof data === "number" ? data : 0 };
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<APIResponse<boolean>> {
  await http.put(`/notifications/${notificationId}/read`);
  return { success: true, data: true };
}

export async function markAllNotificationsAsRead(): Promise<APIResponse<boolean>> {
  await http.post("/notifications/read-all");
  return { success: true, data: true };
}

export async function deleteNotification(
  notificationId: string,
): Promise<APIResponse<boolean>> {
  await http.delete(`/notifications/${notificationId}`);
  return { success: true, data: true };
}

export async function fetchNotificationPreferences(): Promise<
  APIResponse<NotificationPreferences>
> {
  const { data } = await http.get<{
    inApp: boolean;
    email: boolean;
    msTeams: boolean;
  }>("/notifications/preferences");
  return {
    success: true,
    data: {
      preferredEmail: "",
      inAppNotifications: data?.inApp ?? true,
      emailNotifications: data?.email ?? true,
      teamsNotifications: data?.msTeams ?? false,
      alertTypes: {
        missingAttendance: true,
        leaveApprovalStatus: true,
        attendanceUpdates: true,
        administratorNotices: true,
        leaveReminders: true,
      },
    },
  };
}

export async function updateNotificationPreferences(
  nextPreferences: NotificationPreferences,
): Promise<APIResponse<NotificationPreferences>> {
  await http.put("/notifications/preferences", {
    inApp: nextPreferences.inAppNotifications,
    email: nextPreferences.emailNotifications,
    msTeams: nextPreferences.teamsNotifications,
  });
  return {
    success: true,
    data: nextPreferences,
    message: "Preferences updated successfully",
  };
}

// No backend endpoint to create notifications (server-generated only).
export async function pushNotification(
  notification: Omit<Notification, "id" | "timestamp" | "read">,
): Promise<APIResponse<Notification>> {
  return {
    success: true,
    data: {
      ...notification,
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
    },
  };
}
