import { useCallback, useRef, useState } from "react";
import type { AgentEvent, AgentName, AgentState, AnalysisResult } from "./types";

const WS_BASE = import.meta.env.VITE_API_WS_URL ?? "ws://127.0.0.1:8000";

const initialAgents: Record<AgentName, AgentState> = {
  news: { status: "pending", message: "Waiting to start" },
  technicals: { status: "pending", message: "Waiting to start" },
  sentiment: { status: "pending", message: "Waiting to start" },
  supervisor: { status: "pending", message: "Waiting to start" },
};

export function useAnalysis() {
  const [agents, setAgents] = useState<Record<AgentName, AgentState>>(initialAgents);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const run = useCallback((ticker: string) => {
    if (!ticker.trim()) return;

    wsRef.current?.close();
    setAgents(initialAgents);
    setResult(null);
    setError(null);
    setIsRunning(true);

    const ws = new WebSocket(`${WS_BASE}/ws/analyze/${encodeURIComponent(ticker.trim().toUpperCase())}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "agent_event") {
        const payload = msg.payload as AgentEvent;
        setAgents((prev) => ({
          ...prev,
          [payload.agent]: { status: payload.status, message: payload.message },
        }));
      } else if (msg.type === "result") {
        setResult(msg.payload as AnalysisResult);
        setIsRunning(false);
      } else if (msg.type === "error") {
        setError(msg.payload.message ?? "Something went wrong");
        setIsRunning(false);
      }
    };

    ws.onerror = () => {
      setError("Could not reach the analysis server. Is the backend running?");
      setIsRunning(false);
    };

    ws.onclose = () => {
      setIsRunning((running) => running && false);
    };
  }, []);

  return { agents, result, error, isRunning, run };
}
