import React, { FC, useMemo, useState } from "react";
import { Card, Badge, Button, Input, Modal, Dialog } from "@/components/UI";
import { SearchableSelect } from "@/components/SearchableSelect";
import { DataTable } from "@/components/tables/DataTable";
import { AccessGuard } from "@/components/AccessGuard";
import { EmployeeDetailModal } from "@/components/EmployeeDetailModal";
import { useEmployeeStore } from "@/store/employeeStore";
import { useAttendanceStore, today } from "@/store/attendanceStore";
import { useNotificationStore } from "@/store/notificationStore";
import { User } from "@/types";
import {
  DEPARTMENTS,
  getGroupsForDepartment,
  getTeamsForGroup,
  getDesignationsForTeam,
  OFFICES,
  SHIFTS,
  EMPLOYMENT_TYPES,
} from "@/constants/rbac";
import {
  Edit, Trash2, Plus, Search, Users, UserCheck, Clock,
  User as UserIcon, Briefcase, Award, Eye,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════
// Employee Form — cascading dropdowns, auto ID, searchable managers
// ═══════════════════════════════════════════════════════════════

const EmployeeForm: FC<{
  employee: User | null;
  allEmployees: User[];
  nextId: string;
  onSave: (data: Partial<User>) => void;
  onCancel: () => void;
}> = ({ employee, allEmployees, nextId, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<User>>({
    name: employee?.name || "",
    email: employee?.email || "",
    personalEmail: employee?.personalEmail || "",
    department: employee?.department || "",
    group: employee?.group || "",
    team: employee?.team || "",
    designation: employee?.designation || "",
    reportingManager: employee?.reportingManager || "",
    lineManager: employee?.lineManager || "",
    office: employee?.office || "",
    joinDate: employee?.joinDate || new Date().toISOString().split("T")[0],
    phone: employee?.phone || "",
    alternatePhone: employee?.alternatePhone || "",
    dateOfBirth: employee?.dateOfBirth || "",
    address: employee?.address || "",
    timeZone: employee?.timeZone || "IST",
    shiftId: employee?.shiftId || "",
    status: employee?.status || "probation",
    role: employee?.role || "employee",
    totalExperience: employee?.totalExperience || 0,
    organizationExperience: employee?.organizationExperience || 0,
    probationEndDate: employee?.probationEndDate || "",
    contractType: employee?.contractType || "full_time",
  });

  const set = (key: string, value: unknown) =>
    setFormData((p) => ({ ...p, [key]: value }));

  // "Other" mode — manual text input for fields outside the hierarchy
  const [otherDept, setOtherDept] = useState(false);
  const [otherGroup, setOtherGroup] = useState(false);
  const [otherTeam, setOtherTeam] = useState(false);
  const [otherDesignation, setOtherDesignation] = useState(false);

  // ── Cascading options ────────────────────────────────────────
  const groupOptions = getGroupsForDepartment(formData.department || "");
  const teamOptions = getTeamsForGroup(formData.department || "", formData.group || "");
  const designationOptions = getDesignationsForTeam(
    formData.department || "",
    formData.group || "",
    formData.team || "",
  );

  // ── Manager search options ──────────────────────────────────
  const managerOptions = useMemo(
    () =>
      allEmployees
        .filter((e) => e.id !== employee?.id)
        .map((e) => ({
          value: e.name,
          label: e.name,
          subtitle: `${e.designation} · ${e.department}`,
        })),
    [allEmployees, employee],
  );

  // ── Cascading resets ────────────────────────────────────────
  const setDept = (val: string) => {
    if (val === "__other__") {
      setOtherDept(true);
      set("department", "");
    } else {
      setOtherDept(false);
      set("department", val);
    }
    set("group", ""); set("team", ""); set("designation", "");
    setOtherGroup(false); setOtherTeam(false); setOtherDesignation(false);
  };
  const setGroup = (val: string) => {
    if (val === "__other__") {
      setOtherGroup(true);
      set("group", "");
    } else {
      setOtherGroup(false);
      set("group", val);
    }
    set("team", ""); set("designation", "");
    setOtherTeam(false); setOtherDesignation(false);
  };
  const setTeam = (val: string) => {
    if (val === "__other__") {
      setOtherTeam(true);
      set("team", "");
    } else {
      setOtherTeam(false);
      set("team", val);
    }
    set("designation", "");
    setOtherDesignation(false);
  };
  const setDesignation = (val: string) => {
    if (val === "__other__") {
      setOtherDesignation(true);
      set("designation", "");
    } else {
      setOtherDesignation(false);
      set("designation", val);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ── Personal Information ── */}
      <div>
        <SectionHeader icon={<UserIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />} title="Personal Information" color="bg-indigo-50 dark:bg-indigo-950/50" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Full Name *" value={formData.name || ""} onChange={(e) => set("name", e.target.value)} placeholder="Enter full name" required />
          <Input label="Organization Email *" type="email" value={formData.email || ""} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" required />
          <Input label="Personal Email" type="email" value={formData.personalEmail || ""} onChange={(e) => set("personalEmail", e.target.value)} placeholder="name@gmail.com" />
          <Input label="Mobile Number *" value={formData.phone || ""} onChange={(e) => set("phone", e.target.value)} placeholder="+91 99999 00000" required />
          <Input label="Alternate Mobile" value={formData.alternatePhone || ""} onChange={(e) => set("alternatePhone", e.target.value)} placeholder="+91 99999 00000" />
          <Input label="Date of Birth" type="date" value={formData.dateOfBirth || ""} onChange={(e) => set("dateOfBirth", e.target.value)} />
          <div className="sm:col-span-2 lg:col-span-3">
            <Input label="Address" value={formData.address || ""} onChange={(e) => set("address", e.target.value)} placeholder="Full residential address" />
          </div>
        </div>
      </div>

      {/* ── Employment Details — cascading dropdowns ── */}
      <div>
        <SectionHeader icon={<Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />} title="Employment Details" color="bg-emerald-50 dark:bg-emerald-950/50" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* Employee ID — auto-generated, read-only */}
          <Input
            label="Employee ID"
            value={employee?.employeeId || nextId}
            disabled
            hint={employee ? undefined : "Auto-generated"}
          />

          {/* Department */}
          {otherDept ? (
            <div>
              <Input label="Department *" value={formData.department || ""} onChange={(e) => set("department", e.target.value)} placeholder="Enter department name" required />
        
            </div>
          ) : (
            <SearchableSelect
              label="Department *"
              value={formData.department || ""}
              onChange={setDept}
              placeholder="Search department..."
              allowCustom={false}
              options={[
                ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
            
              ]}
            />
          )}

          {/* Group — cascaded from Department */}
          {otherDept || otherGroup ? (
            <div>
              <Input label="Group *" value={formData.group || ""} onChange={(e) => set("group", e.target.value)} placeholder="Enter group name" />
              
            </div>
          ) : (
            <SearchableSelect
              label="Group"
              value={formData.group || ""}
              onChange={setGroup}
              disabled={!formData.department || groupOptions.length === 0}
              placeholder={formData.department ? "Search group..." : "Select department first"}
              allowCustom={false}
              options={[
                ...groupOptions.map((g) => ({ value: g, label: g })),
            
              ]}
            />
          )}

          {/* Team — cascaded from Group */}
          {otherDept || otherGroup || otherTeam ? (
            <div>
              <Input label="Team *" value={formData.team || ""} onChange={(e) => set("team", e.target.value)} placeholder="Enter team name" />
              
            </div>
          ) : (
            <SearchableSelect
              label="Team"
              value={formData.team || ""}
              onChange={setTeam}
              disabled={!formData.group || teamOptions.length === 0}
              placeholder={formData.group ? "Search team..." : "Select group first"}
              allowCustom={false}
              options={[
                ...teamOptions.map((t) => ({ value: t, label: t })),
            
              ]}
            />
          )}

          {/* Designation — cascaded from Team */}
          {otherDept || otherGroup || otherTeam || otherDesignation ? (
            <div>
              <Input label="Designation *" value={formData.designation || ""} onChange={(e) => set("designation", e.target.value)} placeholder="Enter designation" />
              
            </div>
          ) : (
            <SearchableSelect
              label="Designation"
              value={formData.designation || ""}
              onChange={setDesignation}
              disabled={!formData.team || designationOptions.length === 0}
              placeholder={formData.team ? "Search designation..." : "Select team first"}
              allowCustom={false}
              options={[
                ...designationOptions.map((d) => ({ value: d, label: d })),
               
              ]}
            />
          )}

          {/* Office */}
          <SearchableSelect
            label="Office"
            value={formData.office || ""}
            onChange={(val) => set("office", val)}
            placeholder="Search office..."
            options={OFFICES.map((o) => ({ value: o, label: o }))}
          />

          {/* Reporting Manager — searchable */}
          <SearchableSelect
            label="Reporting Manager"
            options={managerOptions}
            value={formData.reportingManager || ""}
            onChange={(val) => set("reportingManager", val)}
            placeholder="Search by name…"
          />

          {/* Line Manager — searchable */}
          <SearchableSelect
            label="Line Manager"
            options={managerOptions}
            value={formData.lineManager || ""}
            onChange={(val) => set("lineManager", val)}
            placeholder="Search by name…"
          />

          <Input label="Joining Date *" type="date" value={formData.joinDate || ""} onChange={(e) => set("joinDate", e.target.value)} required />

          <SearchableSelect
            label="Shift"
            value={formData.shiftId || ""}
            onChange={(val) => set("shiftId", val)}
            placeholder="Search shift..."
            allowCustom={false}
            options={SHIFTS.map((s) => ({ value: s.value, label: s.label }))}
          />

          <SearchableSelect
            label="Employment Type"
            value={formData.contractType || "full_time"}
            onChange={(val) => set("contractType", val)}
            placeholder="Search type..."
            allowCustom={false}
            options={EMPLOYMENT_TYPES}
          />

          <SearchableSelect
            label="Employment Status"
            value={formData.status || "probation"}
            onChange={(val) => set("status", val)}
            placeholder="Search status..."
            allowCustom={false}
            options={[
              { value: "probation", label: "Probation" },
              { value: "permanent", label: "Permanent" },
              { value: "Trainee", label: "Trainee" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />

          <Input label="Probation End Date" type="date" value={formData.probationEndDate || ""} onChange={(e) => set("probationEndDate", e.target.value)} />
          <Input label="Working Time Zone" value={formData.timeZone || ""} onChange={(e) => set("timeZone", e.target.value)} placeholder="e.g. IST (Asia/Kolkata)" />

          <SearchableSelect
            label="Role"
            value={formData.role || "employee"}
            onChange={(val) => set("role", val)}
            placeholder="Search role..."
            allowCustom={false}
            options={[
              { value: "employee", label: "Employee" },
              { value: "admin", label: "Admin" },
            ]}
          />
        </div>
      </div>

      {/* ── Experience ── */}
      <div>
        <SectionHeader icon={<Award className="h-4 w-4 text-amber-600 dark:text-amber-400" />} title="Experience" color="bg-amber-50 dark:bg-amber-950/50" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Total Experience (years)" type="number" value={String(formData.totalExperience || 0)} onChange={(e) => set("totalExperience", Number(e.target.value))} />
          <Input label="Organization Experience (years)" type="number" value={String(formData.organizationExperience || 0)} onChange={(e) => set("organizationExperience", Number(e.target.value))} />
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="flex justify-end gap-3 pt-5 border-t border-gray-100 dark:border-dark-700">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{employee ? "Update Employee" : "Create Employee"}</Button>
      </div>
    </form>
  );
};

/** Reusable form section header */
const SectionHeader: FC<{ icon: React.ReactNode; title: string; color: string }> = ({ icon, title, color }) => (
  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-dark-700">
    <div className={`p-1.5 rounded-lg ${color}`}>{icon}</div>
    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// Main Page
// ═══════════════════════════════════════════════════════════════

const EmployeeManagementContent: FC = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee, getNextEmployeeId } = useEmployeeStore();
  const attStore = useAttendanceStore();
  const { addNotification } = useNotificationStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<User | null>(null);

  const todayStr = today();

  const handleSave = (data: Partial<User>) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data);
      addNotification({ title: "Employee Updated", message: `${data.name || editingEmployee.name}'s record has been updated.`, type: "info" });
    } else {
      addEmployee(data as Omit<User, "id" | "createdDate">);
      addNotification({ title: "Employee Created", message: `${data.name} has been added to the organization.`, type: "success" });
    }
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteEmployee(deleteTarget.id);
    setDeleteTarget(null);
  };

  const filteredEmployees = useMemo(() => {
    let filtered = employees;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (e) => e.name.toLowerCase().includes(term) || e.email.toLowerCase().includes(term) || e.employeeId.toLowerCase().includes(term),
      );
    }
    if (statusFilter) filtered = filtered.filter((e) => e.status === statusFilter);
    if (departmentFilter) filtered = filtered.filter((e) => e.department === departmentFilter);
    return filtered;
  }, [employees, searchTerm, statusFilter, departmentFilter]);

  const departments = DEPARTMENTS;

  const statusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "info" | "primary"> = {
      active: "success", permanent: "success", probation: "info", inactive: "danger", on_leave: "warning",
    };
    return <Badge variant={map[status] || "neutral"}>{status.replace(/_/g, " ")}</Badge>;
  };

  const columns = [
    {
      key: "name", label: "Employee",
      render: (row: User) => (
        <div className="flex items-center gap-3">
          {row.avatar ? (
            <img src={row.avatar} alt={row.name} className="h-8 w-8 rounded-lg object-cover" />
          ) : (
            <div className="h-8 w-8 rounded-lg bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-xs font-bold text-primary-700 dark:text-primary-300">
              {row.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
          )}
          <div>
            <button
              onClick={(e) => { e.stopPropagation(); setViewingEmployee(row); }}
              className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 hover:underline text-left transition-colors"
            >
              {row.name}
            </button>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: "employeeId", label: "ID", render: (row: User) => <span className="font-mono text-sm text-gray-600 dark:text-gray-400">{row.employeeId}</span> },
    { key: "designation", label: "Designation" },
    { key: "department", label: "Department" },
    {
      key: "attendance", label: "Today",
      render: (row: User) => {
        const summary = attStore.getDailySummary(row.employeeId, todayStr);
        if (summary.entries.length === 0) return <Badge variant="neutral">No Entry</Badge>;
        return (
          <div className="text-xs">
            <Badge variant={summary.isWfh ? "info" : "success"} dot>{summary.isWfh ? "WFH" : "Office"}</Badge>
            <span className="ml-2 text-gray-500">{summary.totalHours.toFixed(1)}h</span>
          </div>
        );
      },
    },
    { key: "status", label: "Status", render: (row: User) => statusBadge(row.status) },
    {
      key: "actions", label: "Actions",
      render: (row: User) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewingEmployee(row)}><Eye className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => { setEditingEmployee(row); setShowForm(true); }}><Edit className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(row)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ];

  const stats = {
    total: employees.filter((e) => e.role !== "admin").length,
    permanent: employees.filter((e) => e.role !== "admin" && (e.status === "active" || e.status === "permanent")).length,
    probation: employees.filter((e) => e.role !== "admin" && e.status === "probation").length,
    trainee: employees.filter((e) => e.role !== "admin" && e.status === "Trainee").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Employee Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Create, edit and manage employees</p>
        </div>
        <Button onClick={() => { setEditingEmployee(null); setShowForm(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Create Employee
        </Button>
      </div>

      {/* Stats - Total = Permanent + Probation + Trainee */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 via-primary-600 to-teal-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Employee Overview</h2>
              <p className="text-white/70 text-sm mt-0.5">Total = Permanent + Probation + Trainee</p>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
              <Users className="h-5 w-5 text-white" />
              <div className="text-right">
                <p className="text-2xl font-bold text-white">{stats.total}</p>
                <p className="text-[10px] text-white/70 uppercase tracking-wider">Total</p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <UserCheck className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{stats.permanent}</p>
              <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70 font-medium mt-1">Permanent</p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-900/10 border border-amber-100 dark:border-amber-800/30">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Clock className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">{stats.probation}</p>
              <p className="text-xs text-amber-600/70 dark:text-amber-400/70 font-medium mt-1">Probation</p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-sky-50 to-sky-100/50 dark:from-sky-900/20 dark:to-sky-900/10 border border-sky-100 dark:border-sky-800/30">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">{stats.trainee}</p>
              <p className="text-xs text-sky-600/70 dark:text-sky-400/70 font-medium mt-1">Trainee</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input placeholder="Search name, email, ID…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500" />
          </div>
          <SearchableSelect
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Status"
            allowCustom={false}
            options={[
              { value: "", label: "All Status" },
              { value: "active", label: "Active" },
              { value: "permanent", label: "Permanent" },
              { value: "probation", label: "Probation" },
              { value: "Trainee", label: "Trainee" },
              { value: "inactive", label: "Inactive" },
              { value: "on_leave", label: "On Leave" },
            ]}
          />
          <SearchableSelect
            value={departmentFilter}
            onChange={setDepartmentFilter}
            placeholder="All Departments"
            allowCustom={false}
            options={[
              { value: "", label: "All Departments" },
              ...departments.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>
      </Card>

      {/* Table */}
      <Card className="p-4">
        <p className="text-sm text-gray-500 mb-4">Showing {filteredEmployees.length} of {employees.length} employees</p>
        {filteredEmployees.length > 0 ? (
          <DataTable columns={columns as any} data={filteredEmployees as any} keyField="id" />
        ) : (
          <div className="py-16 text-center">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No employees found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or create a new employee.</p>
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEditingEmployee(null); }}
        title={editingEmployee ? "Edit Employee" : "Create New Employee"} size="3xl">
        <EmployeeForm
          employee={editingEmployee}
          allEmployees={employees}
          nextId={getNextEmployeeId()}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingEmployee(null); }}
        />
      </Modal>

      {/* View Profile Modal */}
      <EmployeeDetailModal
        isOpen={Boolean(viewingEmployee)}
        onClose={() => setViewingEmployee(null)}
        employee={viewingEmployee}
      />

      {/* Delete Dialog */}
      <Dialog isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Employee" message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmText="Delete" type="danger" />
    </div>
  );
};

const EmployeeManagement: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <EmployeeManagementContent />
  </AccessGuard>
);

export default EmployeeManagement;
