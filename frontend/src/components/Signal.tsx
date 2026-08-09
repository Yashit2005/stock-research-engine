import type { Signal as SignalType } from "../types";

const STYLES: Record<SignalType, { bg: string; text: string; ring: string; dot: string }> = {
  bullish: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    ring: "ring-emerald-500/30",
    dot: "bg-emerald-400",
  },
  bearish: {
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    ring: "ring-rose-500/30",
    dot: "bg-rose-400",
  },
  neutral: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    ring: "ring-amber-500/30",
    dot: "bg-amber-400",
  },
};

export function signalStyles(signal: SignalType) {
  return STYLES[signal];
}

export function SignalPill({ signal, label }: { signal: SignalType; label?: string }) {
  const s = STYLES[signal];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${s.bg} ${s.text} ${s.ring}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {label ?? signal}
    </span>
  );
}
