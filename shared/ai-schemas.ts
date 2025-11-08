import { z } from "zod";

export const aiExerciseSchema = z.object({
  name: z.string().min(1),
  sets: z.number().int().positive(),
  reps: z.string(),
  rest: z.string(),
  tempo: z.string().optional(),
  equipment: z.string(),
  targetMuscles: z.array(z.string()).min(1),
  notes: z.string()
});

export const aiWarmupCooldownSchema = z.object({
  exercise: z.string().min(1),
  duration: z.string(),
  notes: z.string()
});

export const aiWorkoutDaySchema = z.object({
  day: z.number().int().positive(),
  dayName: z.string().min(1),
  duration: z.number().int().positive(),
  focus: z.string(),
  warmup: z.array(aiWarmupCooldownSchema).min(1),
  exercises: z.array(aiExerciseSchema).min(1),
  cooldown: z.array(aiWarmupCooldownSchema).min(1)
});

export const aiWorkoutProgramSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  difficulty: z.string(),
  focus: z.string(),
  durationWeeks: z.number().int().positive().optional(),
  daysPerWeek: z.number().int().min(1).max(7),
  weeklyPlan: z.array(aiWorkoutDaySchema).min(1),
  progressionPlan: z.string().optional(),
  recoveryGuidance: z.string().optional(),
  nutritionGuidance: z.string().optional(),
  notes: z.string().optional()
});

export const aiMealIngredientSchema = z.object({
  item: z.string().min(1),
  amount: z.string().min(1)
});

export const aiMealSchema = z.object({
  name: z.string().min(1),
  type: z.string(),
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  fats: z.number().nonnegative(),
  ingredients: z.array(aiMealIngredientSchema).min(1),
  instructions: z.string().optional(),
  detailedInstructions: z.array(z.string()).optional(),
  prepTime: z.number().int().nonnegative().optional(),
  cookTime: z.number().int().nonnegative().optional(),
  servings: z.number().int().positive().optional(),
  difficulty: z.string().optional(),
  tips: z.string().optional()
});

export const aiMealPlanDaySchema = z.object({
  day: z.string().min(1),
  meals: z.array(aiMealSchema).min(1)
});

export const aiMealPlanSchema = z.object({
  title: z.string().min(1),
  totalDays: z.number().int().positive(),
  dailyCalories: z.number().positive(),
  macros: z.object({
    protein: z.number().nonnegative(),
    carbs: z.number().nonnegative(),
    fats: z.number().nonnegative()
  }),
  days: z.array(aiMealPlanDaySchema).min(1),
  shoppingList: z.array(z.string()).min(1),
  mealPrepTips: z.string(),
  nutritionGuidance: z.string()
});

export const aiProgressSummarySchema = z.object({
  summary: z.string().min(1),
  achievements: z.array(z.string()).optional().default([]),
  areasForImprovement: z.array(z.string()).optional().default([]),
  recommendations: z.array(z.string()).optional().default([]),
  insights: z.object({
    workoutTrend: z.string(),
    recoveryTrend: z.string(),
    nutritionTrend: z.string(),
    keyTakeaway: z.string()
  }).optional()
});

export type AIWorkoutProgram = z.infer<typeof aiWorkoutProgramSchema>;
export type AIWorkoutDay = z.infer<typeof aiWorkoutDaySchema>;
export type AIExercise = z.infer<typeof aiExerciseSchema>;
export type AIMealPlan = z.infer<typeof aiMealPlanSchema>;
export type AIMeal = z.infer<typeof aiMealSchema>;
export type AIProgressSummary = z.infer<typeof aiProgressSummarySchema>;
