import { FC, useState } from "react";
import { Card, Badge, Button, Input, Modal, Dialog } from "@/components/UI";
import { AccessGuard } from "@/components/AccessGuard";
import { useConfigStore, type ShiftConfig, type HolidayConfig } from "@/store/configStore";
import { useLeaveStore,  } from "@/store/leaveStore";
import { useNotificationStore } from "@/store/notificationStore";
import {
  Clock, Calendar, Plus, Edit, Trash2, Sun, Moon, Shield, Check, X,
} from "lucide-react";


type Tab = "shifts" | "holidays" | "roles" | "import";

// ── Role Definitions ──
interface RolePermission {
  resource: string;
  view: boolean;
  edit: boolean;
  delete: boolean;
}

interface RoleDef {
  id: string;
  name: string;
  description: string;
  permissions: RolePermission[];
  dataAccess: {
    canViewAppraisals: boolean;
    canViewLeaveBalance: boolean;
    canViewSalary: boolean;
    scope: "own" | "team" | "department" | "organization";
  };
}

const RESOURCES = [
  "Employee Profile", "Attendance", "Leave", "Reports",
  "Employee Management", "Leave Approvals", "Audit Logs", "Configuration",
];

const defaultRoles: RoleDef[] = [
  {
    id: "role_employee", name: "Employee", description: "Standard employee access — own data only",
    permissions: RESOURCES.map((r) => ({
      resource: r,
      view: ["Employee Profile", "Attendance", "Leave", "Reports"].includes(r),
      edit: ["Employee Profile", "Attendance", "Leave"].includes(r),
      delete: ["Attendance"].includes(r),
    })),
    dataAccess: { canViewAppraisals: true, canViewLeaveBalance: true, canViewSalary: false, scope: "own" },
  },
  {
    id: "role_admin", name: "Admin / HR", description: "Full access to all modules and organization-wide data",
    permissions: RESOURCES.map((r) => ({ resource: r, view: true, edit: true, delete: true })),
    dataAccess: { canViewAppraisals: true, canViewLeaveBalance: true, canViewSalary: true, scope: "organization" },
  },
];

