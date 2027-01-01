interface RingProgressProps {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}

export function RingProgress({
  value,
  size = 148,
  stroke = 12,
  color = "#D4A24C",
  label,
}: RingProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(245,240,230,0.10)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-semibold text-paper-100">{Math.round(clamped)}%</span>
        {label ? <span className="text-[11px] text-mist mt-0.5">{label}</span> : null}
      </div>
    </div>
  );
}
