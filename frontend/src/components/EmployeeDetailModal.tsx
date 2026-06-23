import { FC, useMemo, useState } from "react";
import { Modal, Badge, Card, Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/UI";
import { useAttendanceStore } from "@/store/attendanceStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { useEmployeeStore } from "@/store/employeeStore";
import { useProfileStore } from "@/store/profileStore";
import { User } from "@/types";
import {
  User as UserIcon, Mail, Phone, Building2, Briefcase, Calendar,
  Clock, MapPin, Users, ArrowDownCircle, ArrowUpCircle, Home,
  FileText, TrendingUp, Award, CalendarDays, Hash,
  UserCircle, Shield, CheckCircle, AlertCircle,
  Cake, Timer, Building, GraduationCap, Download,
  FolderOpen, Wrench,
} from "lucide-react";

interface EmployeeDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: User | null;
  viewerRole?: "admin" | "manager" | "employee";
}

export const EmployeeDetailModal: FC<EmployeeDetailModalProps> = ({
  isOpen,
  onClose,
  employee,
  viewerRole = "admin",
}) => {
  const isManagerView = viewerRole === "manager";
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const employees = useEmployeeStore((s) => s.employees);
  const profileStore = useProfileStore();
  const [activeTab, setActiveTab] = useState("overview");

  // Get attendance data
  const attendanceData = useMemo(() => {
    if (!employee) return null;
    const monthSummaries = attStore.getMonthSummaries(employee.employeeId);
    const todaySummary = attStore.getDailySummary(employee.employeeId, new Date().toISOString().split("T")[0]);
    const weekSummaries = attStore.getWeekSummaries(employee.employeeId);

    const totalHours = monthSummaries.reduce((s, d) => s + d.totalHours, 0);
    const workDays = monthSummaries.filter((d) => d.entries.length > 0).length;
    const wfhDays = monthSummaries.filter((d) => d.isWfh).length;
    const avgHours = workDays > 0 ? totalHours / workDays : 0;
    const lateCheckIns = monthSummaries.filter((d) => d.firstIn && d.firstIn > "09:30").length;

    return {
      todaySummary,
      weekSummaries,
      monthSummaries,
      monthStats: { totalHours, workDays, wfhDays, avgHours, lateCheckIns },
    };
  }, [employee, attStore]);

  // Get leave data
  const leaveData = useMemo(() => {
    if (!employee) return null;
    const allLeaves = leaveStore.getAllLeaves().filter((l) => l.employeeId === employee.employeeId);
    const balances = leaveStore.getBalances(employee.employeeId, employee.status, employee.organizationExperience || 0);
    const approvedLeaves = allLeaves.filter((l) => l.status === "approved");
    const totalUsedDays = approvedLeaves.reduce((s, l) => s + l.days, 0);
    const recentLeaves = allLeaves.slice(0, 5);

    return { allLeaves, balances, totalUsedDays, recentLeaves };
  }, [employee, leaveStore]);

  // Get direct reports
  const directReports = useMemo(() => {
    if (!employee) return [];
    return employees.filter((e) => e.reportingManager === employee.name);
  }, [employee, employees]);

  // Get profile data
  const profileData = useMemo(() => {
    if (!employee) return { education: [], skills: [], documents: [] };
    return {
      education: profileStore.getEducation(employee.employeeId),
      skills: profileStore.getSkills(employee.employeeId),
      documents: profileStore.getDocuments(employee.employeeId),
    };
  }, [employee, profileStore]);

  if (!isOpen || !employee) return null;

  const initials = employee.name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  const statusColors: Record<string, string> = {
    active: "bg-teal-500",
    inactive: "bg-gray-400",
    on_leave: "bg-amber-500",
    probation: "bg-blue-500",
    permanent: "bg-emerald-500",
    Trainee: "bg-purple-500",
  };

  const statusLabels: Record<string, string> = {
    active: "Active",
    inactive: "Inactive",
    on_leave: "On Leave",
    probation: "Probation",
    permanent: "Permanent",
    Trainee: "Trainee",
  };

  const calculateTenure = (joinDate: string) => {
    const join = new Date(joinDate);
    const now = new Date();
    const years = now.getFullYear() - join.getFullYear();
    const months = now.getMonth() - join.getMonth();
    const totalMonths = years * 12 + months;
    if (totalMonths < 12) return `${totalMonths} months`;
    const y = Math.floor(totalMonths / 12);
    const m = totalMonths % 12;
    return m > 0 ? `${y}y ${m}m` : `${y} year${y > 1 ? "s" : ""}`;
  };

  // ═══════════════════════════════════════════════════════════════════
  // MANAGER VIEW - Zoho-style sidebar layout
  // ═══════════════════════════════════════════════════════════════════
  if (isManagerView) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="" size="3xl">
        <div className="flex -mx-6 -mt-5 -mb-6 min-h-[520px]">
          {/* LEFT SIDEBAR */}
          <div className="w-56 bg-gray-50 dark:bg-dark-800 border-r border-gray-200 dark:border-dark-600 p-5 flex flex-col">
            {/* Profile Header */}
            <div className="text-center mb-5">
              <div className="relative inline-block">
                {employee.avatar ? (
                  <img src={employee.avatar} alt={employee.name} className="w-16 h-16 rounded-full object-cover mx-auto ring-3 ring-white dark:ring-dark-700 shadow" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center text-xl font-bold text-white mx-auto ring-3 ring-white dark:ring-dark-700 shadow">
                    {initials}
                  </div>
                )}
                <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-dark-700 ${statusColors[employee.status] || "bg-gray-400"}`} />
              </div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mt-3">{employee.name}</h2>
              <p className="text-xs text-gray-500 mt-0.5">{employee.designation}</p>
              <Badge
                variant={employee.status === "active" || employee.status === "permanent" ? "success" : "warning"}
                size="sm"
                className="mt-2"
              >
                {statusLabels[employee.status] || employee.status}
              </Badge>
            </div>

            {/* Contact Info */}
            <div className="space-y-2.5 text-xs border-t border-gray-200 dark:border-dark-600 pt-4">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <a href={`mailto:${employee.email}`} className="text-primary-600 hover:underline truncate text-xs">{employee.email}</a>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Phone className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span>{employee.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Building2 className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span>{employee.department}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span>{employee.office}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-auto pt-4 border-t border-gray-200 dark:border-dark-600">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center p-2 bg-white dark:bg-dark-700 rounded-lg">
                  <p className="text-base font-bold text-primary-600">{attendanceData?.monthStats.workDays || 0}</p>
                  <p className="text-[9px] text-gray-500">Work Days</p>
                </div>
                <div className="text-center p-2 bg-white dark:bg-dark-700 rounded-lg">
                  <p className="text-base font-bold text-teal-600">{attendanceData?.monthStats.avgHours.toFixed(1) || 0}h</p>
                  <p className="text-[9px] text-gray-500">Avg/Day</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CONTENT */}
          <div className="flex-1 p-5 overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="skills">Skills</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
              </TabsList>

              {/* OVERVIEW TAB */}
              <TabsContent value="overview">
                <div className="space-y-5">
                  {/* Work Details */}
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      Work Information
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Employee ID</p>
                        <p className="text-gray-900 dark:text-white font-medium">{employee.employeeId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Team</p>
                        <p className="text-gray-900 dark:text-white">{employee.team || employee.group || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Reports To</p>
                        <p className="text-gray-900 dark:text-white">{employee.reportingManager || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Join Date</p>
                        <p className="text-gray-900 dark:text-white">{employee.joinDate}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Tenure</p>
                        <p className="text-gray-900 dark:text-white">{calculateTenure(employee.joinDate)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Experience</p>
                        <p className="text-gray-900 dark:text-white">{employee.yearsOfExperience || 0} years</p>
                      </div>
                    </div>
                  </Card>

                  {/* This Month Stats */}
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-gray-400" />
                      This Month
                    </h3>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="text-center p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <p className="text-lg font-bold text-teal-600">{attendanceData?.monthStats.workDays || 0}</p>
                        <p className="text-[10px] text-teal-600/70">Work Days</p>
                      </div>
                      <div className="text-center p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                        <p className="text-lg font-bold text-primary-600">{attendanceData?.monthStats.avgHours.toFixed(1) || 0}h</p>
                        <p className="text-[10px] text-primary-600/70">Avg Hours</p>
                      </div>
                      <div className="text-center p-3 bg-sky-50 dark:bg-sky-900/20 rounded-lg">
                        <p className="text-lg font-bold text-sky-600">{attendanceData?.monthStats.wfhDays || 0}</p>
                        <p className="text-[10px] text-sky-600/70">WFH Days</p>
                      </div>
                      <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                        <p className="text-lg font-bold text-amber-600">{attendanceData?.monthStats.lateCheckIns || 0}</p>
                        <p className="text-[10px] text-amber-600/70">Late Days</p>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              {/* SKILLS TAB */}
              <TabsContent value="skills">
                <div className="space-y-5">
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-gray-400" />
                      Skills ({profileData.skills.length})
                    </h3>
                    {profileData.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profileData.skills.map((skill) => (
                          <span key={skill.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-full">
                            {skill.name}
                            <span className="text-xs text-gray-500">• {skill.level}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No skills added</p>
                    )}
                  </Card>

                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-gray-400" />
                      Education ({profileData.education.length})
                    </h3>
                    {profileData.education.length > 0 ? (
                      <div className="space-y-3">
                        {profileData.education.map((edu) => (
                          <div key={edu.id} className="flex gap-3 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                            <GraduationCap className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white text-sm">{edu.course}</p>
                              {edu.specialization && <p className="text-xs text-gray-500">{edu.specialization}</p>}
                              <p className="text-xs text-gray-400 mt-1">
                                {edu.from && edu.to ? `${edu.from} - ${edu.to}` : ""}
                                {edu.cgpa && ` • CGPA: ${edu.cgpa}`}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No education details</p>
                    )}
                  </Card>
                </div>
              </TabsContent>

              {/* ATTENDANCE TAB */}
              <TabsContent value="attendance">
                <div className="space-y-5">
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      Today's Attendance
                    </h3>
                    {attendanceData?.todaySummary.entries.length ? (
                      <div className="grid grid-cols-4 gap-3">
                        <div className="text-center p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                          <ArrowDownCircle className="h-4 w-4 text-teal-600 mx-auto mb-1" />
                          <p className="text-[10px] text-teal-600/70">First IN</p>
                          <p className="text-sm font-bold text-teal-600">{attendanceData.todaySummary.firstIn || "--:--"}</p>
                        </div>
                        <div className="text-center p-3 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                          <ArrowUpCircle className="h-4 w-4 text-rose-600 mx-auto mb-1" />
                          <p className="text-[10px] text-rose-600/70">Last OUT</p>
                          <p className="text-sm font-bold text-rose-600">{attendanceData.todaySummary.lastOut || "--:--"}</p>
                        </div>
                        <div className="text-center p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                          <Clock className="h-4 w-4 text-primary-600 mx-auto mb-1" />
                          <p className="text-[10px] text-primary-600/70">Hours</p>
                          <p className="text-sm font-bold text-primary-600">{attendanceData.todaySummary.totalHours.toFixed(1)}h</p>
                        </div>
                        <div className="text-center p-3 bg-sky-50 dark:bg-sky-900/20 rounded-lg">
                          <Home className="h-4 w-4 text-sky-600 mx-auto mb-1" />
                          <p className="text-[10px] text-sky-600/70">Location</p>
                          <p className="text-sm font-bold text-sky-600">{attendanceData.todaySummary.isWfh ? "WFH" : "Office"}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        <Clock className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">No attendance today</p>
                      </div>
                    )}
                  </Card>

                  <Card className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                      This Week
                    </h3>
                    <div className="grid grid-cols-7 gap-2">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => {
                        const weekData = attendanceData?.weekSummaries[i];
                        const hasData = weekData && weekData.entries.length > 0;
                        return (
                          <div key={day} className={`text-center p-2 rounded-lg ${hasData ? "bg-teal-50 dark:bg-teal-900/20" : "bg-gray-50 dark:bg-dark-700"}`}>
                            <p className="text-[10px] text-gray-500 mb-1">{day}</p>
                            <p className={`text-xs font-semibold ${hasData ? "text-teal-600" : "text-gray-300"}`}>
                              {hasData ? `${weekData.totalHours.toFixed(1)}h` : "—"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </Modal>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // ADMIN VIEW - Full detailed view
  // ═══════════════════════════════════════════════════════════════════
  const InfoRow: FC<{ icon: React.ReactNode; label: string; value: string | React.ReactNode; highlight?: boolean }> = ({ icon, label, value, highlight }) => (
    <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 dark:border-dark-700/50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</p>
        <p className={`text-sm font-medium mt-0.5 ${highlight ? "text-primary-600 dark:text-primary-400" : "text-gray-900 dark:text-white"}`}>
          {value || <span className="text-gray-400 italic">Not provided</span>}
        </p>
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="full">
      <div className="space-y-6 -mt-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-teal-600 -mx-6 -mt-5 px-6 py-6 rounded-t-2xl">
          <div className="flex items-start gap-6">
            <div className="relative">
              {employee.avatar ? (
                <img src={employee.avatar} alt={employee.name} className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-white/20" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold text-white shadow-lg border-4 border-white/20">
                  {initials}
                </div>
              )}
              <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-3 border-white ${statusColors[employee.status] || "bg-gray-400"} shadow-md`} />
            </div>

            <div className="flex-1 text-white">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold">{employee.name}</h2>
                <Badge variant={employee.role === "admin" ? "primary" : "neutral"} size="md" className="bg-white/20 text-white border-0">
                  {employee.role === "admin" ? "Administrator" : "Employee"}
                </Badge>
              </div>
              <p className="text-primary-100 text-lg">{employee.designation}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-primary-100">
                <span className="flex items-center gap-1.5"><Hash className="h-4 w-4" />{employee.employeeId}</span>
                <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{employee.department}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{employee.office}</span>
                <span className="flex items-center gap-1.5"><Timer className="h-4 w-4" />{calculateTenure(employee.joinDate)} tenure</span>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="text-center px-5 py-3 rounded-xl bg-white/10 backdrop-blur-sm">
                <p className="text-2xl font-bold text-white">{attendanceData?.monthStats.workDays || 0}</p>
                <p className="text-[10px] text-primary-100 mt-0.5">Work Days</p>
              </div>
              <div className="text-center px-5 py-3 rounded-xl bg-white/10 backdrop-blur-sm">
                <p className="text-2xl font-bold text-white">{attendanceData?.monthStats.avgHours.toFixed(1) || 0}h</p>
                <p className="text-[10px] text-primary-100 mt-0.5">Avg/Day</p>
              </div>
              <div className="text-center px-5 py-3 rounded-xl bg-white/10 backdrop-blur-sm">
                <p className="text-2xl font-bold text-white">{leaveData?.totalUsedDays || 0}</p>
                <p className="text-[10px] text-primary-100 mt-0.5">Leaves Used</p>
              </div>
              <div className="text-center px-5 py-3 rounded-xl bg-white/10 backdrop-blur-sm">
                <p className="text-2xl font-bold text-white">{directReports.length}</p>
                <p className="text-[10px] text-primary-100 mt-0.5">Reportees</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Banner */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${statusColors[employee.status]}`} />
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{statusLabels[employee.status] || employee.status}</span>
          </div>
          {employee.isTrainee && <Badge variant="info" size="sm" dot>Trainee</Badge>}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-gray-500">Profile:</span>
            {employee.profileCompletionStatus === "complete" ? (
              <Badge variant="success" size="sm"><CheckCircle className="h-3 w-3 mr-1" /> Complete</Badge>
            ) : (
              <Badge variant="warning" size="sm"><AlertCircle className="h-3 w-3 mr-1" /> Incomplete</Badge>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full max-w-3xl">
            <TabsTrigger value="overview">Profile</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="leaves">Leaves</TabsTrigger>
            <TabsTrigger value="documents">Documents ({profileData.documents.length})</TabsTrigger>
            {directReports.length > 0 && <TabsTrigger value="team">Team ({directReports.length})</TabsTrigger>}
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-3 gap-6">
              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-dark-700">
                  <div className="p-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30"><UserCircle className="h-4 w-4 text-primary-600" /></div>
                  Personal Information
                </h4>
                <div className="space-y-1">
                  <InfoRow icon={<UserIcon className="h-4 w-4 text-gray-500" />} label="Full Name" value={employee.name} />
                  <InfoRow icon={<Mail className="h-4 w-4 text-gray-500" />} label="Email" value={employee.email} highlight />
                  <InfoRow icon={<Phone className="h-4 w-4 text-gray-500" />} label="Phone" value={employee.phone} />
                  <InfoRow icon={<Cake className="h-4 w-4 text-gray-500" />} label="Date of Birth" value={employee.dateOfBirth} />
                  <InfoRow icon={<MapPin className="h-4 w-4 text-gray-500" />} label="Address" value={employee.address} />
                </div>
              </Card>

              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-dark-700">
                  <div className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-900/30"><Briefcase className="h-4 w-4 text-teal-600" /></div>
                  Employment Details
                </h4>
                <div className="space-y-1">
                  <InfoRow icon={<Hash className="h-4 w-4 text-gray-500" />} label="Employee ID" value={employee.employeeId} highlight />
                  <InfoRow icon={<Briefcase className="h-4 w-4 text-gray-500" />} label="Designation" value={employee.designation} />
                  <InfoRow icon={<Building2 className="h-4 w-4 text-gray-500" />} label="Department" value={employee.department} />
                  <InfoRow icon={<Users className="h-4 w-4 text-gray-500" />} label="Team" value={employee.team} />
                  <InfoRow icon={<Shield className="h-4 w-4 text-gray-500" />} label="Role" value={
                    <Badge variant={employee.role === "admin" ? "primary" : "neutral"} size="sm">{employee.role === "admin" ? "Admin" : "Employee"}</Badge>
                  } />
                </div>
              </Card>

              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-dark-700">
                  <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30"><Building className="h-4 w-4 text-amber-600" /></div>
                  Organization
                </h4>
                <div className="space-y-1">
                  <InfoRow icon={<MapPin className="h-4 w-4 text-gray-500" />} label="Office" value={employee.office} />
                  <InfoRow icon={<Users className="h-4 w-4 text-gray-500" />} label="Reports To" value={employee.reportingManager} highlight />
                  <InfoRow icon={<Calendar className="h-4 w-4 text-gray-500" />} label="Join Date" value={employee.joinDate} />
                  <InfoRow icon={<Timer className="h-4 w-4 text-gray-500" />} label="Tenure" value={calculateTenure(employee.joinDate)} />
                  <InfoRow icon={<Award className="h-4 w-4 text-gray-500" />} label="Experience" value={`${employee.yearsOfExperience} years`} />
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance">
            <div className="grid grid-cols-3 gap-6">
              <Card className="p-5 col-span-2">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Today's Attendance</h4>
                {attendanceData?.todaySummary.entries.length ? (
                  <div className="grid grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-center">
                      <ArrowDownCircle className="h-6 w-6 text-teal-600 mx-auto mb-1" />
                      <p className="text-[10px] text-teal-600/70">First IN</p>
                      <p className="text-xl font-bold text-teal-600">{attendanceData.todaySummary.firstIn || "--:--"}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-center">
                      <ArrowUpCircle className="h-6 w-6 text-rose-600 mx-auto mb-1" />
                      <p className="text-[10px] text-rose-600/70">Last OUT</p>
                      <p className="text-xl font-bold text-rose-600">{attendanceData.todaySummary.lastOut || "--:--"}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-center">
                      <Clock className="h-6 w-6 text-primary-600 mx-auto mb-1" />
                      <p className="text-[10px] text-primary-600/70">Total Hours</p>
                      <p className="text-xl font-bold text-primary-600">{attendanceData.todaySummary.totalHours.toFixed(1)}h</p>
                    </div>
                    <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-900/20 text-center">
                      <Home className="h-6 w-6 text-sky-600 mx-auto mb-1" />
                      <p className="text-[10px] text-sky-600/70">Location</p>
                      <p className="text-lg font-bold text-sky-600">{attendanceData.todaySummary.isWfh ? "WFH" : "Office"}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                    <p>No attendance today</p>
                  </div>
                )}
              </Card>

              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">This Month</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Work Days</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{attendanceData?.monthStats.workDays || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Avg Hours/Day</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{attendanceData?.monthStats.avgHours.toFixed(1) || 0}h</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">WFH Days</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{attendanceData?.monthStats.wfhDays || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Late Check-ins</span>
                    <span className="font-semibold text-amber-600">{attendanceData?.monthStats.lateCheckIns || 0}</span>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Leaves Tab */}
          <TabsContent value="leaves">
            <div className="grid grid-cols-3 gap-6">
              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Leave Balance</h4>
                <div className="space-y-3">
                  {leaveData?.balances.map((bal) => (
                    <div key={bal.type} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-dark-700">
                      <span className="text-sm text-gray-700 dark:text-gray-300">{LEAVE_TYPE_INFO[bal.type]?.label || bal.type}</span>
                      <div className="text-right">
                        <span className="font-semibold text-gray-900 dark:text-white">{bal.remainingDays}</span>
                        <span className="text-xs text-gray-400 ml-1">/ {bal.totalDays}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5 col-span-2">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Recent Leave Requests</h4>
                {leaveData?.recentLeaves.length ? (
                  <div className="space-y-3">
                    {leaveData.recentLeaves.map((leave) => (
                      <div key={leave.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-dark-700">
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{LEAVE_TYPE_INFO[leave.type]?.label || leave.type}</p>
                          <p className="text-xs text-gray-500">{leave.startDate} - {leave.endDate}</p>
                        </div>
                        <Badge variant={leave.status === "approved" ? "success" : leave.status === "pending" ? "warning" : "danger"} size="sm">
                          {leave.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-8">No leave requests</p>
                )}
              </Card>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents">
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-gray-400" />
                Documents ({profileData.documents.length})
              </h4>
              {profileData.documents.length > 0 ? (
                <div className="grid grid-cols-3 gap-4">
                  {profileData.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-dark-700">
                      <FileText className="h-8 w-8 text-primary-500" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{doc.documentName}</p>
                        <p className="text-xs text-gray-500">{doc.fileType || doc.fileName}</p>
                      </div>
                      {doc.fileData && (
                        <a href={doc.fileData} download={doc.fileName} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-dark-500">
                          <Download className="h-4 w-4 text-gray-400" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No documents uploaded</p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Team Tab */}
          {directReports.length > 0 && (
            <TabsContent value="team">
              <Card className="p-5">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  Direct Reports ({directReports.length})
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {directReports.map((report) => (
                    <div key={report.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-dark-700">
                      {report.avatar ? (
                        <img src={report.avatar} alt={report.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-sm font-semibold text-primary-700 dark:text-primary-300">
                          {report.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{report.name}</p>
                        <p className="text-xs text-gray-500">{report.designation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </Modal>
  );
};

export default EmployeeDetailModal;
