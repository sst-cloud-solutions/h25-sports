import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function SentimentPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Social Sentiment"
        subtitle="Track fan mood, trending topics, and buzz around matches."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Sentiment Overview">
          <p className="text-sm text-zinc-400">
            Placeholder for an overall sentiment meter and short summary
            (positive / neutral / negative split).
          </p>
        </SectionCard>

        <SectionCard title="Trends Over Time">
          <p className="text-sm text-zinc-400">
            Plot how sentiment changes over the course of a match or
            tournament using your feeds.
          </p>
        </SectionCard>

        <SectionCard title="Trending Hashtags">
          <p className="text-sm text-zinc-400">
            Show top hashtags and topics with filters for team, player, and
            competition.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
