import { StatCard } from '../StatCard';
import { Flame, Droplets, Zap } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="p-8 space-y-4 bg-background">
      <StatCard
        title="Calories Today"
        value="1,847"
        subtitle="Goal: 2,000"
        icon={Flame}
        trend={{ value: 12, isPositive: true }}
      />
      <StatCard
        title="Water Intake"
        value="6/8"
        subtitle="cups"
        icon={Droplets}
      />
      <StatCard
        title="Current Streak"
        value="12"
        subtitle="days"
        icon={Zap}
        trend={{ value: 3, isPositive: true }}
      />
    </div>
  );
}
