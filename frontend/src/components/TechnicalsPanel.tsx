import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TechnicalsResult } from "../types";
import { SignalPill } from "./Signal";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-white/35">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-white">{value}</p>
    </div>
  );
}

export function TechnicalsPanel({ technicals }: { technicals: TechnicalsResult }) {
  const up = technicals.change_1d_pct >= 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Technicals Agent</p>
          <p className="text-xs text-white/40">Price action & indicators</p>
        </div>
        <SignalPill signal={technicals.signal} />
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-white">${technicals.last_price.toFixed(2)}</span>
        <span className={`text-sm font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>
          {up ? "+" : ""}
          {technicals.change_1d_pct.toFixed(2)}% today
        </span>
      </div>

      <div className="mt-4 h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={technicals.series} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={up ? "#34d399" : "#fb7185"} stopOpacity={0.35} />
                <stop offset="100%" stopColor={up ? "#34d399" : "#fb7185"} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis domain={["auto", "auto"]} hide />
            <Tooltip
              contentStyle={{
                background: "#111116",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "rgba(255,255,255,0.5)" }}
              itemStyle={{ color: "#fff" }}
              formatter={(v) => [`$${Number(v).toFixed(2)}`, "Close"]}
            />
            <Area
              type="monotone"
              dataKey="close"
              stroke={up ? "#34d399" : "#fb7185"}
              strokeWidth={2}
              fill="url(#priceFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-4 border-t border-white/10 pt-4 sm:grid-cols-4">
        <Stat label="SMA 20" value={`$${technicals.sma20.toFixed(2)}`} />
        <Stat label="SMA 50" value={`$${technicals.sma50.toFixed(2)}`} />
        <Stat label="RSI (14)" value={technicals.rsi14.toFixed(1)} />
        <Stat label="MACD" value={technicals.macd.toFixed(2)} />
        <Stat label="52w High" value={`$${technicals.week52_high.toFixed(2)}`} />
        <Stat label="52w Low" value={`$${technicals.week52_low.toFixed(2)}`} />
        <Stat label="1M Change" value={`${technicals.change_1m_pct.toFixed(1)}%`} />
        <Stat label="Avg Vol (20d)" value={`${(technicals.avg_volume20 / 1_000_000).toFixed(1)}M`} />
      </div>

      <ul className="mt-5 space-y-1.5 border-t border-white/10 pt-4">
        {technicals.rationale.map((line, i) => (
          <li key={i} className="flex gap-2 text-xs leading-relaxed text-white/50">
            <span className="text-white/25">&bull;</span>
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
