import { FC, useState, useRef, useEffect } from "react";
import { useNotificationStore, Notification } from "../store/notificationStore";
import { Badge, Button } from "./UI";
import { X, Bell } from "lucide-react";

export const NotificationCenter: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const notifications = useNotificationStore((state) => state.notifications);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const removeNotification = useNotificationStore(
    (state) => state.removeNotification,
  );
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const unreadCount = useNotificationStore((state) => state.getUnreadCount());

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case "success":
        return "success";
      case "error":
        return "danger";
      case "warning":
        return "warning";
      default:
        return "info";
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center h-5 w-5 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-dark-800 rounded-lg shadow-xl z-40 max-h-96 overflow-y-auto">
          <div className="sticky top-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 p-4 flex justify-between items-center">
            <h3 className="font-bold text-gray-900 dark:text-white">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-xs"
              >
                Mark all as read
              </Button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <Bell size={32} className="mx-auto mb-2 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-dark-700">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={() => markAsRead(notification.id)}
                  onRemove={() => removeNotification(notification.id)}
                  getTypeBadgeVariant={getTypeBadgeVariant}
                  formatTime={formatTime}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: () => void;
  onRemove: () => void;
  getTypeBadgeVariant: (
    type: string,
  ) => "primary" | "success" | "warning" | "danger" | "info";
  formatTime: (date: Date) => string;
}

const NotificationItem: FC<NotificationItemProps> = ({
  notification,
  onMarkRead,
  onRemove,
  getTypeBadgeVariant,
  formatTime,
}) => (
  <div
    className={`p-4 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors cursor-pointer ${
      !notification.read
        ? "bg-blue-50 dark:bg-dark-700 border-l-4 border-blue-500"
        : ""
    }`}
    onClick={onMarkRead}
  >
    <div className="flex justify-between items-start gap-3">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
            {notification.title}
          </h4>
          <Badge
            variant={getTypeBadgeVariant(notification.type)}
            className="text-xs"
          >
            {notification.type}
          </Badge>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
          {notification.message}
        </p>
        <p className="text-gray-500 dark:text-gray-500 text-xs mt-2">
          {formatTime(notification.timestamp)}
        </p>
        {notification.action && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              notification.action?.onClick();
            }}
            className="mt-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-semibold"
          >
            {notification.action.label}
          </button>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  </div>
);
