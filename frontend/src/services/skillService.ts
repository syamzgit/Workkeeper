import { SkillConfig } from "@/types";

const delay = (ms = 500) => new Promise((res) => setTimeout(res, ms));

const mockSkillConfigs: SkillConfig[] = [
  {
    id: "skillcfg_1",
    name: "React",
    department: "Engineering",
    designation: "Software Engineer",
    levels: ["beginner", "intermediate", "expert"],
  },
  {
    id: "skillcfg_2",
    name: "Node.js",
    department: "Engineering",
    designation: "Software Engineer",
    levels: ["intermediate", "expert"],
  },
  {
    id: "skillcfg_3",
    name: "Recruitment",
    department: "Human Resources",
    designation: "HR Manager",
    levels: ["beginner", "intermediate"],
  },
];

export const skillService = {
  getAllSkillConfigs: async (): Promise<SkillConfig[]> => {
    await delay();
    return mockSkillConfigs;
  },

  getSkillConfigsByFilter: async (filters: Partial<SkillConfig>): Promise<SkillConfig[]> => {
    await delay();
    const filterEntries = Object.entries(filters) as Array<
      [keyof SkillConfig, SkillConfig[keyof SkillConfig]]
    >;

    return mockSkillConfigs.filter((cfg) => {
      return filterEntries.every(
        ([key, value]) => value == null || cfg[key] === value,
      );
    });
  },

  addSkillConfig: async (config: Omit<SkillConfig, "id">): Promise<SkillConfig> => {
    await delay();
    const newCfg: SkillConfig = { ...config, id: `skillcfg_${Math.random()}` };
    mockSkillConfigs.push(newCfg);
    return newCfg;
  },
};
