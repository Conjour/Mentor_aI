import { ChallengeCard } from '../ChallengeCard';
import { Snowflake, Apple, Dumbbell } from 'lucide-react';

export default function ChallengeCardExample() {
  return (
    <div className="p-8 space-y-4 bg-background max-w-2xl">
      <ChallengeCard
        title="Take a Cold Shower"
        description="Challenge yourself with 2 minutes of cold water to boost energy and immunity"
        category="Wellness"
        icon={Snowflake}
        difficulty="medium"
      />
      <ChallengeCard
        title="Try a New Cuisine"
        description="Expand your palate by trying food from a culture you've never experienced"
        category="Food"
        icon={Apple}
        difficulty="easy"
      />
      <ChallengeCard
        title="30-Min Intense Workout"
        description="Push your limits with high-intensity interval training"
        category="Fitness"
        icon={Dumbbell}
        difficulty="hard"
        completed={true}
      />
    </div>
  );
}
