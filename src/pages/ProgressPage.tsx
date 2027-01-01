import { useMemo } from "react";
import { CalendarCheck2, CheckCircle2, Flame, GraduationCap, Layers } from "lucide-react";
import { Heatmap } from "@/components/charts/Heatmap";
import { RadarChart } from "@/components/charts/RadarChart";
import { DIMENSIONS, DIMENSION_LABELS } from "@/data/assessments";
import { COURSE_MAP, PLAN_DAYS } from "@/data/courses";
import { CASE_CARDS, INTERVIEW_QUESTIONS, SKILL_TREE, STAR_TEMPLATES } from "@/data/modules";
import { useLearningStore } from "@/store/learningStore";
import { computeScores, computeStreak } from "@/utils/learning";
import { cn } from "@/lib/utils";
import type { SkillNode } from "@/types";

function countSkillNodes(nodes: SkillNode[]): number {
  return nodes.reduce((sum, node) => sum + 1 + countSkillNodes(node.children ?? []), 0);
}

export default function ProgressPage() {
  const completedCourses = useLearningStore((s) => s.completedCourses);
  const completedModules = useLearningStore((s) => s.completedModules);
  const masteredSkills = useLearningStore((s) => s.masteredSkills);
  const assessmentHistory = useLearningStore((s) => s.assessmentHistory);
  const diagnosis = useLearningStore((s) => s.diagnosis);
  const activity = useLearningStore((s) => s.activity);
  const recordActivity = useLearningStore((s) => s.recordActivity);

  const scores = useMemo(
    () =>
      computeScores({
        diagnosis,
        completedCourses,
        completedModules,
        masteredSkills,
        assessmentHistory,
      }),
    [diagnosis, completedCourses, completedModules, masteredSkills, assessmentHistory],
  );

  const labels = DIMENSIONS.map((d) => DIMENSION_LABELS[d]);
  const series = [
    { name: "初始", color: "#8B92A1", values: DIMENSIONS.map((d) => scores.initial[d]) },
    { name: "当前", color: "#2DD4BF", values: DIMENSIONS.map((d) => scores.current[d]) },
    { name: "目标", color: "#D4A24C", values: DIMENSIONS.map((d) => scores.target[d]) },
  ];

  const streak = computeStreak(activity);
  const activeDays = Object.keys(activity).length;
  const latestAssessment = assessmentHistory[0];

  const moduleGroups = [
    { key: "skills", label: "技能图谱", total: countSkillNodes(SKILL_TREE) },
    { key: "cases", label: "案例分析", total: CASE_CARDS.length },
    { key: "project", label: "项目挖掘", total: STAR_TEMPLATES.length },
    { key: "interview", label: "面试演练", total: INTERVIEW_QUESTIONS.length },
  ].map((g) => ({
    ...g,
    done: completedModules.filter((m) => m.startsWith(`${g.key}:`)).length,
  }));

  const todayDay = useMemo(() => {
    const pending = PLAN_DAYS.find((d) => !completedCourses.includes(d.courseId));
    return pending ? pending.day : PLAN_DAYS[PLAN_DAYS.length - 1].day;
  }, [completedCourses]);

  const improvements = DIMENSIONS.map((d) => ({
    key: d,
    label: DIMENSION_LABELS[d],
    initial: scores.initial[d],
    current: scores.current[d],
    target: scores.target[d],
    delta: scores.current[d] - scores.initial[d],
  })).sort((a, b) => b.delta - a.delta);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-label">学习进度追踪</span>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
            看见每一步 <span className="text-gradient-teal">成长轨迹</span>
          </h1>
          <p className="text-mist-soft max-w-2xl text-sm md:text-base">
            打卡热力图、六维能力雷达、模块完成度与 30 天计划进度，全部实时同步。
          </p>
        </div>
        <button type="button" onClick={recordActivity} className="btn-teal !py-2.5 !px-5 !text-xs">
          <CalendarCheck2 className="h-4 w-4" /> 今日打卡
        </button>
      </header>

      {/* 概览 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: GraduationCap,
            label: "完成课程",
            value: `${completedCourses.length}/14`,
            color: "text-gold",
          },
          {
            icon: Layers,
            label: "完成模块",
            value: String(completedModules.length),
            color: "text-teal",
          },
          {
            icon: Flame,
            label: "连续打卡",
            value: `${streak} 天`,
            color: "text-gold-soft",
          },
          {
            icon: CheckCircle2,
            label: "最近测评",
            value: latestAssessment ? `${latestAssessment.percent}%` : "暂无",
            color: "text-paper-100",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-4 flex items-center gap-3">
              <Icon className={cn("h-5 w-5", item.color)} />
              <div>
                <div className="font-mono text-xl leading-none">{item.value}</div>
                <div className="text-[11px] text-mist mt-1">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* 热力图 */}
        <section className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">学习打卡热力图</h2>
              <p className="text-xs text-mist mt-0.5">近 16 周学习活跃度 · 累计活跃 {activeDays} 天</p>
            </div>
          </div>
          <Heatmap activity={activity} />
        </section>

        {/* 模块完成度 */}
        <section className="card p-5 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold mb-4">模块完成度</h2>
          <div className="space-y-4">
            {moduleGroups.map((g) => {
              const percent = g.total > 0 ? Math.min(100, Math.round((g.done / g.total) * 100)) : 0;
              return (
                <div key={g.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-mist-soft">{g.label}</span>
                    <span className="font-mono text-mist">
                      {g.done}/{g.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-ink-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-deep to-teal transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 雷达图 */}
        <section className="card p-5">
          <h2 className="font-display text-lg font-semibold mb-1">六维能力雷达</h2>
          <p className="text-xs text-mist mb-3">初始 · 当前 · 目标三线对比</p>
          <RadarChart labels={labels} series={series} />
        </section>

        {/* 30 天方格图 */}
        <section className="card p-5">
          <h2 className="font-display text-lg font-semibold mb-1">30 天计划方格图</h2>
          <p className="text-xs text-mist mb-4">绿色为已完成课程，金色边框为当前进度</p>
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {PLAN_DAYS.map((plan) => {
              const done = completedCourses.includes(plan.courseId);
              const isToday = plan.day === todayDay;
              return (
                <div
                  key={plan.day}
                  title={`Day ${plan.day} · ${COURSE_MAP[plan.courseId]?.title ?? plan.courseId}`}
                  className={cn(
                    "aspect-square rounded-lg border flex items-center justify-center font-mono text-[10px]",
                    done
                      ? "bg-teal/20 border-teal/50 text-teal"
                      : isToday
                        ? "bg-gold/10 border-gold/60 text-gold"
                        : "bg-ink-900/60 border-paper-100/10 text-mist",
                  )}
                >
                  {plan.day}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 能力提升明细 */}
      <section className="card p-5">
        <h2 className="font-display text-lg font-semibold mb-4">能力提升明细</h2>
        <div className="space-y-3">
          {improvements.map((item) => (
            <div key={item.key} className="flex flex-wrap items-center gap-4">
              <span className="w-28 text-sm text-mist-soft">{item.label}</span>
              <div className="flex-1 min-w-[160px] h-2 rounded-full bg-ink-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold-soft"
                  style={{ width: `${Math.min(100, item.current)}%` }}
                />
              </div>
              <span className="font-mono text-xs text-mist w-24 text-right">
                {item.initial} → {item.current}
              </span>
              <span
                className={cn(
                  "font-mono text-xs w-16 text-right",
                  item.delta > 0 ? "text-teal" : "text-mist",
                )}
              >
                {item.delta >= 0 ? `+${item.delta}` : item.delta}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
