import { AgentBoard } from "./components/AgentBoard";
import { DemoBanner } from "./components/DemoBanner";
import { Header } from "./components/Header";
import { NewsFeed } from "./components/NewsFeed";
import { TechnicalsPanel } from "./components/TechnicalsPanel";
import { TickerForm } from "./components/TickerForm";
import { VerdictCard } from "./components/VerdictCard";
import { DEMO_MODE, useAnalysis } from "./useAnalysis";

function App() {
  const { agents, result, error, isRunning, run } = useAnalysis();
  const hasStarted = isRunning || result !== null || error !== null;

  return (
    <div className="bg-grid min-h-screen bg-[#0a0a0f] text-white">
      {DEMO_MODE && <DemoBanner />}
      <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <Header />

        <main className="mt-10 flex flex-col gap-10 sm:mt-16">
          <TickerForm onSubmit={run} isRunning={isRunning} />

          {hasStarted && <AgentBoard agents={agents} />}

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 text-center text-sm text-rose-300">
              {error}
            </div>
          )}

          {result && (
            <div className="flex flex-col gap-6">
              <VerdictCard ticker={result.ticker} supervisor={result.supervisor} />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <TechnicalsPanel technicals={result.technicals} />
                <NewsFeed news={result.news} sentiment={result.sentiment} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
