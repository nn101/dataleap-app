import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock, Compass, Target } from "lucide-react";
import { COURSE_MAP, COURSES, LEVEL_META, MODULE_LABELS, PLAN_DAYS } from "@/data/courses";
import { useLearningStore } from "@/store/learningStore";
import { cn } from "@/lib/utils";
import type { LevelCode } from "@/types";

const LEVEL_ORDER: (LevelCode | "all")[] = ["all", "foundation", "advanced", "expert"];

export default function Courses() {
  const completedCourses = useLearningStore((s) => s.completedCourses);
  const toggleCourse = useLearningStore((s) => s.toggleCourse);
  const [level, setLevel] = useState<LevelCode | "all">("all");
  const todayRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(
    () => (level === "all" ? COURSES : COURSES.filter((c) => c.level === level)),
    [level],
  );

  const todayDay = useMemo(() => {
    const pending = PLAN_DAYS.find((d) => !completedCourses.includes(d.courseId));
    return pending ? pending.day : PLAN_DAYS[PLAN_DAYS.length - 1].day;
  }, [completedCourses]);

  const completedCount = completedCourses.length;

  return (
    <div className="space-y-10">
      <header>
        <span className="section-label">分级课程体系</span>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
          从基础筑基到 <span className="text-gradient-gold">高阶突破</span>
        </h1>
        <p className="text-mist-soft max-w-2xl text-sm md:text-base">
          14 门课程覆盖数据分析转型的完整知识地图，按三级难度递进，并与 30 天提升计划一一绑定。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="card px-4 py-3 flex items-center gap-3">
            <Target className="h-4 w-4 text-gold" />
            <div>
              <div className="font-mono text-lg leading-none">{COURSES.length}</div>
              <div className="text-[11px] text-mist">门精选课程</div>
            </div>
          </div>
          <div className="card px-4 py-3 flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 text-teal" />
            <div>
              <div className="font-mono text-lg leading-none">{completedCount}</div>
              <div className="text-[11px] text-mist">已标记完成</div>
            </div>
          </div>
          <div className="card px-4 py-3 flex items-center gap-3">
            <Compass className="h-4 w-4 text-gold-soft" />
            <div>
              <div className="font-mono text-lg leading-none">30</div>
              <div className="text-[11px] text-mist">天提升计划</div>
            </div>
          </div>
        </div>
      </header>

      {/* 课程库 */}
      <section>
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {LEVEL_ORDER.map((key) => {
            const label = key === "all" ? "全部课程" : LEVEL_META[key].name;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setLevel(key)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium border transition-all",
                  level === key
                    ? "bg-paper-100 text-ink-900 border-paper-100"
                    : "border-paper-100/15 text-mist-soft hover:text-paper-100 hover:border-paper-100/30",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((course) => {
            const meta = LEVEL_META[course.level];
            const done = completedCourses.includes(course.id);
            return (
              <article
                key={course.id}
                className={cn(
                  "card p-5 flex flex-col",
                  done && "border-teal/30 bg-teal/5",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="level-badge"
                        style={{ background: `${meta.color}1f`, color: meta.color }}
                      >
                        {meta.name}
                      </span>
                      <span className="font-mono text-[11px] text-mist">{course.id.toUpperCase()}</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold leading-snug">{course.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCourse(course.id)}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                      done
                        ? "border-teal/50 bg-teal/15 text-teal"
                        : "border-paper-100/15 text-mist-soft hover:border-gold/50 hover:text-gold",
                    )}
                  >
                    {done ? "已完成" : "标记完成"}
                  </button>
                </div>

                <p className="mt-3 text-sm text-mist-soft leading-relaxed flex-1">{course.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.knowledgePoints.map((kp) => (
                    <span
                      key={kp}
                      className="rounded-md bg-ink-900/70 border border-paper-100/10 px-2 py-0.5 text-[11px] text-mist-soft"
                    >
                      {kp}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] text-mist">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {course.duration} 小时
                    </span>
                    <span className="flex items-center gap-1">
                      难度
                      <span className="inline-flex gap-0.5 ml-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={cn(
                              "h-1.5 w-3 rounded-full",
                              n <= course.difficulty ? "bg-gold" : "bg-ink-600",
                            )}
                          />
                        ))}
                      </span>
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {course.tags.map((tag) => (
                      <span key={tag} className="text-mist">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 30 天计划 */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <span className="section-label">30 天提升计划</span>
            <h2 className="font-display text-2xl font-semibold mt-3">
              每日绑定 <span className="text-gradient-teal">课程 · 模块 · 测评</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              todayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
            className="btn-ghost !py-2 !px-4 !text-xs"
          >
            定位今日（Day {todayDay}）
          </button>
        </div>

        <div className="relative pl-5 border-l border-paper-100/10 space-y-3">
          {PLAN_DAYS.map((plan) => {
            const course = COURSE_MAP[plan.courseId];
            const done = completedCourses.includes(plan.courseId);
            const isToday = plan.day === todayDay;
            return (
              <div
                key={plan.day}
                ref={isToday ? todayRef : undefined}
                className={cn(
                  "relative card px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2",
                  isToday && "border-gold/50 bg-gold/5",
                  done && "border-teal/25",
                )}
              >
                <span
                  className={cn(
                    "absolute -left-[27px] h-3 w-3 rounded-full border-2",
                    done
                      ? "bg-teal border-teal"
                      : isToday
                        ? "bg-gold border-gold"
                        : "bg-ink-900 border-ink-500",
                  )}
                />
                <span className="font-mono text-xs text-mist w-14 shrink-0">Day {String(plan.day).padStart(2, "0")}</span>
                <span className="text-sm font-medium min-w-[180px]">
                  {course?.title ?? plan.courseId}
                </span>
                <span
                  className={cn(
                    "level-badge",
                    plan.module === "assessment"
                      ? "bg-gold/15 text-gold"
                      : plan.module === "project"
                        ? "bg-teal/15 text-teal"
                        : "bg-ink-700 text-mist-soft",
                  )}
                >
                  {MODULE_LABELS[plan.module]}
                </span>
                <span className="text-xs text-mist-soft flex-1 min-w-[160px]">{plan.focus}</span>
                {isToday ? (
                  <span className="text-[11px] font-semibold text-gold">今日进度</span>
                ) : null}
                {done ? <CheckCircle2 className="h-4 w-4 text-teal" /> : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
