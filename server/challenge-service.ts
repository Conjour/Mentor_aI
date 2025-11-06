import { db } from "./db";
import { challenges, userStats, stepsLogs, foodLogs, waterLogs, habitLogs, workoutSessions } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

export interface PredefinedChallenge {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  targetType: string;
  targetValue: number;
  rewardAmount: number;
}

export const DAILY_CHALLENGES: PredefinedChallenge[] = [
  {
    title: "Step Up",
    description: "Log 10,000 steps today",
    category: "Fitness",
    difficulty: "medium",
    targetType: "steps",
    targetValue: 10000,
    rewardAmount: 75,
  },
  {
    title: "Nutrition Tracker",
    description: "Log 3 meals today",
    category: "Food",
    difficulty: "easy",
    targetType: "meals",
    targetValue: 3,
    rewardAmount: 50,
  },
  {
    title: "Hydration Hero",
    description: "Log 8 glasses of water today",
    category: "Wellness",
    difficulty: "easy",
    targetType: "water",
    targetValue: 8,
    rewardAmount: 40,
  },
  {
    title: "Workout Warrior",
    description: "Complete a workout session",
    category: "Fitness",
    difficulty: "medium",
    targetType: "workout",
    targetValue: 1,
    rewardAmount: 100,
  },
  {
    title: "Habit Streak",
    description: "Complete 3 habits today",
    category: "Wellness",
    difficulty: "medium",
    targetType: "habits",
    targetValue: 3,
    rewardAmount: 60,
  },
  {
    title: "Elite Athlete",
    description: "Log 15,000 steps today",
    category: "Fitness",
    difficulty: "hard",
    targetType: "steps",
    targetValue: 15000,
    rewardAmount: 150,
  },
  {
    title: "Meal Master",
    description: "Log 5 meals today",
    category: "Food",
    difficulty: "medium",
    targetType: "meals",
    targetValue: 5,
    rewardAmount: 80,
  },
];

export async function ensureDailyChallengesExist(userId: string, date: string): Promise<void> {
  const existingChallenges = await db.select().from(challenges)
    .where(and(
      eq(challenges.userId, userId),
      eq(challenges.date, date),
      eq(challenges.challengeType, 'daily')
    ));

  const existingTitles = new Set(existingChallenges.map(c => c.title));

  for (const predefined of DAILY_CHALLENGES) {
    if (!existingTitles.has(predefined.title)) {
      await db.insert(challenges).values({
        userId,
        date,
        challengeType: 'daily',
        ...predefined,
      });
    }
  }
}

export async function checkAndUpdateChallenges(userId: string, date: string): Promise<void> {
  await ensureDailyChallengesExist(userId, date);

  const activeChallenges = await db.select().from(challenges)
    .where(and(
      eq(challenges.userId, userId),
      eq(challenges.date, date),
      eq(challenges.challengeType, 'daily'),
      eq(challenges.completed, false)
    ));

  for (const challenge of activeChallenges) {
    if (!challenge.targetType) continue;

    let currentProgress = 0;

    switch (challenge.targetType) {
      case 'steps': {
        const stepLogs = await db.select().from(stepsLogs)
          .where(and(eq(stepsLogs.userId, userId), eq(stepsLogs.date, date)));
        currentProgress = stepLogs.reduce((sum, log) => sum + (log.steps || 0), 0);
        break;
      }
      case 'meals': {
        const meals = await db.select().from(foodLogs)
          .where(and(eq(foodLogs.userId, userId), sql`DATE(${foodLogs.loggedAt}) = ${date}`));
        currentProgress = meals.length;
        break;
      }
      case 'water': {
        const waters = await db.select().from(waterLogs)
          .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date)));
        currentProgress = Math.floor(waters.reduce((sum, log) => sum + (log.milliliters || 0), 0) / 250);
        break;
      }
      case 'workout': {
        const workouts = await db.select().from(workoutSessions)
          .where(and(
            eq(workoutSessions.userId, userId),
            eq(workoutSessions.date, date),
            eq(workoutSessions.status, 'completed')
          ));
        currentProgress = workouts.length;
        break;
      }
      case 'habits': {
        const habits = await db.select().from(habitLogs)
          .where(and(
            eq(habitLogs.userId, userId),
            eq(habitLogs.date, date),
            eq(habitLogs.completed, true)
          ));
        currentProgress = habits.length;
        break;
      }
    }

    await db.update(challenges)
      .set({ currentProgress })
      .where(eq(challenges.id, challenge.id));

    if (currentProgress >= (challenge.targetValue || 0) && !challenge.completed) {
      await db.update(challenges)
        .set({ completed: true, completedAt: new Date() })
        .where(eq(challenges.id, challenge.id));

      await db.update(userStats)
        .set({
          totalChallenges: sql`${userStats.totalChallenges} + 1`,
          currency: sql`${userStats.currency} + ${challenge.rewardAmount || 50}`
        })
        .where(eq(userStats.userId, userId));
    }
  }
}
