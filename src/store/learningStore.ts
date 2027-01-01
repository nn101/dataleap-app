import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AssessmentRecord, SkillDimension, StarProject } from "@/types";
import { todayKey } from "@/utils/learning";

interface LearningState {
  completedCourses: string[];
  completedModules: string[];
  masteredSkills: string[];
  starProjects: Record<string, StarProject>;
  assessmentHistory: AssessmentRecord[];
  selectedPath: string | null;
  diagnosis: Partial<Record<SkillDimension, number>> | null;
  activity: Record<string, number>;
  toggleCourse: (id: string) => void;
  toggleModule: (key: string) => void;
  toggleSkill: (id: string) => void;
  saveStarProject: (id: string, data: StarProject) => void;
  addAssessment: (record: AssessmentRecord) => void;
  setSelectedPath: (id: string) => void;
  setDiagnosis: (scores: Partial<Record<SkillDimension, number>>) => void;
  recordActivity: () => void;
}

function withActivity(activity: Record<string, number>): Record<string, number> {
  const key = todayKey();
  return { ...activity, [key]: (activity[key] ?? 0) + 1 };
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      completedCourses: [],
      completedModules: [],
      masteredSkills: [],
      starProjects: {},
      assessmentHistory: [],
      selectedPath: null,
      diagnosis: null,
      activity: {},

      toggleCourse: (id) =>
        set((state) => ({
          completedCourses: state.completedCourses.includes(id)
            ? state.completedCourses.filter((c) => c !== id)
            : [...state.completedCourses, id],
          activity: withActivity(state.activity),
        })),

      toggleModule: (key) =>
        set((state) => ({
          completedModules: state.completedModules.includes(key)
            ? state.completedModules.filter((m) => m !== key)
            : [...state.completedModules, key],
          activity: withActivity(state.activity),
        })),

      toggleSkill: (id) =>
        set((state) => {
          const mastered = state.masteredSkills.includes(id);
          const key = `skills:${id}`;
          return {
            masteredSkills: mastered
              ? state.masteredSkills.filter((s) => s !== id)
              : [...state.masteredSkills, id],
            completedModules: mastered
              ? state.completedModules.filter((m) => m !== key)
              : Array.from(new Set([...state.completedModules, key])),
            activity: withActivity(state.activity),
          };
        }),

      saveStarProject: (id, data) =>
        set((state) => ({
          starProjects: { ...state.starProjects, [id]: data },
          completedModules: Array.from(new Set([...state.completedModules, `project:${id}`])),
          activity: withActivity(state.activity),
        })),

      addAssessment: (record) =>
        set((state) => ({
          assessmentHistory: [record, ...state.assessmentHistory],
          activity: withActivity(state.activity),
        })),

      setSelectedPath: (id) => set({ selectedPath: id }),

      setDiagnosis: (scores) =>
        set((state) => ({
          diagnosis: scores,
          activity: withActivity(state.activity),
        })),

      recordActivity: () => set((state) => ({ activity: withActivity(state.activity) })),
    }),
    {
      name: "dataleap-learning",
    },
  ),
);
