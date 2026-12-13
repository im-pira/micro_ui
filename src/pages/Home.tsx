import { useNavigate } from "react-router-dom";

import { experiments } from "../experiments/experiments";

export default function Home() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[#070707] px-6 py-12 text-white md:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-14 flex items-end justify-between border-b border-white/10 pb-6">
          <div>
            <p className="mb-2 text-[11px] tracking-[.28em] text-white/35">
              UI EXPERIMENTS
            </p>

            <h1 className="text-4xl font-medium tracking-[-2px] md:text-5xl">
              playground.
            </h1>
          </div>

          <span className="text-sm text-white/30">
            {experiments.length} experiments
          </span>
        </header>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {experiments.map(({ name, path }, index) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className="
                group relative min-h-[180px] w-full overflow-hidden rounded-2xl
                border border-white/[0.08]
                bg-[linear-gradient(145deg,#111111,#0b0b0b)]
                p-6 text-left
                shadow-[inset_0_1px_0_rgba(255,255,255,.035),0_12px_30px_rgba(0,0,0,.28)]
                transition-all duration-300
                hover:-translate-y-1
                hover:border-white/[0.14]
                hover:bg-[#141414]
                hover:shadow-[inset_0_1px_0_rgba(255,255,255,.05),0_18px_40px_rgba(0,0,0,.42)]
              "
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,.035),transparent_45%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span className="text-xs tracking-[.15em] text-white/25">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="-translate-x-1 text-lg text-white/25 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                    ↗
                  </span>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[.2em] text-white/20">
                    experiment
                  </p>

                  <h2 className="text-xl font-medium tracking-[-.6px] text-white/75 transition-colors duration-300 group-hover:text-white">
                    {name}
                  </h2>
                </div>
              </div>
            </button>
          ))}
        </div>

        <footer className="mt-12 flex justify-between border-t border-white/10 pt-6 text-xs text-white/25">
          <span>built for fun</span>
          <span>2026</span>
        </footer>
      </div>
    </main>
  );
}
