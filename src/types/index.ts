export type LevelCode = "foundation" | "advanced" | "expert";

export type SkillDimension =
  | "sql"
  | "stats"
  | "business"
  | "visualization"
  | "experiment"
  | "communication";

export type ModuleKey = "skills" | "cases" | "project" | "interview" | "assessment";

export interface Course {
  id: string;
  title: string;
  level: LevelCode;
  difficulty: number;
  duration: number;
  knowledgePoints: string[];
  summary: string;
  tags: string[];
}

export interface DayPlan {
  day: number;
  courseId: string;
  module: ModuleKey;
  focus: string;
  assessmentId?: string;
}

export interface SkillNode {
  id: string;
  name: string;
  dimension: SkillDimension;
  mastery: number;
  description: string;
  children?: SkillNode[];
}

export interface CaseCard {
  id: string;
  title: string;
  background: string;
  framework: string[];
  tags: string[];
}

export interface StarTemplate {
  id: string;
  title: string;
  prompt: string;
  hint: string;
}

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  points: string[];
  difficulty: "基础" | "进阶" | "高阶";
}

export interface QuizQuestion {
  id: string;
  module: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  dimension: SkillDimension;
}

export interface AssessmentRecord {
  id: string;
  kind: "module" | "comprehensive";
  title: string;
  score: number;
  total: number;
  percent: number;
  dimensionScores: Partial<Record<SkillDimension, number>>;
  createdAt: string;
}

export interface PathOption {
  id: "sprint" | "balanced" | "deep";
  name: string;
  tagline: string;
  weeks: number;
  hoursPerWeek: number;
  description: string;
  focus: SkillDimension[];
  weeksPlan: { week: number; title: string; detail: string }[];
}

export interface StarProject {
  situation: string;
  task: string;
  action: string;
  result: string;
}
