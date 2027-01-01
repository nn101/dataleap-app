import { useMemo, useState } from "react";
import {
  BookMarked,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  MessageSquareText,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { CASE_CARDS, INTERVIEW_QUESTIONS, SKILL_TREE, STAR_TEMPLATES } from "@/data/modules";
import { useLearningStore } from "@/store/learningStore";
import { buildStarStatement } from "@/utils/learning";
import { cn } from "@/lib/utils";
import type { SkillNode, StarProject } from "@/types";

type TabKey = "skills" | "cases" | "project" | "interview";

const TABS: { key: TabKey; label: string; icon: typeof Lightbulb }[] = [
  { key: "skills", label: "岗位技能图谱", icon: Sparkles },
  { key: "cases", label: "业务分析拓展", icon: BookMarked },
  { key: "project", label: "业务项目挖掘", icon: BriefcaseBusiness },
  { key: "interview", label: "面试技巧提升", icon: MessageSquareText },
];

function masteryColor(mastery: number) {
  if (mastery >= 70) return "var(--teal)";
  if (mastery >= 45) return "var(--gold)";
  return "var(--error)";
}

function SkillBranch({
  node,
  depth,
  mastered,
  onToggle,
}: {
  node: SkillNode;
  depth: number;
  mastered: string[];
  onToggle: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isMastered = mastered.includes(node.id);
  const mastery = Math.min(100, node.mastery + (isMastered ? 20 : 0));
  const filled = Math.round(mastery / 20);

  return (
    <div className={cn(depth > 0 && "ml-5 border-l border-paper-100/10 pl-4")}>
      <div className="py-2.5 flex items-start gap-3">
        <button
          type="button"
          onClick={() => hasChildren && setOpen((v) => !v)}
          className={cn(
            "mt-0.5 rounded-md p-1 text-mist transition-colors",
            hasChildren ? "hover:bg-ink-700 hover:text-paper-100" : "opacity-30 cursor-default",
          )}
          aria-label={open ? "折叠" : "展开"}
        >
          {hasChildren ? (
            open ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )
          ) : (
            <span className="block h-4 w-4" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-paper-100">{node.name}</span>
            <span className="inline-flex gap-0.5" title={`掌握度 ${mastery}%`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className="h-2 w-4 rounded-sm"
                  style={{
                    background: n <= filled ? masteryColor(mastery) : "rgba(58,65,80,0.7)",
                  }}
                />
              ))}
            </span>
            <span className="font-mono text-[11px] text-mist">{mastery}%</span>
          </div>
          <p className="text-xs text-mist-soft mt-1">{node.description}</p>
        </div>

        <button
          type="button"
          onClick={() => onToggle(node.id)}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-all",
            isMastered
              ? "border-teal/50 bg-teal/15 text-teal"
              : "border-paper-100/15 text-mist-soft hover:border-gold/50 hover:text-gold",
          )}
        >
          {isMastered ? "已掌握" : "标记掌握"}
        </button>
      </div>

      {hasChildren && open ? (
        <div>
          {node.children!.map((child) => (
            <SkillBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              mastered={mastered}
              onToggle={onToggle}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CaseCardItem({ caseItem }: { caseItem: (typeof CASE_CARDS)[number] }) {
  const [flipped, setFlipped] = useState(false);
  const completedModules = useLearningStore((s) => s.completedModules);
  const toggleModule = useLearningStore((s) => s.toggleModule);
  const done = completedModules.includes(`cases:${caseItem.id}`);

  return (
    <div className="flip-card h-[320px]">
      <div className={cn("flip-inner relative h-full w-full", flipped && "is-flipped")}>
        {/* 正面：业务背景 */}
        <div className="flip-face card absolute inset-0 p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="level-badge bg-gold/15 text-gold">案例背景</span>
            <div className="flex gap-1.5">
              {caseItem.tags.map((t) => (
                <span key={t} className="text-[11px] text-mist">
                  #{t}
                </span>
              ))}
            </div>
          </div>
          <h3 className="font-display text-lg font-semibold mt-3">{caseItem.title}</h3>
          <p className="mt-3 text-sm text-mist-soft leading-relaxed flex-1">{caseItem.background}</p>
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="btn-gold !py-2 !px-4 !text-xs self-start"
          >
            查看分析框架
          </button>
        </div>

        {/* 背面：分析框架 */}
        <div className="flip-face flip-back card absolute inset-0 p-5 flex flex-col border-teal/30 bg-ink-800">
          <div className="flex items-center justify-between">
            <span className="level-badge bg-teal/15 text-teal">分析框架</span>
            <button
              type="button"
              onClick={() => setFlipped(false)}
              className="text-[11px] text-mist hover:text-paper-100 inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" /> 返回背景
            </button>
          </div>
          <ol className="mt-3 space-y-2 flex-1 overflow-y-auto no-scrollbar">
            {caseItem.framework.map((step, i) => (
              <li key={step} className="flex gap-2 text-xs text-mist-soft leading-relaxed">
                <span className="font-mono text-teal shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => toggleModule(`cases:${caseItem.id}`)}
            className={cn(
              "mt-3 self-start rounded-full border px-3 py-1 text-[11px] font-medium transition-all",
              done
                ? "border-teal/50 bg-teal/15 text-teal"
                : "border-paper-100/15 text-mist-soft hover:border-gold/50 hover:text-gold",
            )}
          >
            {done ? "已学习" : "标记已学习"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectTab() {
  const starProjects = useLearningStore((s) => s.starProjects);
  const saveStarProject = useLearningStore((s) => s.saveStarProject);
  const [templateId, setTemplateId] = useState(STAR_TEMPLATES[0].id);
  const template = STAR_TEMPLATES.find((t) => t.id === templateId) ?? STAR_TEMPLATES[0];
  const stored = starProjects[templateId];
  const [draft, setDraft] = useState<StarProject>(
    stored ?? { situation: "", task: "", action: "", result: "" },
  );
  const [saved, setSaved] = useState(false);

  const selectTemplate = (id: string) => {
    setTemplateId(id);
    setDraft(starProjects[id] ?? { situation: "", task: "", action: "", result: "" });
    setSaved(false);
  };

  const update = (key: keyof StarProject, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    saveStarProject(templateId, draft);
    setSaved(true);
  };

  const statement = buildStarStatement(draft);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STAR_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => selectTemplate(t.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-all",
              templateId === t.id
                ? "bg-paper-100 text-ink-900 border-paper-100"
                : "border-paper-100/15 text-mist-soft hover:text-paper-100",
            )}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div className="card p-5">
        <div className="flex items-start gap-2 mb-4">
          <Lightbulb className="h-4 w-4 text-gold mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-paper-100">{template.prompt}</p>
            <p className="text-xs text-mist mt-1">提示：{template.hint}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["situation", "S · Situation（背景）", "当时业务处于什么背景？面临什么问题？"],
              ["task", "T · Task（任务）", "你承担的目标与职责是什么？"],
              ["action", "A · Action（行动）", "你做了哪些分析、方法和推动动作？"],
              ["result", "R · Result（结果）", "取得了什么可量化的结果与影响？"],
            ] as const
          ).map(([key, label, placeholder]) => (
            <label key={key} className="block">
              <span className="text-xs font-semibold text-mist-soft">{label}</span>
              <textarea
                value={draft[key]}
                onChange={(e) => update(key, e.target.value)}
                placeholder={placeholder}
                rows={3}
                className="input-field mt-2 resize-none"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-teal/20 bg-teal/5 p-4">
          <div className="text-xs font-semibold text-teal mb-2">生成的项目陈述</div>
          <p className="text-sm text-paper-100 leading-relaxed">
            {statement || "填写上方 STAR 四要素后，将自动生成可用于简历与面试的项目陈述。"}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={handleSave} className="btn-teal !py-2 !px-4 !text-xs">
            <Save className="h-3.5 w-3.5" /> 保存到项目库
          </button>
          {saved ? <span className="text-xs text-teal">已保存</span> : null}
        </div>
      </div>
    </div>
  );
}

function InterviewTab() {
  const completedModules = useLearningStore((s) => s.completedModules);
  const toggleModule = useLearningStore((s) => s.toggleModule);
  const [category, setCategory] = useState("全部");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const categories = useMemo(
    () => ["全部", ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.category)))],
    [],
  );

  const filtered = useMemo(
    () =>
      category === "全部"
        ? INTERVIEW_QUESTIONS
        : INTERVIEW_QUESTIONS.filter((q) => q.category === category),
    [category],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-all",
              category === c
                ? "bg-paper-100 text-ink-900 border-paper-100"
                : "border-paper-100/15 text-mist-soft hover:text-paper-100",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((q) => {
          const open = Boolean(expanded[q.id]);
          const done = completedModules.includes(`interview:${q.id}`);
          return (
            <div key={q.id} className={cn("card p-4", done && "border-teal/25")}>
              <div className="flex items-start justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [q.id]: !open }))}
                  className="flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="level-badge bg-ink-700 text-mist-soft">{q.category}</span>
                    <span
                      className={cn(
                        "level-badge",
                        q.difficulty === "高阶"
                          ? "bg-gold/15 text-gold"
                          : q.difficulty === "进阶"
                            ? "bg-teal/15 text-teal"
                            : "bg-ink-700 text-mist",
                      )}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-paper-100">{q.question}</div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleModule(`interview:${q.id}`)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-all",
                    done
                      ? "border-teal/50 bg-teal/15 text-teal"
                      : "border-paper-100/15 text-mist-soft hover:border-gold/50 hover:text-gold",
                  )}
                >
                  {done ? "已掌握" : "标记掌握"}
                </button>
              </div>

              {open ? (
                <ul className="mt-3 space-y-1.5 border-t border-paper-100/10 pt-3">
                  {q.points.map((p, i) => (
                    <li key={p} className="flex gap-2 text-xs text-mist-soft leading-relaxed">
                      <span className="font-mono text-gold shrink-0">{i + 1}.</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Modules() {
  const [tab, setTab] = useState<TabKey>("skills");
  const masteredSkills = useLearningStore((s) => s.masteredSkills);
  const toggleSkill = useLearningStore((s) => s.toggleSkill);

  return (
    <div className="space-y-8">
      <header>
        <span className="section-label">互动式学习模块</span>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4 mb-2">
          从 <span className="text-gradient-gold">岗位技能</span> 到面试实战
        </h1>
        <p className="text-mist-soft max-w-2xl text-sm md:text-base">
          技能图谱、业务案例、STAR 项目挖掘与高频面试题库，四个模块帮你把知识转化为可展示的能力。
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                tab === t.key
                  ? "bg-paper-100 text-ink-900 border-paper-100"
                  : "border-paper-100/15 text-mist-soft hover:text-paper-100 hover:border-paper-100/30",
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "skills" ? (
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div>
              <h2 className="font-display text-xl font-semibold">岗位技能图谱</h2>
              <p className="text-xs text-mist mt-1">点击节点可折叠，标记掌握后掌握度提升 20%。</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-mist">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-sm bg-error" /> 待提升
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-sm bg-gold" /> 进行中
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-sm bg-teal" /> 已掌握
              </span>
            </div>
          </div>
          <div className="divide-y divide-paper-100/5">
            {SKILL_TREE.map((node) => (
              <SkillBranch
                key={node.id}
                node={node}
                depth={0}
                mastered={masteredSkills}
                onToggle={toggleSkill}
              />
            ))}
          </div>
        </section>
      ) : null}

      {tab === "cases" ? (
        <section>
          <h2 className="font-display text-xl font-semibold mb-1">业务分析拓展</h2>
          <p className="text-xs text-mist mb-5">点击卡片翻转，从业务背景切换到分析框架。</p>
          <div className="grid gap-5 md:grid-cols-2">
            {CASE_CARDS.map((c) => (
              <CaseCardItem key={c.id} caseItem={c} />
            ))}
          </div>
        </section>
      ) : null}

      {tab === "project" ? (
        <section>
          <h2 className="font-display text-xl font-semibold mb-1">业务项目挖掘</h2>
          <p className="text-xs text-mist mb-5">用 STAR 画布梳理你的项目经历，自动生成面试陈述。</p>
          <ProjectTab />
        </section>
      ) : null}

      {tab === "interview" ? (
        <section>
          <h2 className="font-display text-xl font-semibold mb-1">面试技巧提升</h2>
          <p className="text-xs text-mist mb-5">按方向筛选高频面试题，展开查看答题要点。</p>
          <InterviewTab />
        </section>
      ) : null}
    </div>
  );
}
