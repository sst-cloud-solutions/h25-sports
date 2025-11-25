import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function LivePage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Live Matches"
        subtitle="Aggregated live scores, events, and momentum across competitions."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Live Feed">
          <p className="text-sm text-zinc-400">
            Placeholder for a live matches table or cards driven by your live
            cricket and football feeds.
          </p>
        </SectionCard>

        <SectionCard title="Key Moments">
          <p className="text-sm text-zinc-400">
            Surface wickets, goals, boundaries, and turning points in near
            real-time.
          </p>
        </SectionCard>

        <SectionCard title="Now Playing">
          <p className="text-sm text-zinc-400">
            Use this panel to spotlight the primary match you are tracking
            right now.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
