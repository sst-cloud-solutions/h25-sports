import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";

export default function PredictionsPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Match Predictions"
        subtitle="Forecast outcomes, probabilities, and key factors."
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Prediction Workspace">
          <p className="text-sm text-zinc-400">
            Placeholder for prediction cards, probability bars, and match
            schedule.
          </p>
        </SectionCard>

        <SectionCard title="Key Factors">
          <p className="text-sm text-zinc-400">
            Surface factors like form, venue, toss, and head-to-head that
            influence outcomes.
          </p>
        </SectionCard>

        <SectionCard title="Model Performance">
          <p className="text-sm text-zinc-400">
            Display model accuracy, calibration, and recent prediction history.
          </p>
        </SectionCard>
      </section>
    </div>
  );
}
