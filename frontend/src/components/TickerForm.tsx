import { useState } from "react";

const EXAMPLES = ["AAPL", "MSFT", "NVDA", "TSLA", "AMZN"];

export function TickerForm({
  onSubmit,
  isRunning,
}: {
  onSubmit: (ticker: string) => void;
  isRunning: boolean;
}) {
  const [value, setValue] = useState("");

  const submit = (ticker: string) => {
    if (!ticker.trim() || isRunning) return;
    onSubmit(ticker);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Research any stock in seconds
      </h1>
      <p className="max-w-md text-sm text-white/50">
        Four autonomous agents pull live price data, headlines, and sentiment, then a supervisor
        agent synthesizes it into a single verdict with confidence and rationale.
      </p>

      <form
        className="mt-2 flex w-full items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          placeholder="Enter a ticker, e.g. AAPL"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition focus:border-emerald-400/50 focus:bg-white/[0.07]"
          maxLength={10}
        />
        <button
          type="submit"
          disabled={isRunning || !value.trim()}
          className="rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 px-5 py-3 text-sm font-semibold text-black transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isRunning ? "Running…" : "Analyze"}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {EXAMPLES.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => {
              setValue(sym);
              submit(sym);
            }}
            disabled={isRunning}
            className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60 transition hover:border-white/25 hover:text-white disabled:opacity-40"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
