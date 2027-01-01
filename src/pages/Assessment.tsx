import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { RadarChart } from "@/components/charts/RadarChart";
import { RingProgress } from "@/components/charts/RingProgress";
import {
  COMPREHENSIVE_QUESTION_IDS,
  DIMENSIONS,
  DIMENSION_LABELS,
  MODULE_TESTS,
  QUIZ_MAP,
  QUIZ_QUESTIONS,
} from "@/data/assessments";
import { useLearningStore } from "@/store/learningStore";
import { computeScores, formatDate } from "@/utils/learning";
import { cn } from "@/lib/utils";
import type { AssessmentRecord, QuizQuestion, SkillDimension } from "@/types";

interface ActiveQuiz {
  kind: "module" | "comprehensive";
  title: string;
  questions: QuizQuestion[];
}

interface QuizResult {
  record: AssessmentRecord;
  questions: QuizQuestion[];
  answers: Record<string, number>;
}

function evaluateQuiz(quiz: ActiveQuiz, answers: Record<string, number>): AssessmentRecord {
  let score = 0;
  const totals: Partial<Record<SkillDimension, number>> = {};
  const correct: Partial<Record<SkillDimension, number>> = {};

  for (const question of quiz.questions) {
    totals[question.dimension] = (totals[question.dimension] ?? 0) + 1;
    if (answers[question.id] === question.answer) {
      score += 1;
      correct[question.dimension] = (correct[question.dimension] ?? 0) + 1;
    }
  }

  const dimensionScores: Partial<Record<SkillDimension, number>> = {};
  for (const dimension of DIMENSIONS) {
    const total = totals[dimension];
    if (total) {
      dimensionScores[dimension] = Math.round(((correct[dimension] ?? 0) / total) * 100);
    }
  }

  const total = quiz.questions.length;
  return {
    id: `${quiz.kind}-${Date.now()}`,
    kind: quiz.kind,
    title: quiz.title,
    score,
    total,
    percent: total ? Math.round((score / total) * 100) : 0,
    dimensionScores,
    createdAt: new Date().toISOString(),
  };
}

