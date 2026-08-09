export function DemoBanner() {
  return (
    <div className="border-b border-amber-400/20 bg-amber-400/[0.06] px-4 py-2 text-center text-xs text-amber-200/90">
      Demo mode — this deployment simulates the agent pipeline with generated data, no live
      backend is running.{" "}
      <a
        href="https://github.com/Yashit2005/stock-research-engine"
        target="_blank"
        rel="noreferrer"
        className="underline decoration-amber-400/40 underline-offset-2 hover:text-amber-100"
      >
        Run it locally
      </a>{" "}
      for live analysis on real market data.
    </div>
  );
}
