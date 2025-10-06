import { RewardBadge } from '../RewardBadge';
import { Flame, Trophy, Target, Star } from 'lucide-react';

export default function RewardBadgeExample() {
  return (
    <div className="p-8 bg-background">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <RewardBadge
          icon={Flame}
          name="Week Warrior"
          description="7-day streak"
          unlocked={true}
        />
        <RewardBadge
          icon={Trophy}
          name="Challenge Master"
          description="10 challenges"
          unlocked={true}
        />
        <RewardBadge
          icon={Target}
          name="Goal Crusher"
          description="Hit all goals"
          unlocked={false}
        />
        <RewardBadge
          icon={Star}
          name="Consistency King"
          description="30-day streak"
          unlocked={false}
        />
      </div>
    </div>
  );
}