export default function Assessment() {
  const assessmentHistory = useLearningStore((s) => s.assessmentHistory);
  const addAssessment = useLearningStore((s) => s.addAssessment);
  const completedCourses = useLearningStore((s) => s.completedCourses);
  const completedModules = useLearningStore((s) => s.completedModules);
  const masteredSkills = useLearningStore((s) => s.masteredSkills);
  const diagnosis = useLearningStore((s) => s.diagnosis);

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);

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

  const radarLabels = DIMENSIONS.map((d) => DIMENSION_LABELS[d]);
  const radarSeries = [
    {
      name: "当前能力",
      color: "#2DD4BF",
      values: DIMENSIONS.map((d) => scores.current[d]),
    },
    {
      name: "目标水平",
      color: "#D4A24C",
      values: DIMENSIONS.map((d) => scores.target[d]),
    },
  ];

  const bestByTitle = useMemo(() => {
    const map: Record<string, number> = {};
    for (const record of assessmentHistory) {
      if (record.kind !== "module") continue;
      map[record.title] = Math.max(map[record.title] ?? 0, record.percent);
    }
    return map;
  }, [assessmentHistory]);

  const comprehensiveRecords = assessmentHistory.filter((r) => r.kind === "comprehensive");
  const bestComprehensive = comprehensiveRecords.reduce(
    (best, record) => Math.max(best, record.percent),
    0,
  );
  const coveredModules = new Set(
    assessmentHistory.filter((r) => r.kind === "module").map((r) => r.title),
  ).size;

  const startModuleTest = (test: (typeof MODULE_TESTS)[number]) => {
    const questions = QUIZ_QUESTIONS.filter((q) => q.module === test.module);
    setActiveQuiz({ kind: "module", title: test.title, questions });
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
  };

  const startComprehensive = () => {
    const questions = COMPREHENSIVE_QUESTION_IDS.map((id) => QUIZ_MAP[id]).filter(Boolean);
    setActiveQuiz({ kind: "comprehensive", title: "综合能力测评", questions });
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
  };

  const resetQuiz = () => {
    setActiveQuiz(null);
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
  };

  const restartQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
  };

  const submitQuiz = () => {
    if (!activeQuiz) return;
    const record = evaluateQuiz(activeQuiz, answers);
    addAssessment(record);
    setResult({ record, questions: activeQuiz.questions, answers });
  };

  const currentQuestion = activeQuiz?.questions[currentIndex];
  const currentSelected = currentQuestion ? answers[currentQuestion.id] : undefined;

  /* ---------------- 结果页 ---------------- */
  if (activeQuiz && result) {
    const { record, questions, answers: resultAnswers } = result;
    const dimensionEntries = DIMENSIONS.filter(
      (d) => typeof record.dimensionScores[d] === "number",
    ).map((d) => ({
      dimension: d,
      label: DIMENSION_LABELS[d],
      value: record.dimensionScores[d] as number,
    }));
    const weakest = [...dimensionEntries].sort((a, b) => a.value - b.value)[0];
    const strongest = [...dimensionEntries].sort((a, b) => b.value - a.value)[0];

    const headline =
      record.percent >= 85
        ? "能力扎实，表现优秀"
        : record.percent >= 70
          ? "掌握良好，仍有提升空间"
          : record.percent >= 60
            ? "达到基础要求，建议针对性巩固"
            : "基础仍需夯实，建议先复习对应课程";
    const insight =
      record.percent >= 85
        ? "你对核心知识点理解准确，能够举一反三，可以把精力转向项目表达与综合实战。"
        : record.percent >= 70
          ? "多数知识点已经掌握，个别薄弱环节通过针对性练习即可补齐，建议结合错题解析复盘。"
          : record.percent >= 60
            ? "基础概念基本建立，但综合应用还不够稳定，建议回到对应模块完成案例与技能练习。"
            : "当前基础尚不牢固，建议先按 30 天计划完成对应课程，再回来复测以确认提升。";
    const ringColor =
      record.percent >= 80 ? "#2DD4BF" : record.percent >= 60 ? "#D4A24C" : "#F87171";

    return (
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="section-label">测评结果</span>
            <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
              {record.title}
            </h1>
            <p className="text-mist-soft text-sm">
              {record.kind === "module" ? "模块测验" : "综合能力测评"} ·{" "}
              {formatDate(record.createdAt)} · 共 {record.total} 题
            </p>
          </div>
          <button type="button" onClick={resetQuiz} className="btn-ghost !py-2.5 !px-5 !text-xs">
            <ArrowLeft className="h-4 w-4" /> 返回测评中心
          </button>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="card p-6 flex flex-col items-center justify-center text-center">
            <RingProgress value={record.percent} color={ringColor} label="正确率" />
            <div className="mt-4 font-mono text-sm text-mist">
              {record.score} / {record.total} 题正确
            </div>
            <div
              className="mt-2 text-xs font-semibold"
              style={{ color: ringColor }}
            >
              {record.percent >= 85
                ? "优秀"
                : record.percent >= 70
                  ? "良好"
                  : record.percent >= 60
                    ? "及格"
                    : "需加强"}
            </div>
          </section>

          <section className="card p-6 lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-gold" />
              <h2 className="font-display text-lg font-semibold">能力洞察</h2>
            </div>
            <p className="font-display text-xl text-paper-100 mb-2">{headline}</p>
            <p className="text-sm text-mist-soft leading-relaxed">{insight}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {weakest ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-error/30 bg-error/10 px-3 py-1 text-xs text-error">
                  <Target className="h-3.5 w-3.5" />
                  重点提升：{weakest.label}（{weakest.value}%）
                </span>
              ) : null}
              {strongest ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 text-xs text-teal">
                  <Trophy className="h-3.5 w-3.5" />
                  优势维度：{strongest.label}（{strongest.value}%）
                </span>
              ) : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={restartQuiz} className="btn-gold !py-2.5 !px-5 !text-xs">
                <RotateCcw className="h-4 w-4" /> 再测一次
              </button>
              <button type="button" onClick={resetQuiz} className="btn-ghost !py-2.5 !px-5 !text-xs">
                <ClipboardCheck className="h-4 w-4" /> 选择其他测评
              </button>
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-5">
            <h2 className="font-display text-lg font-semibold mb-1">能力雷达对比</h2>
            <p className="text-xs text-mist mb-3">当前能力与目标水平对照</p>
            <RadarChart labels={radarLabels} series={radarSeries} />
          </section>

          <section className="card p-5">
            <h2 className="font-display text-lg font-semibold mb-1">维度得分明细</h2>
            <p className="text-xs text-mist mb-4">本次测评在各能力维度的正确率</p>
            {dimensionEntries.length === 0 ? (
              <p className="text-sm text-mist">本次测验未产生维度得分。</p>
            ) : (
              <div className="space-y-4">
                {dimensionEntries.map((entry) => (
                  <div key={entry.dimension}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-mist-soft">{entry.label}</span>
                      <span className="font-mono text-paper-100">{entry.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-ink-700 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          entry.value >= 80
                            ? "bg-gradient-to-r from-teal-deep to-teal"
                            : entry.value >= 60
                              ? "bg-gradient-to-r from-gold-deep to-gold-soft"
                              : "bg-error/80",
                        )}
                        style={{ width: `${entry.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="card p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">答题回顾</h2>
              <p className="text-xs text-mist mt-0.5">
                共 {questions.length} 题 · 答对{" "}
                {questions.filter((q) => resultAnswers[q.id] === q.answer).length} 题
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {questions.map((question, index) => {
              const picked = resultAnswers[question.id];
              const isCorrect = picked === question.answer;
              return (
                <div
                  key={question.id}
                  className={cn(
                    "rounded-xl border p-4",
                    isCorrect
                      ? "border-teal/25 bg-teal/5"
                      : "border-error/25 bg-error/5",
                  )}
                >
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-teal shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-error shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-mono text-[11px] text-mist">
                          第 {index + 1} 题
                        </span>
                        <span className="text-[11px] text-mist">
                          · {DIMENSION_LABELS[question.dimension]}
                        </span>
                      </div>
                      <p className="text-sm text-paper-100 leading-relaxed">
                        {question.prompt}
                      </p>
                      <div className="mt-3 space-y-1 text-xs">
                        <p className={isCorrect ? "text-teal" : "text-error"}>
                          你的答案：{question.options[picked] ?? "未作答"}
                        </p>
                        {!isCorrect ? (
                          <p className="text-teal">
                            正确答案：{question.options[question.answer]}
                          </p>
                        ) : null}
                      </div>
                      <p className="mt-2 text-xs text-mist-soft leading-relaxed">
                        {question.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 答题页 ---------------- */
  if (activeQuiz && currentQuestion) {
    const total = activeQuiz.questions.length;
    const answeredCount = Object.keys(answers).length;
    const progress = Math.round(((currentIndex + 1) / total) * 100);
    const isLast = currentIndex === total - 1;

    return (
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="section-label">
              {activeQuiz.kind === "module" ? "模块测验" : "综合能力测评"}
            </span>
            <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
              {activeQuiz.title}
            </h1>
            <p className="text-mist-soft text-sm">
              第 {currentIndex + 1} / {total} 题 · 已作答 {answeredCount} 题
            </p>
          </div>
          <button type="button" onClick={resetQuiz} className="btn-ghost !py-2.5 !px-5 !text-xs">
            <ArrowLeft className="h-4 w-4" /> 退出测验
          </button>
        </header>

        <div className="h-2 rounded-full bg-ink-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold-soft transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <section className="card p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="level-badge bg-teal/15 text-teal">
              {DIMENSION_LABELS[currentQuestion.dimension]}
            </span>
            <span className="font-mono text-[11px] text-mist">
              Q{currentIndex + 1} / {total}
            </span>
          </div>

          <h2 className="font-display text-xl md:text-2xl leading-relaxed mb-6">
            {currentQuestion.prompt}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option, optionIndex) => {
              const selected = currentSelected === optionIndex;
              return (
                <button
                  key={optionIndex}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }))
                  }
                  className={cn(
                    "w-full text-left rounded-xl border px-4 py-3.5 flex items-start gap-3 transition-all",
                    selected
                      ? "border-gold bg-gold/10 text-paper-100"
                      : "border-paper-100/10 bg-ink-900/50 text-mist-soft hover:border-paper-100/30 hover:text-paper-100",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs",
                      selected
                        ? "bg-gold text-ink-950"
                        : "bg-ink-700 text-mist-soft",
                    )}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="text-sm leading-relaxed">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="btn-ghost !py-2.5 !px-5 !text-xs disabled:opacity-30 disabled:pointer-events-none"
            >
              <ArrowLeft className="h-4 w-4" /> 上一题
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={submitQuiz}
                disabled={currentSelected === undefined}
                className="btn-gold !py-2.5 !px-5 !text-xs disabled:opacity-40 disabled:pointer-events-none"
              >
                <CheckCircle2 className="h-4 w-4" /> 提交测验
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
                disabled={currentSelected === undefined}
                className="btn-gold !py-2.5 !px-5 !text-xs disabled:opacity-40 disabled:pointer-events-none"
              >
                下一题 <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 测评中心 ---------------- */
  return (
    <div className="space-y-10">
      <header>
        <span className="section-label">学习效果评估</span>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
          用测验校准 <span className="text-gradient-gold">真实能力</span>
        </h1>
        <p className="text-mist-soft max-w-2xl text-sm md:text-base">
          通过分模块测验检验单项掌握程度，再用 10 题综合测评串联六大能力维度，每次结果都会沉淀到能力雷达与测评记录中。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="card px-4 py-3 flex items-center gap-3">
            <ClipboardCheck className="h-4 w-4 text-gold" />
            <div>
              <div className="font-mono text-lg leading-none">{assessmentHistory.length}</div>
              <div className="text-[11px] text-mist">累计测评次数</div>
            </div>
          </div>
          <div className="card px-4 py-3 flex items-center gap-3">
            <Trophy className="h-4 w-4 text-teal" />
            <div>
              <div className="font-mono text-lg leading-none">
                {comprehensiveRecords.length > 0 ? `${bestComprehensive}%` : "—"}
              </div>
              <div className="text-[11px] text-mist">综合测评最高分</div>
            </div>
          </div>
          <div className="card px-4 py-3 flex items-center gap-3">
            <Target className="h-4 w-4 text-gold-soft" />
            <div>
              <div className="font-mono text-lg leading-none">
                {coveredModules}/{MODULE_TESTS.length}
              </div>
              <div className="text-[11px] text-mist">已覆盖模块</div>
            </div>
          </div>
        </div>
      </header>

      {/* 模块测验 */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="font-display text-xl font-semibold">模块测验</h2>
          <span className="text-xs text-mist">按能力维度专项检验</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULE_TESTS.map((test) => {
            const count = QUIZ_QUESTIONS.filter((q) => q.module === test.module).length;
            const best = bestByTitle[test.title];
            return (
              <article key={test.id} className="card p-5 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold leading-snug">
                    {test.title}
                  </h3>
                  <span className="level-badge bg-teal/15 text-teal shrink-0">
                    {DIMENSION_LABELS[test.dimension]}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-mist">
                  <span className="inline-flex items-center gap-1.5">
                    <ClipboardCheck className="h-3.5 w-3.5" /> {count} 题
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> 约 {Math.max(3, count * 1.5)} 分钟
                  </span>
                </div>
                <div className="mt-4 flex-1">
                  {typeof best === "number" ? (
                    <div className="text-xs text-teal">历史最佳：{best}%</div>
                  ) : (
                    <div className="text-xs text-mist">尚未测验</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => startModuleTest(test)}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-paper-100/15 px-4 py-2 text-sm font-medium text-paper-100 transition-all hover:border-gold/50 hover:text-gold"
                >
                  开始测验 <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 综合测评 */}
      <section className="card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-3 items-center">
          <div className="lg:col-span-2">
            <span className="section-label">综合能力测评</span>
            <h2 className="font-display text-2xl md:text-3xl font-semibold mt-4 mb-2">
              10 题覆盖 <span className="text-gradient-teal">六大能力维度</span>
            </h2>
            <p className="text-sm text-mist-soft leading-relaxed max-w-2xl">
              综合测评融合 SQL、统计、业务、可视化、实验与表达六个维度的真实场景题。完成后生成正确率环、能力雷达对比与逐题解析，并计入历史记录。
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-paper-100/15 px-3 py-1 text-mist-soft">
                <ClipboardCheck className="h-3.5 w-3.5" /> 10 道题
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-paper-100/15 px-3 py-1 text-mist-soft">
                <Clock className="h-3.5 w-3.5" /> 约 15 分钟
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-paper-100/15 px-3 py-1 text-mist-soft">
                <Target className="h-3.5 w-3.5" /> 6 个能力维度
              </span>
            </div>
          </div>
          <div className="flex flex-col items-start lg:items-end gap-3">
            {comprehensiveRecords.length > 0 ? (
              <div className="text-xs text-mist">
                最近一次综合测评：
                <span className="font-mono text-gold">
                  {comprehensiveRecords[0].percent}%
                </span>
              </div>
            ) : null}
            <button type="button" onClick={startComprehensive} className="btn-gold">
              <Sparkles className="h-4 w-4" /> 开始综合测评
            </button>
          </div>
        </div>
      </section>

      {/* 测评记录 */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-gold" />
          <h2 className="font-display text-xl font-semibold">测评记录</h2>
          <span className="text-xs text-mist">最新记录排在最前</span>
        </div>
        {assessmentHistory.length === 0 ? (
          <div className="card p-8 text-center">
            <ClipboardCheck className="h-8 w-8 text-mist mx-auto mb-3" />
            <p className="text-sm text-mist-soft">
              还没有测评记录，先从任意一个模块测验或综合测评开始吧。
            </p>
          </div>
        ) : (
          <div className="card divide-y divide-paper-100/10 overflow-hidden">
            {assessmentHistory.map((record) => (
              <div
                key={record.id}
                className="flex flex-wrap items-center gap-4 px-5 py-4"
              >
                <div
                  className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                    record.kind === "comprehensive"
                      ? "bg-gold/15 text-gold"
                      : "bg-teal/15 text-teal",
                  )}
                >
                  {record.kind === "comprehensive" ? (
                    <Sparkles className="h-5 w-5" />
                  ) : (
                    <ClipboardCheck className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-paper-100">{record.title}</div>
                  <div className="text-[11px] text-mist mt-0.5">
                    {record.kind === "comprehensive" ? "综合测评" : "模块测验"} ·{" "}
                    {formatDate(record.createdAt)} · {record.score}/{record.total} 题正确
                  </div>
                </div>
                <div className="font-mono text-lg text-paper-100">{record.percent}%</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
