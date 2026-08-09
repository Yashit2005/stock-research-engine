export type Signal = "bullish" | "bearish" | "neutral";
export type AgentName = "news" | "technicals" | "sentiment" | "supervisor";
export type AgentStatus = "pending" | "running" | "done" | "error";

export interface PricePoint {
  date: string;
  close: number;
}

export interface TechnicalsResult {
  signal: Signal;
  confidence: number;
  last_price: number;
  change_1d_pct: number;
  change_1m_pct: number;
  sma20: number;
  sma50: number;
  rsi14: number;
  macd: number;
  macd_signal: number;
  week52_high: number;
  week52_low: number;
  avg_volume20: number;
  rationale: string[];
  series: PricePoint[];
}

export interface NewsItem {
  title: string;
  publisher: string;
  link: string;
  published_at?: string | null;
  sentiment?: Signal | null;
  sentiment_score?: number | null;
}

export interface NewsResult {
  items: NewsItem[];
}

export interface SentimentResult {
  signal: Signal;
  confidence: number;
  average_score: number;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  scored_items: NewsItem[];
  rationale: string[];
}

export interface SupervisorResult {
  verdict: "BUY" | "HOLD" | "SELL";
  signal: Signal;
  confidence: number;
  rationale: string[];
  weights: Record<string, number>;
}

export interface AnalysisResult {
  ticker: string;
  technicals: TechnicalsResult;
  news: NewsResult;
  sentiment: SentimentResult;
  supervisor: SupervisorResult;
}

export interface AgentEvent {
  agent: AgentName;
  status: "running" | "done" | "error";
  message: string;
  data?: Record<string, unknown> | null;
}

export interface AgentState {
  status: AgentStatus;
  message: string;
}
