import { FC, useState } from "react";
import { Bell, Check, Trash2, Mail, MessageSquare, Smartphone, Settings } from "lucide-react";
import { Badge, Button, Card, Input, Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/UI";
import { useNotificationStore, usePreferencesStore } from "@/store/notificationStore";

// Toggle switch component
const Toggle: FC<{ enabled: boolean; onChange: () => void; label: string; description?: string }> = ({ enabled, onChange, label, description }) => (
  <button type="button" onClick={onChange}
    className={`w-full flex items-center justify-between gap-4 rounded-lg border px-4 py-3 transition-all ${
      enabled ? "border-primary-200 bg-primary-50/50 dark:border-primary-800/50 dark:bg-primary-900/10" : "border-gray-200 bg-white dark:border-dark-700 dark:bg-dark-800"
    }`}>
    <div className="text-left">
      <p className={`text-sm font-medium ${enabled ? "text-gray-900 dark:text-white" : "text-gray-700 dark:text-gray-300"}`}>{label}</p>
      {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
    </div>
    <div className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${enabled ? "bg-primary-500" : "bg-gray-300 dark:bg-dark-600"}`}>
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${enabled ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </div>
  </button>
);

const Notifications: FC = () => {
  const { notifications, markAsRead, markAllAsRead, removeNotification, clearNotifications, getUnreadCount } = useNotificationStore();
  const { preferences, updatePreferences, updateAlerts } = usePreferencesStore();
  const unreadCount = getUnreadCount();
  const [tab, setTab] = useState("notifications");
  const [emailInput, setEmailInput] = useState(preferences.preferredEmail);
  const [saved, setSaved] = useState(false);

  const typeColor: Record<string, "success" | "warning" | "danger" | "info"> = {
    success: "success", warning: "warning", error: "danger", info: "info",
  };

  const handleSavePreferences = () => {
    updatePreferences({ preferredEmail: emailInput });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View alerts and configure notification preferences</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="notifications">
            Notifications {unreadCount > 0 && <Badge variant="danger" size="sm" className="ml-2">{unreadCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Settings className="h-4 w-4 mr-1.5 inline" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* ═══ Notifications Tab ═══ */}
        <TabsContent value="notifications">
          <div className="space-y-4">
            {/* Actions bar */}
            {notifications.length > 0 && (
              <div className="flex justify-end gap-2">
                {unreadCount > 0 && (
                  <Button variant="secondary" size="sm" onClick={markAllAsRead}>
                    <Check className="h-4 w-4 mr-1" />Mark All Read
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={clearNotifications} className="text-rose-500">
                  <Trash2 className="h-4 w-4 mr-1" />Clear All
                </Button>
              </div>
            )}

            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <Card key={notif.id} className={`p-4 ${!notif.read ? "border-l-4 border-l-primary-500" : ""}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${!notif.read ? "bg-primary-500" : "bg-transparent"}`} />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{notif.title}</p>
                            <Badge variant={typeColor[notif.type] || "info"} size="sm">{notif.type}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 ml-4">
                        {!notif.read && (
                          <Button variant="ghost" size="sm" onClick={() => markAsRead(notif.id)}>
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => removeNotification(notif.id)} className="text-rose-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-16">
                <div className="text-center">
                  <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No notifications</p>
                  <p className="text-sm text-gray-400 mt-1">You're all caught up!</p>
                </div>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ═══ Preferences Tab ═══ */}
        <TabsContent value="preferences">
          <div className="space-y-6">
            {/* Preferred Email */}
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary-500" />
                Preferred Email
              </h3>
              <p className="text-xs text-gray-500 mb-4">Email address for receiving notifications</p>
              <Input
                label="Email Address"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="your.email@example.com"
              />
            </Card>

            {/* Notification Channels */}
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-primary-500" />
                Notification Channels
              </h3>
              <p className="text-xs text-gray-500 mb-4">Choose how you want to receive notifications</p>
              <div className="space-y-3">
                <Toggle
                  enabled={preferences.inApp}
                  onChange={() => updatePreferences({ inApp: !preferences.inApp })}
                  label="In-App Notifications"
                  description="Show notifications inside the application"
                />
                <Toggle
                  enabled={preferences.email}
                  onChange={() => updatePreferences({ email: !preferences.email })}
                  label="Email Notifications"
                  description="Receive alerts to your preferred email address"
                />
                <Toggle
                  enabled={preferences.msTeams}
                  onChange={() => updatePreferences({ msTeams: !preferences.msTeams })}
                  label="Microsoft Teams"
                  description="Get notified via MS Teams messages"
                />
              </div>
            </Card>

            {/* Alert Types */}
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary-500" />
                Alert Types
              </h3>
              <p className="text-xs text-gray-500 mb-4">Configure which events trigger notifications</p>
              <div className="space-y-3">
                <Toggle
                  enabled={preferences.alerts.missingAttendance}
                  onChange={() => updateAlerts({ missingAttendance: !preferences.alerts.missingAttendance })}
                  label="Missing Attendance"
                  description="Alert when attendance is not recorded for a working day"
                />
                <Toggle
                  enabled={preferences.alerts.leaveApprovalStatus}
                  onChange={() => updateAlerts({ leaveApprovalStatus: !preferences.alerts.leaveApprovalStatus })}
                  label="Leave Approval Status"
                  description="Notify when your leave is approved or rejected"
                />
                <Toggle
                  enabled={preferences.alerts.attendanceUpdates}
                  onChange={() => updateAlerts({ attendanceUpdates: !preferences.alerts.attendanceUpdates })}
                  label="Attendance Updates"
                  description="Notify when HR modifies your attendance record"
                />
                <Toggle
                  enabled={preferences.alerts.adminNotices}
                  onChange={() => updateAlerts({ adminNotices: !preferences.alerts.adminNotices })}
                  label="Administrator Notices"
                  description="Announcements and notices from admin/HR"
                />
                <Toggle
                  enabled={preferences.alerts.leaveReminders}
                  onChange={() => updateAlerts({ leaveReminders: !preferences.alerts.leaveReminders })}
                  label="Leave Reminders"
                  description="Reminders about leave balance and expiring leaves"
                />
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex items-center justify-end gap-3">
              {saved && (
                <span className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="h-4 w-4" /> Preferences saved
                </span>
              )}
              <Button onClick={handleSavePreferences}>
                Save Preferences
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Notifications;
