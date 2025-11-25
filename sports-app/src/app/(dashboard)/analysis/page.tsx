import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function AnalysisPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Team & Player Analysis"
        subtitle="Deep-dive into performance metrics and comparisons."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Analysis Workspace">
          <p className="text-sm text-zinc-400">
            Placeholder for player stats table, radar chart, and positional
            heatmaps.
          </p>
        </SectionCard>

        <SectionCard title="Head-to-Head">
          <p className="text-sm text-zinc-400">
            Compare two teams or players across key metrics like form, strike
            rate, and economy.
          </p>
        </SectionCard>

        <SectionCard title="Advanced Metrics">
          <p className="text-sm text-zinc-400">
            Reserve this area for xG, impact scores, and custom analytics from
            your models.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
