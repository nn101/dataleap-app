import type { AssessmentRecord, Course, SkillDimension, StarProject } from "@/types";
import { COURSES } from "@/data/courses";
import { DIMENSIONS } from "@/data/assessments";

export const DEFAULT_BASE: Record<SkillDimension, number> = {
  sql: 40,
  stats: 32,
  business: 42,
  visualization: 36,
  experiment: 30,
  communication: 44,
};

export const TARGET_SCORE: Record<SkillDimension, number> = {
  sql: 90,
  stats: 88,
  business: 90,
  visualization: 88,
  experiment: 86,
  communication: 90,
};

const COURSE_DIMENSIONS: Record<string, SkillDimension[]> = {
  c01: ["business", "communication"],
  c02: ["sql"],
  c03: ["business"],
  c04: ["sql", "visualization"],
  c05: ["visualization", "communication"],
  c06: ["sql", "business"],
  c07: ["stats"],
  c08: ["business", "visualization"],
  c09: ["experiment", "stats"],
  c10: ["visualization", "business"],
  c11: ["business", "stats"],
  c12: ["business", "experiment"],
  c13: ["communication", "visualization"],
  c14: ["communication", "business"],
};

const SKILL_PREFIX_DIMENSION: Record<string, SkillDimension> = {
  sql: "sql",
  stats: "stats",
  biz: "business",
  viz: "visualization",
  exp: "experiment",
  comm: "communication",
};

export function skillDimension(skillId: string): SkillDimension {
  const prefix = skillId.split("-")[0];
  return SKILL_PREFIX_DIMENSION[prefix] ?? "business";
}

export function moduleDimensions(key: string): SkillDimension[] {
  const [kind, ref = ""] = key.split(":");
  if (kind === "skills") return [skillDimension(ref)];
  if (kind === "cases") return ["business", "visualization"];
  if (kind === "project") return ["business", "communication"];
  if (kind === "interview") return ["communication"];
  return [];
}

export function clampScore(value: number, max = 95): number {
  return Math.max(0, Math.min(max, Math.round(value)));
}

export function computeScores(params: {
  diagnosis: Partial<Record<SkillDimension, number>> | null;
  completedCourses: string[];
  completedModules: string[];
  masteredSkills: string[];
  assessmentHistory: AssessmentRecord[];
}): { initial: Record<SkillDimension, number>; current: Record<SkillDimension, number>; target: Record<SkillDimension, number> } {
  const initial = { ...DEFAULT_BASE };
  if (params.diagnosis) {
    for (const d of DIMENSIONS) {
      const v = params.diagnosis[d];
      if (typeof v === "number") initial[d] = v;
    }
  }

  const current = { ...initial };

  for (const courseId of params.completedCourses) {
    const dims = COURSE_DIMENSIONS[courseId] ?? [];
    for (const d of dims) current[d] += 2;
  }

  for (const key of params.completedModules) {
    for (const d of moduleDimensions(key)) current[d] += 1;
  }

  for (const skillId of params.masteredSkills) {
    current[skillDimension(skillId)] += 3;
  }

  for (const record of params.assessmentHistory) {
    for (const d of DIMENSIONS) {
      const score = record.dimensionScores[d];
      if (typeof score === "number") {
        current[d] += Math.round(score / 20);
      }
    }
  }

  for (const d of DIMENSIONS) {
    current[d] = clampScore(current[d]);
  }

  return { initial, current, target: { ...TARGET_SCORE } };
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function buildHeatmap(
  activity: Record<string, number>,
  weeks = 16,
): { date: string; count: number }[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(today);
  // 将最后一列对齐到本周周六
  end.setDate(end.getDate() + (6 - end.getDay()));

  const start = new Date(end);
  start.setDate(start.getDate() - weeks * 7 + 1);

  const columns: { date: string; count: number }[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < weeks; w++) {
    const column: { date: string; count: number }[] = [];
    for (let d = 0; d < 7; d++) {
      const key = todayKey(cursor);
      column.push({ date: key, count: activity[key] ?? 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(column);
  }
  return columns;
}

export function computeStreak(activity: Record<string, number>): number {
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activity[todayKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (activity[todayKey(cursor)]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function buildStarStatement(project: StarProject): string {
  const parts: string[] = [];
  if (project.situation.trim()) parts.push(`在「${project.situation.trim()}」的背景下`);
  if (project.task.trim()) parts.push(`我负责${project.task.trim()}`);
  if (project.action.trim()) parts.push(`通过${project.action.trim()}`);
  if (project.result.trim()) parts.push(`最终${project.result.trim()}`);
  if (parts.length === 0) return "";
  return `${parts.join("，")}。`;
}

export function findCourse(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}
