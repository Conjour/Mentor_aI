import { SupplementTracker } from '../SupplementTracker';

export default function SupplementTrackerExample() {
  return (
    <div className="p-8 space-y-4 bg-background max-w-2xl">
      <SupplementTracker
        name="Creatine"
        dailyGoal={5}
        unit="g"
        currentAmount={3}
        timings={["Morning", "Post-workout"]}
      />
      <SupplementTracker
        name="Sea Moss"
        dailyGoal={2}
        unit="tbsp"
        currentAmount={1}
        timings={["Morning"]}
      />
      <SupplementTracker
        name="Shilajit"
        dailyGoal={1}
        unit="dose"
        currentAmount={1}
        timings={["Morning with warm water"]}
      />
    </div>
  );
}
