from typing import Literal, Optional

from pydantic import BaseModel

Signal = Literal["bullish", "bearish", "neutral"]


class PricePoint(BaseModel):
    date: str
    close: float


class TechnicalsResult(BaseModel):
    signal: Signal
    confidence: float
    last_price: float
    change_1d_pct: float
    change_1m_pct: float
    sma20: float
    sma50: float
    rsi14: float
    macd: float
    macd_signal: float
    week52_high: float
    week52_low: float
    avg_volume20: float
    rationale: list[str]
    series: list[PricePoint]


class NewsItem(BaseModel):
    title: str
    publisher: str
    link: str
    published_at: Optional[str] = None
    sentiment: Optional[Signal] = None
    sentiment_score: Optional[float] = None


class NewsResult(BaseModel):
    items: list[NewsItem]


class SentimentResult(BaseModel):
    signal: Signal
    confidence: float
    average_score: float
    positive_count: int
    negative_count: int
    neutral_count: int
    scored_items: list[NewsItem]
    rationale: list[str]


class SupervisorResult(BaseModel):
    verdict: Literal["BUY", "HOLD", "SELL"]
    signal: Signal
    confidence: float
    rationale: list[str]
    weights: dict[str, float]


class AnalysisResult(BaseModel):
    ticker: str
    technicals: TechnicalsResult
    news: NewsResult
    sentiment: SentimentResult
    supervisor: SupervisorResult


class AgentEvent(BaseModel):
    agent: Literal["news", "technicals", "sentiment", "supervisor"]
    status: Literal["running", "done", "error"]
    message: str
    data: Optional[dict] = None
