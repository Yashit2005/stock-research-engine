import asyncio
from typing import Awaitable, Callable

from .agents import news_agent, sentiment_agent, supervisor_agent, technicals_agent
from .models import AnalysisResult

ProgressCallback = Callable[[str, str, str, dict | None], Awaitable[None]]


async def run_analysis(ticker: str, on_event: ProgressCallback) -> AnalysisResult:
    ticker = ticker.strip().upper()

    async def news_task():
        await on_event("news", "running", f"Fetching recent headlines for {ticker}...", None)
        result = await news_agent.run(ticker)
        await on_event("news", "done", f"Found {len(result.items)} recent headlines.", {"count": len(result.items)})
        return result

    async def technicals_task():
        await on_event("technicals", "running", f"Pulling price history and computing indicators for {ticker}...", None)
        result = await technicals_agent.run(ticker)
        await on_event(
            "technicals",
            "done",
            f"Signal: {result.signal.upper()} ({result.confidence:.0f}% confidence).",
            {"signal": result.signal, "confidence": result.confidence},
        )
        return result

    news_result, technicals_result = await asyncio.gather(news_task(), technicals_task())

    await on_event("sentiment", "running", "Scoring headline sentiment with finance lexicon...", None)
    sentiment_result = sentiment_agent.analyze(news_result)
    await on_event(
        "sentiment",
        "done",
        f"Signal: {sentiment_result.signal.upper()} ({sentiment_result.confidence:.0f}% confidence).",
        {"signal": sentiment_result.signal, "confidence": sentiment_result.confidence},
    )

    await on_event("supervisor", "running", "Synthesizing agent outputs into a final verdict...", None)
    supervisor_result = supervisor_agent.synthesize(technicals_result, sentiment_result)
    await on_event(
        "supervisor",
        "done",
        f"Verdict: {supervisor_result.verdict} ({supervisor_result.confidence:.0f}% confidence).",
        {"verdict": supervisor_result.verdict, "confidence": supervisor_result.confidence},
    )

    news_with_sentiment = news_result.model_copy(update={"items": sentiment_result.scored_items})

    return AnalysisResult(
        ticker=ticker,
        technicals=technicals_result,
        news=news_with_sentiment,
        sentiment=sentiment_result,
        supervisor=supervisor_result,
    )
