import type { NewsResult, SentimentResult } from "../types";
import { SignalPill } from "./Signal";

function timeAgo(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NewsFeed({ news, sentiment }: { news: NewsResult; sentiment: SentimentResult }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">News &amp; Sentiment Agents</p>
          <p className="text-xs text-white/40">
            {sentiment.positive_count} positive &middot; {sentiment.neutral_count} neutral &middot;{" "}
            {sentiment.negative_count} negative
          </p>
        </div>
        <SignalPill signal={sentiment.signal} label={`avg ${sentiment.average_score >= 0 ? "+" : ""}${sentiment.average_score.toFixed(2)}`} />
      </div>

      <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
        {news.items.length === 0 && (
          <p className="py-6 text-center text-sm text-white/30">No recent headlines found.</p>
        )}
        {news.items.map((item, i) => (
          <a
            key={i}
            href={item.link}
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl border border-white/5 bg-white/[0.015] p-3 transition hover:border-white/15 hover:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-snug text-white/85">{item.title}</p>
              {item.sentiment && (
                <span className="shrink-0">
                  <SignalPill signal={item.sentiment} />
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-white/35">
              {item.publisher}
              {item.published_at ? ` · ${timeAgo(item.published_at)}` : ""}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
}
