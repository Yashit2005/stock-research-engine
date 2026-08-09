import re

from ..models import NewsItem, NewsResult, SentimentResult

POSITIVE_WORDS = {
    "beat", "beats", "beating", "surge", "surges", "surged", "record", "upgrade", "upgraded",
    "growth", "strong", "buy", "outperform", "rally", "rallies", "profit", "profits", "gain",
    "gains", "bullish", "soar", "soars", "soared", "exceed", "exceeds", "exceeded", "boom",
    "expansion", "positive", "rise", "rises", "rising", "rose", "top", "tops", "topped",
    "win", "wins", "winning", "breakthrough", "optimistic", "upbeat", "boost", "boosts",
    "jump", "jumps", "jumped", "rebound", "rebounds", "recovery", "innovative", "leader",
    "leading", "success", "successful", "milestone", "partnership", "expand", "expands",
}

NEGATIVE_WORDS = {
    "miss", "misses", "missed", "plunge", "plunges", "plunged", "downgrade", "downgraded",
    "decline", "declines", "declined", "weak", "sell", "underperform", "crash", "crashes",
    "loss", "losses", "bearish", "slump", "slumps", "cut", "cuts", "cutting", "lawsuit",
    "investigation", "recall", "fraud", "layoff", "layoffs", "bankrupt", "bankruptcy",
    "warn", "warns", "warning", "fall", "falls", "falling", "fell", "drop", "drops",
    "dropped", "concern", "concerns", "risk", "risks", "risky", "probe", "scandal",
    "delay", "delays", "delayed", "shortage", "recession", "volatile", "volatility",
    "sued", "sue", "suing", "penalty", "fine", "fines", "downturn", "struggle", "struggles",
}

_WORD_RE = re.compile(r"[a-zA-Z']+")


def _score_headline(title: str) -> float:
    words = [w.lower() for w in _WORD_RE.findall(title)]
    if not words:
        return 0.0
    pos = sum(1 for w in words if w in POSITIVE_WORDS)
    neg = sum(1 for w in words if w in NEGATIVE_WORDS)
    if pos == 0 and neg == 0:
        return 0.0
    return (pos - neg) / max(pos + neg, 1)


def analyze(news: NewsResult) -> SentimentResult:
    scored_items: list[NewsItem] = []
    scores: list[float] = []

    for item in news.items:
        score = _score_headline(item.title)
        scores.append(score)
        label = "bullish" if score > 0.15 else "bearish" if score < -0.15 else "neutral"
        scored_items.append(item.model_copy(update={"sentiment": label, "sentiment_score": round(score, 2)}))

    positive_count = sum(1 for s in scores if s > 0.15)
    negative_count = sum(1 for s in scores if s < -0.15)
    neutral_count = len(scores) - positive_count - negative_count
    average_score = sum(scores) / len(scores) if scores else 0.0

    if average_score > 0.1:
        signal = "bullish"
    elif average_score < -0.1:
        signal = "bearish"
    else:
        signal = "neutral"

    confidence = float(min(90.0, 45 + abs(average_score) * 100))

    rationale = [
        f"Scored {len(scores)} recent headlines: {positive_count} positive, {negative_count} negative, {neutral_count} neutral.",
        f"Average headline sentiment score is {average_score:+.2f} (range -1 to +1).",
    ]
    if not scores:
        rationale = ["No recent news headlines were available to score."]

    return SentimentResult(
        signal=signal,
        confidence=round(confidence, 1) if scores else 40.0,
        average_score=round(average_score, 3),
        positive_count=positive_count,
        negative_count=negative_count,
        neutral_count=neutral_count,
        scored_items=scored_items,
        rationale=rationale,
    )
