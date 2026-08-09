# Multi-Agent Stock Research Engine

Autonomous financial analysis across news, technicals, and sentiment — four
lightweight agents run concurrently, and a supervisor agent synthesizes their
signals into a single BUY / HOLD / SELL verdict with a confidence score and
plain-language rationale.

**Live demo:** https://yashit2005.github.io/stock-research-engine/ *(static,
runs a simulated agent pipeline with generated data — GitHub Pages can't host
the Python backend; clone the repo and run it locally for live analysis on
real market data, see below)*

## Architecture

```
                 ┌───────────────┐     ┌────────────────────┐
   ticker  ───▶  │  Orchestrator │ ──▶ │   News Agent        │ ─┐
                 │  (asyncio)    │     │   (yfinance news)   │  │
                 └───────────────┘     └────────────────────┘  │
                        │              ┌────────────────────┐  │
                        ├────────────▶ │  Technicals Agent   │  │
                        │              │  (SMA/RSI/MACD)     │  │
                        │              └────────────────────┘  │
                        │                                       ▼
                        │              ┌────────────────────┐  headlines
                        └────────────▶ │  Sentiment Agent    │◀─┘
                                       │  (finance lexicon)  │
                                       └────────────────────┘
                                                │
                                                ▼
                                       ┌────────────────────┐
                                       │  Supervisor Agent   │
                                       │  (weighted synth)   │
                                       └────────────────────┘
                                                │
                                                ▼
                                        BUY / HOLD / SELL
```

- **News Agent** — pulls the latest headlines for a ticker via `yfinance`.
- **Technicals Agent** — pulls 1y of daily price history and computes SMA20/50,
  RSI14, MACD, 52-week range, and volume, deriving a bullish/bearish/neutral
  signal with a confidence score.
- **Sentiment Agent** — scores each headline with a finance-tuned keyword
  lexicon (no external API/model call needed) and aggregates a sentiment
  signal.
- **Supervisor Agent** — combines technicals (55%), sentiment (30%), and 1-month
  price momentum (15%) into a final weighted verdict.

All data comes from free, keyless sources (`yfinance`), so the app runs out of
the box with no API keys or signup.

Progress is streamed to the browser over a WebSocket as each agent starts and
finishes, driving the live agent-status dashboard in the UI.

## Stack

- **Backend**: FastAPI, WebSockets, `yfinance`, `pandas`/`numpy`
- **Frontend**: React + TypeScript (Vite), Tailwind CSS v4, Recharts, Framer Motion

## Running locally

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`). The frontend
talks to the backend at `ws://127.0.0.1:8000` by default — override with a
`VITE_API_WS_URL` env var if the backend runs elsewhere.

## Notes

- Data quality depends entirely on `yfinance`'s free Yahoo Finance feed, so
  results can occasionally be sparse (e.g. thinly-covered tickers).
- The sentiment agent is a transparent keyword lexicon rather than an LLM call
  — deterministic, free, and fast, at the cost of nuance on ambiguous headlines.
