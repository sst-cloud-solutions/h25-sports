import { SectionCard } from "@/components/common/SectionCard";

export default function Home() {
  return (
    <div className="w-full space-y-6 text-zinc-50">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
          Overview
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Sports Analytics Dashboard
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Quick overview of live matches, key metrics, and upcoming fixtures. Use
          the navigation above to deep-dive into live, scores, sentiment, and more.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SectionCard title="Current Match">
              <div className="space-y-2 text-sm text-zinc-200">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Team A vs Team B</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                    Live
                  </span>
                </div>
                <div className="flex items-end gap-3">
                  <p className="text-3xl font-bold">134/3</p>
                  <p className="text-xs text-zinc-400">15.2 overs</p>
                </div>
                <p className="text-xs text-zinc-400">
                  Feed this from your live cricket JSON for real-time scorecards.
                </p>
              </div>
            </SectionCard>

            <SectionCard title="Run Rate">
              <div className="space-y-1 text-sm text-zinc-200">
                <p className="text-2xl font-semibold">8.76</p>
                <p className="text-xs text-emerald-300">+0.42 vs last over</p>
                <p className="text-xs text-zinc-400">
                  Visualize over-by-over trends from your ball physics or score feed.
                </p>
              </div>
            </SectionCard>

            <SectionCard title="Win Probability">
              <div className="space-y-1 text-sm text-zinc-200">
                <p className="text-2xl font-semibold">62%</p>
                <p className="text-xs text-zinc-400">Model-based prediction</p>
                <p className="text-xs text-zinc-500">
                  Connect this to your analytics or ML model for dynamic updates.
                </p>
              </div>
            </SectionCard>

            <SectionCard title="Sentiment">
              <div className="space-y-1 text-sm text-zinc-200">
                <p className="text-2xl font-semibold text-emerald-300">Positive</p>
                <p className="text-xs text-zinc-400">Crowd & social media</p>
                <p className="text-xs text-zinc-500">
                  Drive this from your crowd-reactions and commentary feeds.
                </p>
              </div>
            </SectionCard>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <SectionCard title="Live Commentary">
                <div className="space-y-3 text-sm text-zinc-200">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Last 3 events</span>
                    <span>Powered by commentary feed</span>
                  </div>
                  <ul className="space-y-2 text-xs text-zinc-300">
                    <li className="flex justify-between rounded-lg bg-zinc-900/80 px-3 py-2">
                      <span>15.2 · SIX! Lofted straight down the ground.</span>
                      <span className="ml-3 shrink-0 text-[10px] text-emerald-300">
                        Momentum shift
                      </span>
                    </li>
                    <li className="flex justify-between rounded-lg bg-zinc-900/80 px-3 py-2">
                      <span>15.1 · Clever slower ball, dot delivery.</span>
                      <span className="ml-3 shrink-0 text-[10px] text-zinc-400">
                        Good bowling
                      </span>
                    </li>
                    <li className="flex justify-between rounded-lg bg-zinc-900/80 px-3 py-2">
                      <span>14.6 · Quick single to keep strike.</span>
                      <span className="ml-3 shrink-0 text-[10px] text-zinc-400">
                        Rotation
                      </span>
                    </li>
                  </ul>
                </div>
              </SectionCard>

              <SectionCard title="Upcoming Fixtures">
                <div className="space-y-3 text-sm text-zinc-200">
                  <div className="flex items-center justify-between rounded-xl bg-zinc-900/80 px-3 py-2">
                    <div>
                      <p className="text-sm font-medium">Team C vs Team D</p>
                      <p className="text-xs text-zinc-500">Tonight · T20 League</p>
                    </div>
                    <span className="text-xs text-emerald-300">High scoring</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-zinc-900/80 px-3 py-2">
                    <div>
                      <p className="text-sm font-medium">Team E vs Team F</p>
                      <p className="text-xs text-zinc-500">Tomorrow · ODI</p>
                    </div>
                    <span className="text-xs text-zinc-300">Bowler friendly</span>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="space-y-4">
              <SectionCard title="How to Use This Dashboard">
                <ol className="list-decimal space-y-2 pl-5 text-xs text-zinc-400">
                  <li>Use the navbar (top) to switch between live, scores, and analysis pages.</li>
                  <li>Connect your cricket-data and soccer-data JSON feeds to each section.</li>
                  <li>Replace placeholder numbers with real stats from your APIs or files.</li>
                  <li>Extend cards to show advanced analytics like xG, form, and win models.</li>
                </ol>
              </SectionCard>

              <SectionCard title="Environment Status">
                <div className="space-y-1 text-xs text-zinc-300">
                  <p>
                    Running locally on <span className="font-mono">localhost:3000</span>.
                  </p>
                  <p className="text-zinc-500">
                    Use this as a staging area while wiring live data and refining the
                    design.
                  </p>
                </div>
              </SectionCard>
            </div>
      </section>
    </div>
  );
}