const ConfigManagementContent: FC = () => {
  const configStore = useConfigStore();
  const leaveStore = useLeaveStore();
  const { addNotification } = useNotificationStore();
  const [tab, setTab] = useState<Tab>("shifts");

  // ── Shift State ──
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftConfig | null>(null);
  const [shiftForm, setShiftForm] = useState({ name: "", startTime: "09:00", endTime: "18:00", breakDuration: 60, timeZone: "IST", isOvernight: false, applicableGroups: "" });
  const [deleteShift, setDeleteShift] = useState<ShiftConfig | null>(null);

  // ── Holiday State ──
  const [showHolidayForm, setShowHolidayForm] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<HolidayConfig | null>(null);
  const [holidayForm, setHolidayForm] = useState({ name: "", date: "", type: "national" as HolidayConfig["type"], applicableOffices: "" });
  const [deleteHoliday, setDeleteHoliday] = useState<HolidayConfig | null>(null);

  
  const inputClass = "w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30";

  // ── Shift Handlers ──
  const openShiftForm = (shift?: ShiftConfig) => {
    if (shift) {
      setEditingShift(shift);
      setShiftForm({ name: shift.name, startTime: shift.startTime, endTime: shift.endTime, breakDuration: shift.breakDuration, timeZone: shift.timeZone, isOvernight: shift.isOvernight, applicableGroups: shift.applicableGroups.join(", ") });
    } else {
      setEditingShift(null);
      setShiftForm({ name: "", startTime: "09:00", endTime: "18:00", breakDuration: 60, timeZone: "IST", isOvernight: false, applicableGroups: "" });
    }
    setShowShiftForm(true);
  };

  const saveShift = () => {
    const data = { ...shiftForm, applicableGroups: shiftForm.applicableGroups.split(",").map((s) => s.trim()).filter(Boolean) };
    if (editingShift) {
      configStore.updateShift(editingShift.id, data);
    } else {
      configStore.addShift(data);
    }
    setShowShiftForm(false);
  };

  // ── Holiday Handlers ──
  const openHolidayForm = (holiday?: HolidayConfig) => {
    if (holiday) {
      setEditingHoliday(holiday);
      setHolidayForm({ name: holiday.name, date: holiday.date, type: holiday.type, applicableOffices: holiday.applicableOffices.join(", ") });
    } else {
      setEditingHoliday(null);
      setHolidayForm({ name: "", date: "", type: "national", applicableOffices: "" });
    }
    setShowHolidayForm(true);
  };

  const saveHoliday = () => {
    const data = { ...holidayForm, applicableOffices: holidayForm.applicableOffices.split(",").map((s) => s.trim()).filter(Boolean) };
    if (editingHoliday) {
      configStore.updateHoliday(editingHoliday.id, data);
    } else {
      configStore.addHoliday(data);
    }
    setShowHolidayForm(true);
    setShowHolidayForm(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configuration</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage shifts, holidays, and data imports</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([
          { key: "shifts" as Tab, label: "Shifts", icon: Clock },
          { key: "holidays" as Tab, label: "Holiday Calendar", icon: Calendar },
          { key: "roles" as Tab, label: "Roles & Permissions", icon: Shield },
          
        ]).map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${tab === key ? "bg-slate-700 text-white" : "bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400"}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </div>

      {/* ── Shifts Tab ── */}
      {tab === "shifts" && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Organization Shifts</h3>
            <Button size="sm" onClick={() => openShiftForm()}><Plus className="h-4 w-4 mr-1" />Add Shift</Button>
          </div>
          <div className="space-y-3">
            {configStore.shifts.map((shift) => (
              <div key={shift.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-dark-700 p-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/30 p-2.5">
                    {shift.isOvernight ? <Moon className="h-5 w-5 text-slate-600" /> : <Sun className="h-5 w-5 text-amber-500" />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{shift.name}</p>
                    <p className="text-xs text-gray-500">{shift.startTime} – {shift.endTime} · Break: {shift.breakDuration}min · {shift.timeZone}</p>
                    <div className="flex gap-1 mt-1">
                      {shift.applicableGroups.map((g) => <Badge key={g} variant="neutral" size="sm">{g}</Badge>)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  {shift.isOvernight && <Badge variant="info" size="sm">Overnight</Badge>}
                  <Button variant="ghost" size="sm" onClick={() => openShiftForm(shift)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteShift(shift)} className="text-rose-500"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Holidays Tab ── */}
      {tab === "holidays" && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Holiday Calendar</h3>
            <Button size="sm" onClick={() => openHolidayForm()}><Plus className="h-4 w-4 mr-1" />Add Holiday</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-700">
                  <th className="text-left py-3 px-3 font-semibold text-gray-600">Holiday</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600">Type</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600">Offices</th>
                  <th className="text-right py-3 px-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {configStore.holidays.sort((a, b) => a.date.localeCompare(b.date)).map((h) => (
                  <tr key={h.id} className="border-b border-gray-100 dark:border-dark-800">
                    <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">{h.name}</td>
                    <td className="py-3 px-3">{h.date}</td>
                    <td className="py-3 px-3"><Badge variant={h.type === "national" ? "primary" : h.type === "state" ? "info" : "neutral"}>{h.type}</Badge></td>
                    <td className="py-3 px-3 text-xs text-gray-500">{h.applicableOffices.join(", ")}</td>
                    <td className="py-3 px-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => openHolidayForm(h)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteHoliday(h)} className="text-rose-500"><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ── Roles & Permissions Tab ── */}
      {tab === "roles" && (
        <div className="space-y-6">
          {defaultRoles.map((role) => (
            <Card key={role.id} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary-500" />
                    {role.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">{role.description}</p>
                </div>
                <Badge variant={role.name === "Admin / HR" ? "danger" : "primary"} size="sm">
                  {role.dataAccess.scope}
                </Badge>
              </div>

              {/* Permission Matrix */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-dark-700">
                      <th className="text-left py-2 px-3 font-semibold text-gray-600 dark:text-gray-400">Resource</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-600 dark:text-gray-400">View</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-600 dark:text-gray-400">Edit</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-600 dark:text-gray-400">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {role.permissions.map((p) => (
                      <tr key={p.resource} className="border-b border-gray-100 dark:border-dark-800">
                        <td className="py-2 px-3 text-gray-900 dark:text-white">{p.resource}</td>
                        <td className="py-2 px-3 text-center">
                          {p.view ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-gray-300 dark:text-gray-600 mx-auto" />}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {p.edit ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-gray-300 dark:text-gray-600 mx-auto" />}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {p.delete ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-gray-300 dark:text-gray-600 mx-auto" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Data Access */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-dark-700">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Data Access Controls</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={role.dataAccess.canViewAppraisals ? "success" : "neutral"} size="sm">
                    Appraisals: {role.dataAccess.canViewAppraisals ? "Yes" : "No"}
                  </Badge>
                  <Badge variant={role.dataAccess.canViewLeaveBalance ? "success" : "neutral"} size="sm">
                    Leave Balance: {role.dataAccess.canViewLeaveBalance ? "Yes" : "No"}
                  </Badge>
                  <Badge variant={role.dataAccess.canViewSalary ? "success" : "neutral"} size="sm">
                    Salary: {role.dataAccess.canViewSalary ? "Yes" : "No"}
                  </Badge>
                  <Badge variant="info" size="sm">
                    Scope: {role.dataAccess.scope}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ── Shift Form Modal ── */}
      <Modal isOpen={showShiftForm} onClose={() => setShowShiftForm(false)} title={editingShift ? "Edit Shift" : "Add Shift"} size="md">
        <div className="space-y-4">
          <Input label="Shift Name *" value={shiftForm.name} onChange={(e) => setShiftForm((p) => ({ ...p, name: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start Time</label>
              <input type="time" value={shiftForm.startTime} onChange={(e) => setShiftForm((p) => ({ ...p, startTime: e.target.value }))} className={inputClass} /></div>
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">End Time</label>
              <input type="time" value={shiftForm.endTime} onChange={(e) => setShiftForm((p) => ({ ...p, endTime: e.target.value }))} className={inputClass} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Break (minutes)" type="number" value={String(shiftForm.breakDuration)} onChange={(e) => setShiftForm((p) => ({ ...p, breakDuration: Number(e.target.value) }))} />
            <Input label="Time Zone" value={shiftForm.timeZone} onChange={(e) => setShiftForm((p) => ({ ...p, timeZone: e.target.value }))} />
          </div>
          <Input label="Applicable Groups (comma separated)" value={shiftForm.applicableGroups} onChange={(e) => setShiftForm((p) => ({ ...p, applicableGroups: e.target.value }))} />
          <div className="flex items-center gap-3">
            <input type="checkbox" id="overnight" checked={shiftForm.isOvernight} onChange={(e) => setShiftForm((p) => ({ ...p, isOvernight: e.target.checked }))} className="h-4 w-4 rounded border-gray-300 text-slate-600" />
            <label htmlFor="overnight" className="text-sm font-medium text-gray-700 dark:text-gray-300">Overnight shift (ends next day)</label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowShiftForm(false)}>Cancel</Button>
            <Button onClick={saveShift}>{editingShift ? "Update" : "Create"} Shift</Button>
          </div>
        </div>
      </Modal>

      {/* ── Holiday Form Modal ── */}
      <Modal isOpen={showHolidayForm} onClose={() => setShowHolidayForm(false)} title={editingHoliday ? "Edit Holiday" : "Add Holiday"} size="md">
        <div className="space-y-4">
          <Input label="Holiday Name *" value={holidayForm.name} onChange={(e) => setHolidayForm((p) => ({ ...p, name: e.target.value }))} />
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date *</label>
            <input type="date" value={holidayForm.date} onChange={(e) => setHolidayForm((p) => ({ ...p, date: e.target.value }))} className={inputClass} /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Type</label>
            <select value={holidayForm.type} onChange={(e) => setHolidayForm((p) => ({ ...p, type: e.target.value as any }))} className={inputClass}>
              <option value="national">National</option>
              <option value="state">State</option>
              <option value="regional">Regional</option>
              <option value="optional">Optional</option>
            </select></div>
          <Input label="Applicable Offices (comma separated)" value={holidayForm.applicableOffices} onChange={(e) => setHolidayForm((p) => ({ ...p, applicableOffices: e.target.value }))} placeholder="e.g. Ahmedabad, Bengaluru" />
          <Input label="Applicable Groups (comma separated)" value={(holidayForm as any).applicableGroups || ""} onChange={(e) => setHolidayForm((p) => ({ ...p, applicableGroups: e.target.value } as any))} placeholder="e.g. Tech, Operations" />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowHolidayForm(false)}>Cancel</Button>
            <Button onClick={saveHoliday}>{editingHoliday ? "Update" : "Create"} Holiday</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Dialogs */}
      <Dialog isOpen={Boolean(deleteShift)} onClose={() => setDeleteShift(null)} onConfirm={() => { if (deleteShift) configStore.deleteShift(deleteShift.id); setDeleteShift(null); }}
        title="Delete Shift" message={`Delete "${deleteShift?.name}" shift?`} confirmText="Delete" type="danger" />
      <Dialog isOpen={Boolean(deleteHoliday)} onClose={() => setDeleteHoliday(null)} onConfirm={() => { if (deleteHoliday) configStore.deleteHoliday(deleteHoliday.id); setDeleteHoliday(null); }}
        title="Delete Holiday" message={`Remove "${deleteHoliday?.name}" from calendar?`} confirmText="Delete" type="danger" />
    </div>
  );
};

const ConfigManagement: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <ConfigManagementContent />
  </AccessGuard>
);

export default ConfigManagement;
