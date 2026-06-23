import { FC, useState, useRef } from "react";
import { Card, Badge, Button, Input, Select } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import { useEmployeeStore } from "@/store/employeeStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useProfileStore, SkillEntry } from "@/store/profileStore";
import {
  User as UserIcon,
  Mail,
  Phone,
  Building2,
  Calendar,
  Clock,
  Shield,
  MapPin,
  Briefcase,
  Send,
  CheckCircle,
  Users,
  Globe,
  GraduationCap,
  Wrench,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
  Home,
  Cake,
  Star,
  LogOut,
} from "lucide-react";

const Profile: FC = () => {
  const { user } = useAuthStore();
  const employeeStore = useEmployeeStore();
  const { addNotification } = useNotificationStore();
  const profileStore = useProfileStore();
  const [editRequested, setEditRequested] = useState(false);

  // Get full employee data from store
  const employeeData = employeeStore.getEmployeeByEmail(user?.email || "");
  const empId = employeeData?.employeeId || "";

  // Shared store data
  const educationList = profileStore.getEducation(empId);
  const skillsList = profileStore.getSkills(empId);
  const documentsList = profileStore.getDocuments(empId);
  const appraisalsList = profileStore.getAppraisals(empId);
  const exitProcess = profileStore.getExitProcess(empId);

  // ── Form state ──
  const [eduForm, setEduForm] = useState({
    course: "",
    specialization: "",
    cgpa: "",
    from: "",
    to: "",
  });
  const [skillForm, setSkillForm] = useState({ name: "", level: "beginner" as SkillEntry["level"] });
  const [docForm, setDocForm] = useState({ documentName: "", fileName: "", fileData: "", fileType: "" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user || !employeeData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No profile data available.</p>
      </div>
    );
  }

  const handleRequestEdit = () => {
    setEditRequested(true);
    addNotification({
      title: "Edit Request Sent",
      message: "Your profile edit request has been sent to HR/Admin for review.",
      type: "info",
    });
  };

  // ── Education handlers ──
  const addEducation = () => {
    if (!eduForm.course.trim()) return;
    profileStore.addEducation(empId, {
      course: eduForm.course,
      specialization: eduForm.specialization,
      cgpa: eduForm.cgpa,
      from: eduForm.from,
      to: eduForm.to,
    });
    setEduForm({ course: "", specialization: "", cgpa: "", from: "", to: "" });
  };

  // ── Skill handlers ──
  const addSkill = () => {
    if (!skillForm.name.trim()) return;
    profileStore.addSkill(empId, { name: skillForm.name, level: skillForm.level });
    setSkillForm({ name: "", level: "beginner" });
  };

  // ── Document handlers ──
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setDocForm((prev) => ({
          ...prev,
          fileName: file.name,
          fileData: reader.result as string,
          fileType: file.type,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addDocument = () => {
    if (!docForm.documentName.trim() || !docForm.fileName.trim()) return;
    profileStore.addDocument(empId, {
      documentName: docForm.documentName,
      fileName: docForm.fileName,
      fileData: docForm.fileData,
      fileType: docForm.fileType,
      uploadDate: new Date().toISOString().split("T")[0],
    });
    setDocForm({ documentName: "", fileName: "", fileData: "", fileType: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Helper ──
  const infoItem = (icon: React.ReactNode, label: string, value: string | undefined) => (
    <div className="flex items-start gap-3 py-3 border-b border-gray-50 dark:border-dark-700/50 last:border-0">
      <div className="mt-0.5 text-gray-400 dark:text-gray-500">{icon}</div>
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{value || "—"}</p>
      </div>
    </div>
  );

  const statusColor: Record<string, "success" | "info" | "warning" | "primary"> = {
    permanent: "success",
    probation: "warning",
    Trainee: "info",
  };

  const levelColors: Record<string, "info" | "primary" | "warning" | "success"> = {
    beginner: "info",
    intermediate: "primary",
    advanced: "warning",
    expert: "success",
  };

  const joinDate = employeeData.joinDate ? new Date(employeeData.joinDate) : null;
  const orgExperience = joinDate
    ? (Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25) * 10) / 10) + " years"
    : "—";

  return (
    <div className="space-y-6">
      {/* ────── Header ────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Your profile information is managed by Admin/HR
          </p>
        </div>
        <div>
          {editRequested ? (
            <Button variant="secondary" disabled>
              <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
              Request Sent to HR
            </Button>
          ) : (
            <Button variant="secondary" onClick={handleRequestEdit}>
              <Send className="h-4 w-4 mr-2" />
              Request Profile Edit
            </Button>
          )}
        </div>
      </div>

      {/* ────── Profile Header Card ────── */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-8">
          <div className="flex items-center gap-5">
            {employeeData.avatar ? (
              <img
                src={employeeData.avatar}
                alt={employeeData.name}
                className="h-20 w-20 rounded-2xl object-cover ring-4 ring-white/20"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-white/20 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {employeeData.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </span>
              </div>
            )}
            <div className="text-white">
              <h2 className="text-xl font-bold">{employeeData.name}</h2>
              <p className="text-primary-100 text-sm">{employeeData.designation}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant={statusColor[employeeData.status] || "info"}>
                  {employeeData.status.replace(/_/g, " ")}
                </Badge>
                <span className="text-primary-200 text-xs font-mono">{employeeData.employeeId}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 1 — Personal Details ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <UserIcon className="h-4 w-4 text-primary-500" />
          Personal Details
        </h3>
        <p className="text-xs text-gray-500 mb-4">Managed by HR/Admin</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <div>
            {infoItem(<UserIcon className="h-4 w-4" />, "Full Name", employeeData.name)}
            {infoItem(<Phone className="h-4 w-4" />, "Personal Mobile Number", employeeData.phone)}
            {infoItem(<Phone className="h-4 w-4" />, "Alternate Mobile Number", employeeData.alternatePhone)}
            {infoItem(<Mail className="h-4 w-4" />, "Organization Email", employeeData.email)}
          </div>
          <div>
            {infoItem(<Mail className="h-4 w-4" />, "Personal Email", employeeData.personalEmail)}
            {infoItem(<Cake className="h-4 w-4" />, "Date of Birth", employeeData.dateOfBirth)}
            {infoItem(<Home className="h-4 w-4" />, "Address", employeeData.address)}
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 2 — Employee Details ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-primary-500" />
          Employee Details
        </h3>
        <p className="text-xs text-gray-500 mb-4">Managed by HR/Admin</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <div>
            {infoItem(<Shield className="h-4 w-4" />, "Employee ID", employeeData.employeeId)}
            {infoItem(<Building2 className="h-4 w-4" />, "Department", employeeData.department)}
            {infoItem(<Users className="h-4 w-4" />, "Group", employeeData.group)}
            {infoItem(<MapPin className="h-4 w-4" />, "Office", employeeData.office)}
            {infoItem(<Briefcase className="h-4 w-4" />, "Designation", employeeData.designation)}
            {infoItem(<Users className="h-4 w-4" />, "Team", employeeData.team)}
            {infoItem(<UserIcon className="h-4 w-4" />, "Reporting Manager", employeeData.reportingManager)}
            {infoItem(<UserIcon className="h-4 w-4" />, "Line Manager", employeeData.lineManager)}
          </div>
          <div>
            {infoItem(<Calendar className="h-4 w-4" />, "Joining Date", employeeData.joinDate)}
            {infoItem(<Clock className="h-4 w-4" />, "Shift", employeeData.shiftId || "General")}
            {infoItem(<Shield className="h-4 w-4" />, "Employment Status", employeeData.status.replace(/_/g, " "))}
            {infoItem(<Calendar className="h-4 w-4" />, "Probation End Date", employeeData.probationEndDate)}
            {infoItem(<Globe className="h-4 w-4" />, "Working Zone", employeeData.timeZone || "IST (Asia/Kolkata)")}
            {infoItem(<Clock className="h-4 w-4" />, "Total Experience", `${employeeData.yearsOfExperience || 0} years`)}
            {infoItem(<Clock className="h-4 w-4" />, "Experience with Organization", orgExperience)}
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 3 — Education Details ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-primary-500" />
          Education Details
        </h3>
        <p className="text-xs text-gray-500 mb-4">Add your educational qualifications</p>

        {educationList.length > 0 && (
          <div className="space-y-3 mb-6">
            {educationList.map((edu) => (
              <div key={edu.id} className="flex items-start justify-between gap-4 p-4 rounded-lg bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Course</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{edu.course}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Specialization</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{edu.specialization || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">CGPA</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{edu.cgpa || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{edu.from || "—"} to {edu.to || "—"}</p>
                  </div>
                </div>
                <button onClick={() => profileStore.removeEducation(empId, edu.id)} className="text-gray-400 hover:text-rose-500 transition-colors p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700/30">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-3">Add Education</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <Input label="Course" placeholder="e.g. B.Tech, MBA" value={eduForm.course} onChange={(e) => setEduForm((f) => ({ ...f, course: e.target.value }))} />
            <Input label="Specialization" placeholder="e.g. Computer Science" value={eduForm.specialization} onChange={(e) => setEduForm((f) => ({ ...f, specialization: e.target.value }))} />
            <Input label="CGPA" placeholder="e.g. 8.5" value={eduForm.cgpa} onChange={(e) => setEduForm((f) => ({ ...f, cgpa: e.target.value }))} />
            <Input label="From" type="month" value={eduForm.from} onChange={(e) => setEduForm((f) => ({ ...f, from: e.target.value }))} />
            <Input label="To" type="month" value={eduForm.to} onChange={(e) => setEduForm((f) => ({ ...f, to: e.target.value }))} />
            <div className="flex items-end">
              <Button variant="primary" size="md" onClick={addEducation}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 4 — Skill Configuration ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-primary-500" />
          Skill Configuration
        </h3>
        <p className="text-xs text-gray-500 mb-4">Add and manage your skills</p>

        {skillsList.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {skillsList.map((skill) => (
              <div key={skill.id} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
                <span className="text-sm font-medium text-gray-900 dark:text-white">{skill.name}</span>
                <Badge variant={levelColors[skill.level]} size="sm">{skill.level}</Badge>
                <button onClick={() => profileStore.removeSkill(empId, skill.id)} className="text-gray-400 hover:text-rose-500 transition-colors ml-1">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700/30">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-3">Add Skill</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <Input label="Skill Name" placeholder="e.g. React, Python, AWS" value={skillForm.name} onChange={(e) => setSkillForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="min-w-[180px]">
              <Select label="Level" value={skillForm.level} onChange={(val) => setSkillForm((f) => ({ ...f, level: val as SkillEntry["level"] }))} options={[
                { value: "beginner", label: "Beginner" },
                { value: "intermediate", label: "Intermediate" },
                { value: "advanced", label: "Advanced" },
                { value: "expert", label: "Expert" },
              ]} />
            </div>
            <Button variant="primary" size="md" onClick={addSkill}>
              <Plus className="h-4 w-4 mr-1" /> Add Skill
            </Button>
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 5 — Documents ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary-500" />
          Documents
        </h3>
        <p className="text-xs text-gray-500 mb-4">Upload and manage your documents</p>

        {documentsList.length > 0 && (
          <div className="space-y-3 mb-6">
            {documentsList.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between gap-4 p-4 rounded-lg bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50">
                    <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{doc.documentName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{doc.fileName} &middot; Uploaded on {doc.uploadDate}</p>
                  </div>
                </div>
                <button onClick={() => profileStore.removeDocument(empId, doc.id)} className="text-gray-400 hover:text-rose-500 transition-colors p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700/30">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-3">Upload Document</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <Input label="Document Name" placeholder="e.g. Aadhar Card, PAN Card" value={docForm.documentName} onChange={(e) => setDocForm((f) => ({ ...f, documentName: e.target.value }))} />
            </div>
            <div className="min-w-[220px]">
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 block">Select File</label>
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                <button onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 px-3.5 py-2 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors duration-150">
                  <Upload className="h-4 w-4" />
                  {docForm.fileName ? docForm.fileName : "Choose file"}
                </button>
              </div>
            </div>
            <Button variant="primary" size="md" onClick={addDocument}>
              <Plus className="h-4 w-4 mr-1" /> Add Document
            </Button>
          </div>
        </div>
      </Card>

      {/* ═══ SECTION 6 — Appraisal Details ═══ */}
      <Card>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <Star className="h-4 w-4 text-primary-500" />
          Appraisal Details
        </h3>
        <p className="text-xs text-gray-500 mb-4">Annual performance appraisals (managed by HR)</p>

        {appraisalsList.length > 0 ? (
          <div className="space-y-3">
            {appraisalsList.map((apr) => {
              const ratingColors: Record<string, "danger" | "warning" | "primary" | "success"> = {
                poor: "danger", average: "warning", good: "primary", excellent: "success",
              };
              return (
                <div key={apr.id} className="flex items-start justify-between gap-4 p-4 rounded-lg bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Year</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{apr.year}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
                      <Badge variant={ratingColors[apr.rating] || "neutral"} size="sm">{apr.rating}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Reviewer</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{apr.reviewer}</p>
                    </div>
                  </div>
                  {apr.comments && (
                    <p className="text-xs text-gray-500 italic max-w-[200px] truncate" title={apr.comments}>"{apr.comments}"</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center">
            <Star className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No appraisal records yet</p>
          </div>
        )}
      </Card>

      {/* ═══ SECTION 7 — Exit Process ═══ */}
      {exitProcess && (
        <Card className="border border-rose-200 dark:border-rose-800">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <LogOut className="h-4 w-4 text-rose-500" />
            Exit / Separation Details
          </h3>
          <p className="text-xs text-gray-500 mb-4">Managed by HR</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {infoItem(<Calendar className="h-4 w-4" />, "Notice Given Date", exitProcess.noticeGivenDate)}
            {infoItem(<Calendar className="h-4 w-4" />, "Last Working Day", exitProcess.lastWorkingDay)}
            {infoItem(<FileText className="h-4 w-4" />, "Reason", exitProcess.reason)}
            {infoItem(
              <Shield className="h-4 w-4" />,
              "Clearance Status",
              exitProcess.clearanceStatus ? exitProcess.clearanceStatus.charAt(0).toUpperCase() + exitProcess.clearanceStatus.slice(1) : undefined
            )}
          </div>
        </Card>
      )}

      {/* ────── Notice ────── */}
      <Card className="border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10 p-4">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Profile data is read-only</p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
              Personal and employment details are managed by Admin/HR. If you need any changes, please click "Request Profile Edit" to send a request to HR. You can manage your Education, Skills, and Documents directly.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Profile;
