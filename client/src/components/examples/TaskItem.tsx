import { TaskItem } from '../TaskItem';

export default function TaskItemExample() {
  return (
    <div className="p-8 space-y-2 bg-background max-w-2xl">
      <TaskItem
        title="Morning workout - 30 min HIIT"
        priority="high"
        timeBlock="6:00 AM - 6:30 AM"
      />
      <TaskItem
        title="Review nutrition plan for the week"
        priority="medium"
        timeBlock="9:00 AM - 9:30 AM"
      />
      <TaskItem
        title="Take creatine supplement"
        priority="low"
        completed={true}
      />
      <TaskItem
        title="Meal prep for tomorrow"
        timeBlock="7:00 PM - 8:00 PM"
      />
    </div>
  );
}
