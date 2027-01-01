import { useMemo, useState } from "react";
import { CheckCircle2, Compass, RotateCcw, Sparkles } from "lucide-react";
import { RadarChart } from "@/components/charts/RadarChart";
import { DIMENSIONS, DIMENSION_LABELS, PATH_OPTIONS } from "@/data/assessments";
import { useLearningStore } from "@/store/learningStore";
import { TARGET_SCORE } from "@/utils/learning";
import { cn } from "@/lib/utils";
import type { SkillDimension } from "@/types";

interface DiagnosisQuestion {
  id: string;
  dimension: SkillDimension;
  prompt: string;
  options: { label: string; score: number }[];
}

const DIAGNOSIS_QUESTIONS: DiagnosisQuestion[] = [
  {
    id: "d1",
    dimension: "sql",
    prompt: "你独立完成多表关联与窗口函数取数的频率如何？",
    options: [
      { label: "几乎不能独立完成", score: 20 },
      { label: "能在指导下完成", score: 40 },
      { label: "能独立完成常规取数", score: 60 },
      { label: "能优化复杂查询并核对口径", score: 80 },
    ],
  },
  {
    id: "d2",
    dimension: "stats",
    prompt: "面对两组数据的差异，你通常如何判断差异是否真实？",
    options: [
      { label: "主要看均值差", score: 20 },
      { label: "知道要看显著性但很少实践", score: 40 },
      { label: "能独立做假设检验并解释结果", score: 60 },
      { label: "能结合置信区间、功效与业务判断", score: 80 },
    ],
  },
  {
    id: "d3",
    dimension: "business",
    prompt: "拿到一个模糊的业务问题，你能拆解成分析路径吗？",
    options: [
      { label: "需要别人给出明确需求", score: 20 },
      { label: "能列出部分分析维度", score: 40 },
      { label: "能独立用漏斗、分群与归因拆解", score: 60 },
      { label: "能提出假设并设计验证方案", score: 80 },
    ],
  },
  {
    id: "d4",
    dimension: "visualization",
    prompt: "你设计报表或看板的经验如何？",
    options: [
      { label: "很少接触", score: 20 },
      { label: "能按模板制作报表", score: 40 },
      { label: "能独立设计看板并分层", score: 60 },
      { label: "能搭建指标体系与自动化报表", score: 80 },
    ],
  },
  {
    id: "d5",
    dimension: "experiment",
    prompt: "你的 A/B 实验或策略评估经验如何？",
    options: [
      { label: "没有接触过", score: 20 },
      { label: "了解基本概念", score: 40 },
      { label: "参与过实验设计与分析", score: 60 },
      { label: "能独立设计并评估策略收益", score: 80 },
    ],
  },
  {
    id: "d6",
    dimension: "communication",
    prompt: "向业务方汇报分析结论时，你的表现如何？",
    options: [
      { label: "不太敢讲，容易紧张", score: 20 },
      { label: "能把分析过程讲清楚", score: 40 },
      { label: "能结论先行并回应追问", score: 60 },
      { label: "能影响决策并推动落地", score: 80 },
    ],
  },
];

