import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function CommentaryPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Personalized Commentary"
        subtitle="Configure your preferences and generate tailored commentary."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Preferences Form">
          <p className="text-sm text-zinc-400">
            Placeholder for a form where users pick favorite teams, players,
            tone, and language.
          </p>
        </SectionCard>

        <SectionCard title="Example Prompts">
          <p className="text-sm text-zinc-400">
            Show example prompts or templates that can be sent to your
            commentary generator.
          </p>
        </SectionCard>

        <SectionCard title="Generated Commentary">
          <p className="text-sm text-zinc-400">
            Reserve this area for the live AI-generated commentary stream.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
