import asyncio

import numpy as np
import pandas as pd
import yfinance as yf

from ..models import PricePoint, TechnicalsResult


def _rsi(close: pd.Series, period: int = 14) -> float:
    delta = close.diff()
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    avg_gain = gain.rolling(period).mean()
    avg_loss = loss.rolling(period).mean()
    rs = avg_gain / avg_loss.replace(0, np.nan)
    rsi = 100 - (100 / (1 + rs))
    return float(rsi.iloc[-1]) if not pd.isna(rsi.iloc[-1]) else 50.0


def _macd(close: pd.Series) -> tuple[float, float]:
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    macd_line = ema12 - ema26
    signal_line = macd_line.ewm(span=9, adjust=False).mean()
    return float(macd_line.iloc[-1]), float(signal_line.iloc[-1])


def _compute(ticker: str) -> TechnicalsResult:
    hist = yf.Ticker(ticker).history(period="1y", interval="1d")
    if hist.empty:
        raise ValueError(f"No price history found for '{ticker}'")

    close = hist["Close"]
    last_price = float(close.iloc[-1])
    change_1d_pct = float((close.iloc[-1] / close.iloc[-2] - 1) * 100) if len(close) > 1 else 0.0
    change_1m_pct = float((close.iloc[-1] / close.iloc[-22] - 1) * 100) if len(close) > 22 else 0.0

    sma20 = float(close.rolling(20).mean().iloc[-1])
    sma50 = float(close.rolling(50).mean().iloc[-1]) if len(close) >= 50 else sma20
    rsi14 = _rsi(close)
    macd, macd_signal = _macd(close)
    week52_high = float(close.max())
    week52_low = float(close.min())
    avg_volume20 = float(hist["Volume"].rolling(20).mean().iloc[-1])

    rationale: list[str] = []
    score = 0.0

    if last_price > sma20 > sma50:
        score += 1.0
        rationale.append(f"Price (${last_price:.2f}) is above both SMA20 (${sma20:.2f}) and SMA50 (${sma50:.2f}), an uptrend structure.")
    elif last_price < sma20 < sma50:
        score -= 1.0
        rationale.append(f"Price (${last_price:.2f}) is below both SMA20 (${sma20:.2f}) and SMA50 (${sma50:.2f}), a downtrend structure.")
    else:
        rationale.append(f"Price is mixed relative to SMA20 (${sma20:.2f}) / SMA50 (${sma50:.2f}), no clear trend.")

    if rsi14 >= 70:
        score -= 0.5
        rationale.append(f"RSI14 at {rsi14:.1f} signals overbought conditions.")
    elif rsi14 <= 30:
        score += 0.5
        rationale.append(f"RSI14 at {rsi14:.1f} signals oversold conditions, possible bounce.")
    else:
        rationale.append(f"RSI14 at {rsi14:.1f} is in a neutral range.")

    if macd > macd_signal:
        score += 0.5
        rationale.append("MACD is above its signal line, bullish momentum.")
    else:
        score -= 0.5
        rationale.append("MACD is below its signal line, bearish momentum.")

    if change_1d_pct > 0:
        score += 0.2
    elif change_1d_pct < 0:
        score -= 0.2

    if score >= 0.8:
        signal = "bullish"
    elif score <= -0.8:
        signal = "bearish"
    else:
        signal = "neutral"

    confidence = float(min(95.0, 50 + abs(score) * 20))

    series = [
        PricePoint(date=str(idx.date()), close=round(float(val), 2))
        for idx, val in close.tail(90).items()
    ]

    return TechnicalsResult(
        signal=signal,
        confidence=round(confidence, 1),
        last_price=round(last_price, 2),
        change_1d_pct=round(change_1d_pct, 2),
        change_1m_pct=round(change_1m_pct, 2),
        sma20=round(sma20, 2),
        sma50=round(sma50, 2),
        rsi14=round(rsi14, 1),
        macd=round(macd, 3),
        macd_signal=round(macd_signal, 3),
        week52_high=round(week52_high, 2),
        week52_low=round(week52_low, 2),
        avg_volume20=round(avg_volume20, 0),
        rationale=rationale,
        series=series,
    )


async def run(ticker: str) -> TechnicalsResult:
    return await asyncio.to_thread(_compute, ticker)
