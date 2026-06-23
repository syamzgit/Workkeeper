import { create } from "zustand";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  relatedData?: {
    leaveId?: string;
    attendanceId?: string;
    leaveRequestId?: string;
    [key: string]: any;
  };
}

interface NotificationStore {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  getUnreadCount: () => number;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: Date.now().toString(),
          timestamp: new Date(),
          read: false,
        },
        ...state.notifications,
      ],
    })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      ),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notif) => ({ ...notif, read: true })),
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((notif) => notif.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),
  getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
}));

// ── Notification Preferences ──
export interface NotificationPreferences {
  preferredEmail: string;
  inApp: boolean;
  email: boolean;
  msTeams: boolean;
  alerts: {
    missingAttendance: boolean;
    leaveApprovalStatus: boolean;
    attendanceUpdates: boolean;
    adminNotices: boolean;
    leaveReminders: boolean;
  };
}

interface PreferencesStore {
  preferences: NotificationPreferences;
  updatePreferences: (updates: Partial<NotificationPreferences>) => void;
  updateAlerts: (updates: Partial<NotificationPreferences["alerts"]>) => void;
}

const defaultPreferences: NotificationPreferences = {
  preferredEmail: "",
  inApp: true,
  email: false,
  msTeams: false,
  alerts: {
    missingAttendance: true,
    leaveApprovalStatus: true,
    attendanceUpdates: true,
    adminNotices: true,
    leaveReminders: true,
  },
};

export const usePreferencesStore = create<PreferencesStore>((set) => ({
  preferences: defaultPreferences,
  updatePreferences: (updates) =>
    set((s) => ({ preferences: { ...s.preferences, ...updates } })),
  updateAlerts: (updates) =>
    set((s) => ({
      preferences: {
        ...s.preferences,
        alerts: { ...s.preferences.alerts, ...updates },
      },
    })),
}));

export interface ModalState {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  onConfirm?: () => void | Promise<void>;
  size?: "sm" | "md" | "lg" | "xl";
}

interface ModalStore {
  modal: ModalState;
  openModal: (state: Omit<ModalState, "isOpen">) => void;
  closeModal: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  modal: { isOpen: false },
  openModal: (state) =>
    set({
      modal: { ...state, isOpen: true },
    }),
  closeModal: () =>
    set({
      modal: { isOpen: false },
    }),
}));
