import type {
  AnalysisResult,
  NewsItem,
  PricePoint,
  SentimentResult,
  Signal,
  SupervisorResult,
  TechnicalsResult,
} from "./types";

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sma(values: number[], period: number, i: number): number {
  const start = Math.max(0, i - period + 1);
  const slice = values.slice(start, i + 1);
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

function rsi(values: number[], period = 14): number {
  const deltas = values.slice(1).map((v, i) => v - values[i]);
  const recent = deltas.slice(-period);
  const gains = recent.filter((d) => d > 0).reduce((a, b) => a + b, 0) / period;
  const losses = -recent.filter((d) => d < 0).reduce((a, b) => a + b, 0) / period;
  if (losses === 0) return 70;
  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
}

function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    out.push(values[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function macd(values: number[]): { macd: number; signal: number } {
  const ema12 = ema(values, 12);
  const ema26 = ema(values, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = ema(macdLine, 9);
  return { macd: macdLine[macdLine.length - 1], signal: signalLine[signalLine.length - 1] };
}

const POSITIVE_WORDS = [
  "beats", "surge", "record", "upgrade", "strong", "outperform", "rallies",
  "soar", "growth", "bullish", "breakthrough",
];
const NEGATIVE_WORDS = [
  "misses", "plunges", "downgrade", "weak", "underperform", "lawsuit",
  "bearish", "warns", "fall", "concerns", "delays",
];

const POSITIVE_HEADLINES = [
  (t: string) => `${t} beats quarterly earnings expectations, shares surge`,
  (t: string) => `Analysts upgrade ${t} after strong revenue growth`,
  (t: string) => `${t} stock rallies on record product demand`,
  (t: string) => `${t} shares soar as investors turn bullish on outlook`,
  (t: string) => `${t} announces breakthrough partnership with major supplier`,
];
const NEGATIVE_HEADLINES = [
  (t: string) => `${t} misses earnings expectations as shares fall`,
  (t: string) => `Analysts downgrade ${t} citing weak demand`,
  (t: string) => `${t} stock plunges after disappointing guidance`,
  (t: string) => `${t} faces lawsuit over supply chain practices`,
  (t: string) => `Wall Street warns on ${t} amid margin concerns`,
];
const NEUTRAL_HEADLINES = [
  (t: string) => `${t} reports quarterly results in line with expectations`,
  (t: string) => `${t} announces new product roadmap for next year`,
  (t: string) => `Wall Street reviews ${t} ahead of upcoming earnings call`,
  (t: string) => `${t} holds investor day, outlines long-term strategy`,
  (t: string) => `${t} confirms leadership changes in latest filing`,
];

const PUBLISHERS = ["MarketWatch", "Reuters", "Bloomberg", "Yahoo Finance", "Barron's", "CNBC", "Motley Fool"];

function tokenize(title: string): string[] {
  return (title.toLowerCase().match(/[a-z']+/g) ?? []);
}

function scoreHeadline(title: string): number {
  const words = tokenize(title);
  const pos = words.filter((w) => POSITIVE_WORDS.includes(w)).length;
  const neg = words.filter((w) => NEGATIVE_WORDS.includes(w)).length;
  if (pos === 0 && neg === 0) return 0;
  return (pos - neg) / Math.max(pos + neg, 1);
}

function buildNews(ticker: string, rand: () => number): NewsItem[] {
  const items: NewsItem[] = [];
  for (let i = 0; i < 8; i++) {
    const bucket = rand();
    const pool = bucket < 0.4 ? POSITIVE_HEADLINES : bucket < 0.7 ? NEUTRAL_HEADLINES : NEGATIVE_HEADLINES;
    const template = pool[Math.floor(rand() * pool.length)];
    const title = template(ticker);
    const score = scoreHeadline(title);
    const sentiment: Signal = score > 0.15 ? "bullish" : score < -0.15 ? "bearish" : "neutral";
    items.push({
      title,
      publisher: PUBLISHERS[Math.floor(rand() * PUBLISHERS.length)],
      link: "#",
      published_at: new Date(Date.now() - Math.floor(rand() * 48) * 3600_000).toISOString(),
      sentiment,
      sentiment_score: Math.round(score * 100) / 100,
    });
  }
  return items;
}

function buildTechnicals(rand: () => number): TechnicalsResult {
  const basePrice = 40 + rand() * 380;
  const days = 90;
  const closes: number[] = [basePrice];
  const drift = (rand() - 0.48) * 0.6;
  for (let i = 1; i < days; i++) {
    const noise = (rand() - 0.5) * (basePrice * 0.02);
    closes.push(Math.max(1, closes[i - 1] + drift + noise));
  }

  const lastPrice = closes[closes.length - 1];
  const sma20 = sma(closes, 20, closes.length - 1);
  const sma50 = sma(closes, 50, closes.length - 1);
  const rsi14 = rsi(closes);
  const { macd: macdVal, signal: macdSignal } = macd(closes);
  const change1d = ((lastPrice / closes[closes.length - 2] - 1) * 100) || 0;
  const change1m = ((lastPrice / closes[Math.max(0, closes.length - 22)] - 1) * 100) || 0;

  const rationale: string[] = [];
  let score = 0;

  if (lastPrice > sma20 && sma20 > sma50) {
    score += 1;
    rationale.push(`Price ($${lastPrice.toFixed(2)}) is above both SMA20 ($${sma20.toFixed(2)}) and SMA50 ($${sma50.toFixed(2)}), an uptrend structure.`);
  } else if (lastPrice < sma20 && sma20 < sma50) {
    score -= 1;
    rationale.push(`Price ($${lastPrice.toFixed(2)}) is below both SMA20 ($${sma20.toFixed(2)}) and SMA50 ($${sma50.toFixed(2)}), a downtrend structure.`);
  } else {
    rationale.push(`Price is mixed relative to SMA20 ($${sma20.toFixed(2)}) / SMA50 ($${sma50.toFixed(2)}), no clear trend.`);
  }

  if (rsi14 >= 70) {
    score -= 0.5;
    rationale.push(`RSI14 at ${rsi14.toFixed(1)} signals overbought conditions.`);
  } else if (rsi14 <= 30) {
    score += 0.5;
    rationale.push(`RSI14 at ${rsi14.toFixed(1)} signals oversold conditions, possible bounce.`);
  } else {
    rationale.push(`RSI14 at ${rsi14.toFixed(1)} is in a neutral range.`);
  }

  if (macdVal > macdSignal) {
    score += 0.5;
    rationale.push("MACD is above its signal line, bullish momentum.");
  } else {
    score -= 0.5;
    rationale.push("MACD is below its signal line, bearish momentum.");
  }

  score += change1d > 0 ? 0.2 : change1d < 0 ? -0.2 : 0;

  const signal: Signal = score >= 0.8 ? "bullish" : score <= -0.8 ? "bearish" : "neutral";
  const confidence = Math.min(95, 50 + Math.abs(score) * 20);

  const series: PricePoint[] = closes.map((close, i) => ({
    date: new Date(Date.now() - (days - i) * 86_400_000).toISOString().slice(0, 10),
    close: Math.round(close * 100) / 100,
  }));

  return {
    signal,
    confidence: Math.round(confidence * 10) / 10,
    last_price: Math.round(lastPrice * 100) / 100,
    change_1d_pct: Math.round(change1d * 100) / 100,
    change_1m_pct: Math.round(change1m * 100) / 100,
    sma20: Math.round(sma20 * 100) / 100,
    sma50: Math.round(sma50 * 100) / 100,
    rsi14: Math.round(rsi14 * 10) / 10,
    macd: Math.round(macdVal * 1000) / 1000,
    macd_signal: Math.round(macdSignal * 1000) / 1000,
    week52_high: Math.round(Math.max(...closes) * 100) / 100,
    week52_low: Math.round(Math.min(...closes) * 100) / 100,
    avg_volume20: Math.round((5_000_000 + rand() * 40_000_000) / 1000) * 1000,
    rationale,
    series,
  };
}

function buildSentiment(items: NewsItem[]): SentimentResult {
  const scores = items.map((i) => i.sentiment_score ?? 0);
  const positive_count = items.filter((i) => i.sentiment === "bullish").length;
  const negative_count = items.filter((i) => i.sentiment === "bearish").length;
  const neutral_count = items.length - positive_count - negative_count;
  const average = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const signal: Signal = average > 0.1 ? "bullish" : average < -0.1 ? "bearish" : "neutral";
  const confidence = Math.min(90, 45 + Math.abs(average) * 100);

  return {
    signal,
    confidence: Math.round(confidence * 10) / 10,
    average_score: Math.round(average * 1000) / 1000,
    positive_count,
    negative_count,
    neutral_count,
    scored_items: items,
    rationale: [
      `Scored ${items.length} recent headlines: ${positive_count} positive, ${negative_count} negative, ${neutral_count} neutral.`,
      `Average headline sentiment score is ${average >= 0 ? "+" : ""}${average.toFixed(2)} (range -1 to +1).`,
    ],
  };
}

const SIGNAL_SCORE: Record<Signal, number> = { bullish: 1, neutral: 0, bearish: -1 };
const WEIGHTS = { technicals: 0.55, sentiment: 0.3, momentum: 0.15 };

function buildSupervisor(technicals: TechnicalsResult, sentiment: SentimentResult): SupervisorResult {
  const technicalsComponent = SIGNAL_SCORE[technicals.signal] * (technicals.confidence / 100);
  const sentimentComponent = SIGNAL_SCORE[sentiment.signal] * (sentiment.confidence / 100);
  const momentumComponent = Math.max(-1, Math.min(1, technicals.change_1m_pct / 10));

  const weighted =
    WEIGHTS.technicals * technicalsComponent +
    WEIGHTS.sentiment * sentimentComponent +
    WEIGHTS.momentum * momentumComponent;

  const signal: Signal = weighted >= 0.25 ? "bullish" : weighted <= -0.25 ? "bearish" : "neutral";
  const verdict = signal === "bullish" ? "BUY" : signal === "bearish" ? "SELL" : "HOLD";
  const confidence = Math.min(97, 50 + Math.abs(weighted) * 60);

  return {
    verdict,
    signal,
    confidence: Math.round(confidence * 10) / 10,
    weights: WEIGHTS,
    rationale: [
      `Technicals agent reports ${technicals.signal.toUpperCase()} (${technicals.confidence.toFixed(0)}% confidence), weighted ${Math.round(WEIGHTS.technicals * 100)}%.`,
      `Sentiment agent reports ${sentiment.signal.toUpperCase()} (${sentiment.confidence.toFixed(0)}% confidence) from recent headlines, weighted ${Math.round(WEIGHTS.sentiment * 100)}%.`,
      `1-month price momentum of ${technicals.change_1m_pct >= 0 ? "+" : ""}${technicals.change_1m_pct.toFixed(1)}% contributes ${Math.round(WEIGHTS.momentum * 100)}% of the score.`,
      `Combined weighted signal is ${weighted >= 0 ? "+" : ""}${weighted.toFixed(2)}, resulting in a ${verdict} call at ${confidence.toFixed(0)}% confidence.`,
    ],
  };
}

export function buildMockAnalysis(ticker: string): AnalysisResult {
  const rand = mulberry32(hashSeed(ticker));
  const technicals = buildTechnicals(rand);
  const newsItems = buildNews(ticker, rand);
  const sentiment = buildSentiment(newsItems);
  const supervisor = buildSupervisor(technicals, sentiment);

  return {
    ticker,
    technicals,
    news: { items: newsItems },
    sentiment,
    supervisor,
  };
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runMockAnalysis(
  ticker: string,
  onEvent: (agent: "news" | "technicals" | "sentiment" | "supervisor", status: "running" | "done", message: string) => void,
): Promise<AnalysisResult> {
  const result = buildMockAnalysis(ticker);

  onEvent("news", "running", `Fetching recent headlines for ${ticker}...`);
  onEvent("technicals", "running", `Pulling price history and computing indicators for ${ticker}...`);
  await delay(650);
  onEvent("technicals", "done", `Signal: ${result.technicals.signal.toUpperCase()} (${result.technicals.confidence.toFixed(0)}% confidence).`);
  await delay(250);
  onEvent("news", "done", `Found ${result.news.items.length} recent headlines.`);

  await delay(300);
  onEvent("sentiment", "running", "Scoring headline sentiment with finance lexicon...");
  await delay(500);
  onEvent("sentiment", "done", `Signal: ${result.sentiment.signal.toUpperCase()} (${result.sentiment.confidence.toFixed(0)}% confidence).`);

  await delay(300);
  onEvent("supervisor", "running", "Synthesizing agent outputs into a final verdict...");
  await delay(600);
  onEvent("supervisor", "done", `Verdict: ${result.supervisor.verdict} (${result.supervisor.confidence.toFixed(0)}% confidence).`);

  return result;
}
