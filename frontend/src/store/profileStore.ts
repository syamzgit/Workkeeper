import { create } from "zustand";

// ── Shared types ──
export interface EducationEntry {
  id: string;
  course: string;
  specialization: string;
  cgpa: string;
  from: string;
  to: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  level: "beginner" | "intermediate" | "advanced" | "expert";
}

export interface DocumentEntry {
  id: string;
  documentName: string;
  fileName: string;
  fileData?: string; // base64 data URL for view/download
  fileType?: string; // MIME type
  uploadDate: string;
}

export interface AppraisalEntry {
  id: string;
  year: number;
  rating: "poor" | "average" | "good" | "excellent";
  comments: string;
  reviewer: string;
}

export interface ExitProcess {
  noticeGivenDate?: string;
  lastWorkingDay?: string;
  reason?: string;
  clearanceStatus?: "pending" | "completed";
}

interface EmployeeProfileData {
  education: EducationEntry[];
  skills: SkillEntry[];
  documents: DocumentEntry[];
  appraisals: AppraisalEntry[];
  exitProcess?: ExitProcess;
}

interface ProfileStore {
  // Data keyed by employeeId
  profiles: Record<string, EmployeeProfileData>;

  // Education
  getEducation: (employeeId: string) => EducationEntry[];
  addEducation: (employeeId: string, entry: Omit<EducationEntry, "id">) => void;
  removeEducation: (employeeId: string, entryId: string) => void;

  // Skills
  getSkills: (employeeId: string) => SkillEntry[];
  addSkill: (employeeId: string, entry: Omit<SkillEntry, "id">) => void;
  removeSkill: (employeeId: string, entryId: string) => void;

  // Documents
  getDocuments: (employeeId: string) => DocumentEntry[];
  addDocument: (employeeId: string, entry: Omit<DocumentEntry, "id">) => void;
  removeDocument: (employeeId: string, entryId: string) => void;

  // Appraisals
  getAppraisals: (employeeId: string) => AppraisalEntry[];
  addAppraisal: (employeeId: string, entry: Omit<AppraisalEntry, "id">) => void;
  removeAppraisal: (employeeId: string, entryId: string) => void;

  // Exit Process
  getExitProcess: (employeeId: string) => ExitProcess | undefined;
  setExitProcess: (employeeId: string, data: ExitProcess) => void;
}

function genId(prefix: string): string {
  return prefix + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
}

function ensureProfile(
  profiles: Record<string, EmployeeProfileData>,
  employeeId: string
): EmployeeProfileData {
  return profiles[employeeId] || { education: [], skills: [], documents: [], appraisals: [] };
}

// Seed some demo data for existing employees
const seedProfiles: Record<string, EmployeeProfileData> = {
  EMP001: {
    education: [
      {
        id: "edu_seed_1",
        course: "B.Tech Computer Science",
        specialization: "Software Engineering",
        cgpa: "8.5",
        from: "2015-06",
        to: "2019-06",
      },
    ],
    skills: [
      { id: "skill_seed_1", name: "React", level: "advanced" },
      { id: "skill_seed_2", name: "TypeScript", level: "intermediate" },
      { id: "skill_seed_3", name: "Node.js", level: "advanced" },
    ],
    documents: [
      {
        id: "doc_seed_1",
        documentName: "Aadhar Card",
        fileName: "aadhar_john.pdf",
        uploadDate: "2024-01-15",
      },
    ],
    appraisals: [
      { id: "apr_seed_1", year: 2024, rating: "good", comments: "Consistent performance, good team player.", reviewer: "Admin User" },
      { id: "apr_seed_2", year: 2025, rating: "excellent", comments: "Exceeded expectations, led key project.", reviewer: "Admin User" },
    ],
  },
};

export const useProfileStore = create<ProfileStore>((set, get) => ({
  profiles: seedProfiles,

  // ── Education ──
  getEducation: (employeeId) => ensureProfile(get().profiles, employeeId).education,

  addEducation: (employeeId, entry) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            education: [...profile.education, { ...entry, id: genId("edu") }],
          },
        },
      };
    });
  },

  removeEducation: (employeeId, entryId) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            education: profile.education.filter((e) => e.id !== entryId),
          },
        },
      };
    });
  },

  // ── Skills ──
  getSkills: (employeeId) => ensureProfile(get().profiles, employeeId).skills,

  addSkill: (employeeId, entry) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            skills: [...profile.skills, { ...entry, id: genId("skill") }],
          },
        },
      };
    });
  },

  removeSkill: (employeeId, entryId) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            skills: profile.skills.filter((s) => s.id !== entryId),
          },
        },
      };
    });
  },

  // ── Documents ──
  getDocuments: (employeeId) => ensureProfile(get().profiles, employeeId).documents,

  addDocument: (employeeId, entry) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            documents: [...profile.documents, { ...entry, id: genId("doc") }],
          },
        },
      };
    });
  },

  removeDocument: (employeeId, entryId) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            documents: profile.documents.filter((d) => d.id !== entryId),
          },
        },
      };
    });
  },

  // ── Appraisals ──
  getAppraisals: (employeeId) => ensureProfile(get().profiles, employeeId).appraisals,

  addAppraisal: (employeeId, entry) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            appraisals: [...profile.appraisals, { ...entry, id: genId("apr") }],
          },
        },
      };
    });
  },

  removeAppraisal: (employeeId, entryId) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            appraisals: profile.appraisals.filter((a) => a.id !== entryId),
          },
        },
      };
    });
  },

  // ── Exit Process ──
  getExitProcess: (employeeId) => ensureProfile(get().profiles, employeeId).exitProcess,

  setExitProcess: (employeeId, data) => {
    set((state) => {
      const profile = ensureProfile(state.profiles, employeeId);
      return {
        profiles: {
          ...state.profiles,
          [employeeId]: {
            ...profile,
            exitProcess: data,
          },
        },
      };
    });
  },
}));
