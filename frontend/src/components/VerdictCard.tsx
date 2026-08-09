import { motion } from "framer-motion";
import type { SupervisorResult } from "../types";
import { ConfidenceGauge } from "./ConfidenceGauge";
import { SignalPill } from "./Signal";

const VERDICT_STYLE: Record<SupervisorResult["verdict"], string> = {
  BUY: "text-emerald-400",
  SELL: "text-rose-400",
  HOLD: "text-amber-400",
};

export function VerdictCard({ ticker, supervisor }: { ticker: string; supervisor: SupervisorResult }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.01] p-6 sm:p-8"
    >
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center sm:text-left">
          <p className="text-xs uppercase tracking-widest text-white/40">Supervisor verdict for {ticker}</p>
          <p className={`mt-1 text-5xl font-bold tracking-tight ${VERDICT_STYLE[supervisor.verdict]}`}>
            {supervisor.verdict}
          </p>
          <div className="mt-3 flex justify-center sm:justify-start">
            <SignalPill signal={supervisor.signal} />
          </div>
        </div>
        <ConfidenceGauge confidence={supervisor.confidence} signal={supervisor.signal} />
      </div>

      <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
        {supervisor.rationale.map((line, i) => (
          <p key={i} className="flex gap-2 text-sm text-white/60">
            <span className="text-white/25">&bull;</span>
            {line}
          </p>
        ))}
      </div>
    </motion.div>
  );
}
