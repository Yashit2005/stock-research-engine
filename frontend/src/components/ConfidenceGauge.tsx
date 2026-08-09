import type { Signal } from "../types";

const STROKE_CLASS: Record<Signal, string> = {
  bullish: "stroke-emerald-400",
  bearish: "stroke-rose-400",
  neutral: "stroke-amber-400",
};

export function ConfidenceGauge({ confidence, signal }: { confidence: number; signal: Signal }) {
  const size = 112;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - confidence / 100);
  const colorClass = STROKE_CLASS[signal];

  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className={colorClass}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-semibold text-white">{Math.round(confidence)}%</span>
        <span className="text-[10px] uppercase tracking-wide text-white/40">confidence</span>
      </div>
    </div>
  );
}