export default function PathPage() {
  const diagnosis = useLearningStore((s) => s.diagnosis);
  const setDiagnosis = useLearningStore((s) => s.setDiagnosis);
  const selectedPath = useLearningStore((s) => s.selectedPath);
  const setSelectedPath = useLearningStore((s) => s.setSelectedPath);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [editing, setEditing] = useState(!diagnosis);

  const allAnswered = DIAGNOSIS_QUESTIONS.every((q) => answers[q.id] !== undefined);

  const handleSubmit = () => {
    const scores: Partial<Record<SkillDimension, number>> = {};
    for (const q of DIAGNOSIS_QUESTIONS) {
      const idx = answers[q.id];
      if (idx !== undefined) scores[q.dimension] = q.options[idx].score;
    }
    setDiagnosis(scores);
    setEditing(false);
  };

  const radarLabels = DIMENSIONS.map((d) => DIMENSION_LABELS[d]);
  const radarSeries = useMemo(() => {
    const diag = DIMENSIONS.map((d) => diagnosis?.[d] ?? 0);
    const target = DIMENSIONS.map((d) => TARGET_SCORE[d]);
    return [
      { name: "能力诊断", color: "#2DD4BF", values: diag },
      { name: "目标水平", color: "#D4A24C", values: target },
    ];
  }, [diagnosis]);

  const recommendation = useMemo(() => {
    if (!diagnosis) return null;
    const values = DIMENSIONS.map((d) => diagnosis[d] ?? 0);
    const average = values.reduce((a, b) => a + b, 0) / values.length;
    let weakest: SkillDimension = "sql";
    let lowest = Infinity;
    for (const d of DIMENSIONS) {
      const v = diagnosis[d] ?? 0;
      if (v < lowest) {
        lowest = v;
        weakest = d;
      }
    }
    const recommended = average < 45 ? "sprint" : average < 70 ? "balanced" : "deep";
    return { average: Math.round(average), weakest, recommended };
  }, [diagnosis]);

  const selectedOption = PATH_OPTIONS.find((p) => p.id === selectedPath);

  return (
    <div className="space-y-8">
      <header>
        <span className="section-label">个性化学习路径推荐</span>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
          先诊断，再为你 <span className="text-gradient-gold">定制路径</span>
        </h1>
        <p className="text-mist-soft max-w-2xl text-sm md:text-base">
          6 道能力诊断题生成个人能力雷达，结合短板推荐速成、均衡或深度路径。
        </p>
      </header>

      {/* 诊断问卷 */}
      {editing ? (
        <section className="card p-5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">能力诊断问卷</h2>
            {diagnosis ? (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs text-mist hover:text-paper-100"
              >
                取消
              </button>
            ) : null}
          </div>

          {DIAGNOSIS_QUESTIONS.map((q, qi) => (
            <div key={q.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs text-gold">Q{qi + 1}</span>
                <span className="text-sm font-medium">{q.prompt}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    className={cn(
                      "text-left rounded-xl border px-3 py-2.5 text-xs transition-all",
                      answers[q.id] === oi
                        ? "border-teal/60 bg-teal/10 text-paper-100"
                        : "border-paper-100/10 text-mist-soft hover:border-paper-100/25 hover:text-paper-100",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className={cn(
              "btn-teal !py-2.5 !px-5 !text-sm",
              !allAnswered && "opacity-40 cursor-not-allowed",
            )}
          >
            <Sparkles className="h-4 w-4" /> 生成能力雷达与路径推荐
          </button>
        </section>
      ) : null}

      {/* 诊断结果 */}
      {diagnosis && !editing ? (
        <section className="grid gap-6 lg:grid-cols-5">
          <div className="card p-5 lg:col-span-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-lg font-semibold">个人能力雷达</h2>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1 text-xs text-mist hover:text-paper-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重新诊断
              </button>
            </div>
            <RadarChart labels={radarLabels} series={radarSeries} />
          </div>

          <div className="card p-5 lg:col-span-2 flex flex-col justify-center">
            <div className="text-xs text-mist uppercase tracking-[0.2em] mb-3">诊断摘要</div>
            <div className="font-mono text-4xl text-gradient-gold mb-1">
              {recommendation?.average}
              <span className="text-base text-mist"> / 100</span>
            </div>
            <p className="text-sm text-mist-soft leading-relaxed">
              当前能力平均分 {recommendation?.average}。相对短板是
              <span className="text-teal">「{DIMENSION_LABELS[recommendation?.weakest ?? "sql"]}」</span>
              ，建议优先补强。
            </p>
            <div className="mt-4 rounded-xl border border-gold/20 bg-gold/5 p-3 text-xs text-mist-soft">
              推荐路径：
              <span className="text-gold font-semibold ml-1">
                {PATH_OPTIONS.find((p) => p.id === recommendation?.recommended)?.name}
              </span>
              （基于当前平均分与短板维度动态推荐）
            </div>
          </div>
        </section>
      ) : null}

      {/* 路径对比 */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-xl font-semibold">三种学习路径对比</h2>
          <p className="text-xs text-mist mt-1">根据你的时间与目标选择路径，选定后生成专属计划。</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {PATH_OPTIONS.map((path) => {
            const isRecommended = recommendation?.recommended === path.id;
            const isSelected = selectedPath === path.id;
            return (
              <article
                key={path.id}
                className={cn(
                  "card p-5 flex flex-col",
                  isSelected && "border-teal/50 bg-teal/5",
                  isRecommended && !isSelected && "border-gold/40",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">{path.name}</h3>
                  {isRecommended ? (
                    <span className="level-badge bg-gold/15 text-gold">推荐</span>
                  ) : null}
                </div>
                <p className="text-xs text-teal mt-1">{path.tagline}</p>
                <p className="text-sm text-mist-soft mt-3 leading-relaxed flex-1">{path.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-lg bg-ink-900/60 border border-paper-100/10 py-2">
                    <div className="font-mono text-lg text-paper-100">{path.weeks}</div>
                    <div className="text-[10px] text-mist">周周期</div>
                  </div>
                  <div className="rounded-lg bg-ink-900/60 border border-paper-100/10 py-2">
                    <div className="font-mono text-lg text-paper-100">{path.hoursPerWeek}h</div>
                    <div className="text-[10px] text-mist">每周投入</div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {path.focus.map((f) => (
                    <span
                      key={f}
                      className="rounded-md bg-ink-900/70 border border-paper-100/10 px-2 py-0.5 text-[11px] text-mist-soft"
                    >
                      {DIMENSION_LABELS[f]}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPath(path.id)}
                  className={cn(
                    "mt-4 rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                    isSelected
                      ? "border-teal/50 bg-teal/15 text-teal"
                      : "border-paper-100/20 text-paper-100 hover:border-gold/50 hover:text-gold",
                  )}
                >
                  {isSelected ? "已选择该路径" : "选择此路径"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 专属计划 */}
      {selectedOption ? (
        <section className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Compass className="h-5 w-5 text-gold" />
            <h2 className="font-display text-xl font-semibold">
              「{selectedOption.name}」专属学习计划
            </h2>
          </div>
          <div className="relative pl-5 border-l border-paper-100/10 space-y-3">
            {selectedOption.weeksPlan.map((week) => (
              <div key={week.week} className="relative card px-4 py-3">
                <span className="absolute -left-[27px] top-4 h-3 w-3 rounded-full border-2 bg-ink-900 border-gold" />
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-gold w-16">
                    Week {String(week.week).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-medium">{week.title}</span>
                  <span className="text-xs text-mist-soft flex-1 min-w-[180px]">{week.detail}</span>
                  <CheckCircle2 className="h-4 w-4 text-ink-600" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
