import { ProgressChart } from '../ProgressChart';

export default function ProgressChartExample() {
  const mockData = [
    { day: 'Mon', effort: 60, outcome: 45 },
    { day: 'Tue', effort: 70, outcome: 55 },
    { day: 'Wed', effort: 75, outcome: 65 },
    { day: 'Thu', effort: 85, outcome: 75 },
    { day: 'Fri', effort: 90, outcome: 85 },
    { day: 'Sat', effort: 95, outcome: 90 },
    { day: 'Sun', effort: 100, outcome: 95 },
  ];

  return (
    <div className="p-8 bg-background">
      <ProgressChart title="Effort vs Outcome" data={mockData} />
    </div>
  );
}
