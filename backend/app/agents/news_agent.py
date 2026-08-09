import asyncio
from datetime import datetime, timezone

import yfinance as yf

from ..models import NewsItem, NewsResult


def _extract(article: dict) -> NewsItem | None:
    content = article.get("content", article)
    title = content.get("title") or article.get("title")
    if not title:
        return None

    publisher = (
        content.get("provider", {}).get("displayName")
        if isinstance(content.get("provider"), dict)
        else article.get("publisher")
    ) or "Unknown"

    link = (
        content.get("canonicalUrl", {}).get("url")
        if isinstance(content.get("canonicalUrl"), dict)
        else article.get("link")
    ) or ""

    published_at = None
    pub_date = content.get("pubDate") or article.get("providerPublishTime")
    if isinstance(pub_date, str):
        published_at = pub_date
    elif isinstance(pub_date, (int, float)):
        published_at = datetime.fromtimestamp(pub_date, tz=timezone.utc).isoformat()

    return NewsItem(title=title, publisher=publisher, link=link, published_at=published_at)


def _fetch(ticker: str) -> NewsResult:
    raw = yf.Ticker(ticker).news or []
    items: list[NewsItem] = []
    for article in raw[:10]:
        item = _extract(article)
        if item:
            items.append(item)
    return NewsResult(items=items)


async def run(ticker: str) -> NewsResult:
    return await asyncio.to_thread(_fetch, ticker)
