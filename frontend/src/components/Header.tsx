export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-5 sm:px-10">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-bold text-black">
          MA
        </div>
        <div>
          <p className="text-sm font-semibold tracking-tight text-white">Multi-Agent Stock Research Engine</p>
          <p className="text-xs text-white/40">Autonomous analysis across news, technicals &amp; sentiment</p>
        </div>
      </div>
      <a
        href="https://github.com"
        target="_blank"
        rel="noreferrer"
        className="hidden items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs font-medium text-white/70 transition hover:border-white/25 hover:text-white sm:flex"
      >
        View on GitHub
        <span aria-hidden>&rarr;</span>
      </a>
    </header>
  );
}
