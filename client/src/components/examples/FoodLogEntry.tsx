import { FoodLogEntry } from '../FoodLogEntry';

export default function FoodLogEntryExample() {
  return (
    <div className="p-8 space-y-3 bg-background max-w-2xl">
      <FoodLogEntry
        name="Grilled Chicken Salad"
        calories={450}
        time="12:30 PM"
        macros={{ protein: 42, carbs: 35, fat: 15 }}
      />
      <FoodLogEntry
        name="Protein Shake"
        calories={280}
        time="3:00 PM"
        macros={{ protein: 30, carbs: 25, fat: 5 }}
      />
      <FoodLogEntry
        name="Oatmeal with Berries"
        calories={320}
        time="8:00 AM"
        macros={{ protein: 12, carbs: 54, fat: 8 }}
      />
    </div>
  );
}
