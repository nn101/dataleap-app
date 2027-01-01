import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  Compass,
  Layers,
  Menu,
  TrendingUp,
  X,
} from "lucide-react";
import { useLearningStore } from "@/store/learningStore";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/courses", label: "分级课程", desc: "课程体系与 30 天计划", icon: BookOpen },
  { to: "/modules", label: "互动模块", desc: "技能图谱与实战演练", icon: Layers },
  { to: "/progress", label: "进度追踪", desc: "打卡、雷达与能力明细", icon: Activity },
  { to: "/path", label: "路径推荐", desc: "能力诊断与个性化路径", icon: Compass },
  { to: "/assessment", label: "效果评估", desc: "模块测验与综合测评", icon: ClipboardCheck },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold to-gold-soft flex items-center justify-center shadow-lg shadow-gold/20">
        <TrendingUp className="h-5 w-5 text-ink-950" />
      </div>
      <div>
        <div className="font-display text-lg font-semibold leading-tight text-paper-100">
          数跃 <span className="text-gradient-gold">DataLeap</span>
        </div>
        <div className="text-[10px] tracking-[0.2em] text-mist uppercase">Data Analyst Growth</div>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all",
                isActive
                  ? "bg-ink-800 border border-gold/30 text-paper-100"
                  : "border border-transparent text-mist-soft hover:bg-ink-800/60 hover:text-paper-100",
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    "h-4 w-4 mt-0.5 shrink-0",
                    isActive ? "text-gold" : "text-mist group-hover:text-gold-soft",
                  )}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="block text-[11px] text-mist truncate">{item.desc}</span>
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const completedCourses = useLearningStore((s) => s.completedCourses.length);
  const completedModules = useLearningStore((s) => s.completedModules.length);
  const activity = useLearningStore((s) => s.activity);
  const activeDays = Object.keys(activity).length;

  return (
    <div className="min-h-screen bg-ink-900 text-paper-100">
      {/* 桌面侧边栏 */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-72 flex-col border-r border-paper-100/10 bg-ink-950/80 backdrop-blur-xl px-5 py-6 z-30">
        <Brand />
        <div className="mt-8 flex-1">
          <div className="text-[10px] font-semibold tracking-[0.2em] text-mist uppercase mb-3 px-2">
            学习空间
          </div>
          <NavList />
        </div>
        <div className="rounded-2xl border border-paper-100/10 bg-ink-900/60 p-4">
          <div className="text-xs text-mist mb-3">当前学习进度</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="font-mono text-lg text-gold">{completedCourses}</div>
              <div className="text-[10px] text-mist">完成课程</div>
            </div>
            <div>
              <div className="font-mono text-lg text-teal">{completedModules}</div>
              <div className="text-[10px] text-mist">完成模块</div>
            </div>
            <div>
              <div className="font-mono text-lg text-paper-100">{activeDays}</div>
              <div className="text-[10px] text-mist">活跃天数</div>
            </div>
          </div>
        </div>
      </aside>

      {/* 移动端顶栏 */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-paper-100/10 bg-ink-950/90 backdrop-blur-xl px-4 py-3">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg border border-paper-100/10 p-2 text-paper-100"
          aria-label="打开导航"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* 移动端抽屉 */}
      {open ? (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-ink-950 border-r border-paper-100/10 p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <Brand />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-paper-100/10 p-2 text-paper-100"
                aria-label="关闭导航"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <main className="lg:pl-72">
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
