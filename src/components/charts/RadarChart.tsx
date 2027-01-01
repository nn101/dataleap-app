export interface RadarSeries {
  name: string;
  color: string;
  values: number[];
}

interface RadarChartProps {
  labels: string[];
  series: RadarSeries[];
  size?: number;
  max?: number;
}

function polar(cx: number, cy: number, radius: number, angle: number) {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
}

export function RadarChart({ labels, series, size = 340, max = 100 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 54;
  const count = labels.length;
  const levels = [20, 40, 60, 80, 100];

  const angleAt = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / count;

  const pointsFor = (values: number[]) =>
    values
      .map((value, i) => {
        const r = (Math.max(0, Math.min(max, value)) / max) * radius;
        const [x, y] = polar(cx, cy, r, angleAt(i));
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[420px]"
        role="img"
        aria-label="能力雷达图"
      >
        {levels.map((level) => {
          const r = (level / max) * radius;
          const pts = labels
            .map((_, i) => {
              const [x, y] = polar(cx, cy, r, angleAt(i));
              return `${x.toFixed(2)},${y.toFixed(2)}`;
            })
            .join(" ");
          return (
            <polygon
              key={level}
              points={pts}
              fill="none"
              stroke="rgba(245,240,230,0.10)"
              strokeWidth={1}
            />
          );
        })}

        {labels.map((label, i) => {
          const [x, y] = polar(cx, cy, radius, angleAt(i));
          const [lx, ly] = polar(cx, cy, radius + 24, angleAt(i));
          const anchor = Math.abs(lx - cx) < 4 ? "middle" : lx > cx ? "start" : "end";
          return (
            <g key={label}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(245,240,230,0.08)" strokeWidth={1} />
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill="#B8BDC8"
                fontSize={11}
              >
                {label}
              </text>
            </g>
          );
        })}

        {series.map((s) => (
          <polygon
            key={s.name}
            points={pointsFor(s.values)}
            fill={s.color}
            fillOpacity={0.14}
            stroke={s.color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        ))}

        {series.map((s) =>
          s.values.map((value, i) => {
            const r = (Math.max(0, Math.min(max, value)) / max) * radius;
            const [x, y] = polar(cx, cy, r, angleAt(i));
            return <circle key={`${s.name}-${i}`} cx={x} cy={y} r={3} fill={s.color} />;
          }),
        )}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-2">
        {series.map((s) => (
          <div key={s.name} className="flex items-center gap-2 text-xs text-mist-soft">
            <span className="inline-block w-3 h-3 rounded-sm" style={{ background: s.color }} />
            {s.name}
          </div>
        ))}
      </div>
    </div>
  );
}
