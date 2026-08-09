from ..models import SentimentResult, SupervisorResult, TechnicalsResult

SIGNAL_SCORE = {"bullish": 1.0, "neutral": 0.0, "bearish": -1.0}

WEIGHTS = {"technicals": 0.55, "sentiment": 0.30, "momentum": 0.15}


def synthesize(technicals: TechnicalsResult, sentiment: SentimentResult) -> SupervisorResult:
    technicals_component = SIGNAL_SCORE[technicals.signal] * (technicals.confidence / 100)
    sentiment_component = SIGNAL_SCORE[sentiment.signal] * (sentiment.confidence / 100)
    momentum_component = max(-1.0, min(1.0, technicals.change_1m_pct / 10))

    weighted = (
        WEIGHTS["technicals"] * technicals_component
        + WEIGHTS["sentiment"] * sentiment_component
        + WEIGHTS["momentum"] * momentum_component
    )

    if weighted >= 0.25:
        signal = "bullish"
        verdict = "BUY"
    elif weighted <= -0.25:
        signal = "bearish"
        verdict = "SELL"
    else:
        signal = "neutral"
        verdict = "HOLD"

    confidence = round(min(97.0, 50 + abs(weighted) * 60), 1)

    rationale = [
        f"Technicals agent reports {technicals.signal.upper()} ({technicals.confidence:.0f}% confidence), weighted {WEIGHTS['technicals']:.0%}.",
        f"Sentiment agent reports {sentiment.signal.upper()} ({sentiment.confidence:.0f}% confidence) from recent headlines, weighted {WEIGHTS['sentiment']:.0%}.",
        f"1-month price momentum of {technicals.change_1m_pct:+.1f}% contributes {WEIGHTS['momentum']:.0%} of the score.",
        f"Combined weighted signal is {weighted:+.2f}, resulting in a {verdict} call at {confidence:.0f}% confidence.",
    ]

    return SupervisorResult(
        verdict=verdict,
        signal=signal,
        confidence=confidence,
        rationale=rationale,
        weights=WEIGHTS,
    )
