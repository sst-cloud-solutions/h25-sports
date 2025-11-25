import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function MediaPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Media Hub"
        subtitle="Highlights, galleries, and interactive fan content."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Highlights & Gallery">
          <p className="text-sm text-zinc-400">
            Placeholder for video highlight cards and a responsive photo grid.
          </p>
        </SectionCard>

        <SectionCard title="Reels & Short Clips">
          <p className="text-sm text-zinc-400">
            Showcase short-form clips or reels pulled from your media feeds.
          </p>
        </SectionCard>

        <SectionCard title="Fan Polls & Reactions">
          <p className="text-sm text-zinc-400">
            Surface polls, emojis, and reactions linked to key match moments.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
