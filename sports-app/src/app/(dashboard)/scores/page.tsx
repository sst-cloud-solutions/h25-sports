import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function ScoresPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Scores & Results"
        subtitle="Scoreboards, results, and standings across your competitions."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Scoreboard">
          <p className="text-sm text-zinc-400">
            Placeholder for a rich scoreboard table with team, score, overs /
            minutes, and status.
          </p>
        </SectionCard>

        <SectionCard title="Recent Results">
          <p className="text-sm text-zinc-400">
            Show final results for the last set of matches with quick tags for
            win, loss, and draw.
          </p>
        </SectionCard>

        <SectionCard title="Filters & Competitions">
          <p className="text-sm text-zinc-400">
            Add filters for league, team, date range, and competition type to
            narrow the scoreboard.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
