import { TipCard } from '../TipCard';

export default function TipCardExample() {
  return (
    <div className="p-8 space-y-4 bg-background max-w-2xl">
      <TipCard
        title="Best Time to Study"
        content="Research shows peak cognitive performance occurs 2-3 hours after waking. Schedule complex learning tasks during this window for maximum retention."
        category="Productivity"
        source="Journal of Cognitive Neuroscience"
      />
      <TipCard
        title="Natural Fat Burning Drink"
        content="Mix 1/2 sliced lemon, 1/2 lime juice, mint leaves, 1 sliced cucumber, 6 cups water, and 1 tablespoon ginger. Drink throughout the day to support metabolism."
        category="Nutrition"
        source="Nutrition Research Journal"
      />
      <TipCard
        title="Recovery After Oversleeping"
        content="If you've slept the whole day, resist the urge to sleep more. Get sunlight exposure, hydrate well, and engage in light physical activity to reset your circadian rhythm."
        category="Sleep"
      />
    </div>
  );
}
