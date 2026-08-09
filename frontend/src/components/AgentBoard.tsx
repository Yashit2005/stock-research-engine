import { motion } from "framer-motion";
import type { AgentName, AgentState } from "../types";

const AGENT_META: Record<AgentName, { label: string; description: string }> = {
  news: { label: "News Agent", description: "Live headlines" },
  technicals: { label: "Technicals Agent", description: "Price & indicators" },
  sentiment: { label: "Sentiment Agent", description: "Headline scoring" },
  supervisor: { label: "Supervisor Agent", description: "Synthesizes verdict" },
};

const ORDER: AgentName[] = ["news", "technicals", "sentiment", "supervisor"];

function StatusDot({ status }: { status: AgentState["status"] }) {
  if (status === "running") {
    return (
      <span className="relative flex h-2.5 w-2.5">
        <motion.span
          className="absolute inline-flex h-full w-full rounded-full bg-cyan-400"
          animate={{ opacity: [0.6, 0, 0.6], scale: [1, 1.8, 1] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
        />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
      </span>
    );
  }
  const color =
    status === "done" ? "bg-emerald-400" : status === "error" ? "bg-rose-400" : "bg-white/20";
  return <span className={`inline-flex h-2.5 w-2.5 rounded-full ${color}`} />;
}

export function AgentBoard({ agents }: { agents: Record<AgentName, AgentState> }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {ORDER.map((name, i) => {
        const state = agents[name];
        const meta = AGENT_META[name];
        return (
          <motion.div
            key={name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`rounded-2xl border p-4 transition-colors ${
              state.status === "running"
                ? "border-cyan-400/30 bg-cyan-400/[0.04]"
                : state.status === "done"
                ? "border-emerald-400/20 bg-white/[0.03]"
                : state.status === "error"
                ? "border-rose-400/30 bg-rose-400/[0.04]"
                : "border-white/10 bg-white/[0.02]"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-white">{meta.label}</p>
              <StatusDot status={state.status} />
            </div>
            <p className="mt-1 text-xs text-white/40">{meta.description}</p>
            <p className="mt-3 min-h-[2.5em] text-xs leading-relaxed text-white/60">{state.message}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
