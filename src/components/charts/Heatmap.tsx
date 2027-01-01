import { buildHeatmap } from "@/utils/learning";

interface HeatmapProps {
  activity: Record<string, number>;
  weeks?: number;
}

const LEVEL_CLASSES = [
  "bg-ink-700/70",
  "bg-teal/25",
  "bg-teal/45",
  "bg-teal/70",
  "bg-teal",
];

function levelFor(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

export function Heatmap({ activity, weeks = 16 }: HeatmapProps) {
  const columns = buildHeatmap(activity, weeks);
  const total = Object.values(activity).reduce((sum, n) => sum + n, 0);

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
        {columns.map((column, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {column.map((cell) => (
              <div
                key={cell.date}
                title={`${cell.date}：${cell.count} 次学习活动`}
                className={`h-3 w-3 rounded-[3px] ${LEVEL_CLASSES[levelFor(cell.count)]}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-3 text-[11px] text-mist">
        <span>累计 {total} 次学习活动</span>
        <div className="flex items-center gap-1">
          <span>少</span>
          {LEVEL_CLASSES.map((cls, i) => (
            <span key={i} className={`h-3 w-3 rounded-[3px] ${cls}`} />
          ))}
          <span>多</span>
        </div>
      </div>
    </div>
  );
}
