import type { SelectExercisePerformance } from "@shared/schema";

export interface ProgressionRecommendation {
  shouldProgress: boolean;
  reason: string;
  suggestedAction: string;
  currentPerformance: {
    avgReps: number;
    avgWeight: number;
    avgDifficulty: number;
  };
  recommendation?: {
    newReps?: number;
    newWeight?: number;
  };
}

export function analyzeProgression(
  performanceHistory: SelectExercisePerformance[],
  targetReps: number = 12
): ProgressionRecommendation {
  if (performanceHistory.length === 0) {
    return {
      shouldProgress: false,
      reason: "No performance data available",
      suggestedAction: "Complete the exercise to track progress",
      currentPerformance: {
        avgReps: 0,
        avgWeight: 0,
        avgDifficulty: 0
      }
    };
  }

  // Get last 3 workouts for this exercise
  const recentPerformances = performanceHistory.slice(0, 9); // Up to 3 sets x 3 workouts

  // Calculate averages
  const avgReps = recentPerformances.reduce((sum, p) => sum + (p.repsCompleted || 0), 0) / recentPerformances.length;
  const avgWeight = recentPerformances.reduce((sum, p) => sum + (p.weightUsed || 0), 0) / recentPerformances.length;
  const avgDifficulty = recentPerformances.reduce((sum, p) => sum + (p.difficultyRating || 0), 0) / recentPerformances.length;

  const currentPerformance = {
    avgReps: Math.round(avgReps * 10) / 10,
    avgWeight: Math.round(avgWeight * 10) / 10,
    avgDifficulty: Math.round(avgDifficulty * 10) / 10
  };

  // Progressive overload logic
  // If difficulty is consistently low (≤4) and hitting target reps, increase weight
  if (avgDifficulty <= 4 && avgReps >= targetReps) {
    const weightIncrease = avgWeight > 0 ? Math.round(avgWeight * 0.05 * 2) / 2 : 5; // 5% increase or 5lbs minimum
    return {
      shouldProgress: true,
      reason: `You're consistently hitting ${Math.round(avgReps)} reps with low difficulty (${currentPerformance.avgDifficulty}/10)`,
      suggestedAction: "Increase weight to continue building strength",
      currentPerformance,
      recommendation: {
        newWeight: Math.round((avgWeight + weightIncrease) * 2) / 2,
        newReps: targetReps
      }
    };
  }

  // If difficulty is moderate (5-7) and exceeding target reps, increase weight slightly
  if (avgDifficulty >= 5 && avgDifficulty <= 7 && avgReps > targetReps + 2) {
    const weightIncrease = avgWeight > 0 ? Math.round(avgWeight * 0.025 * 2) / 2 : 2.5; // 2.5% increase or 2.5lbs minimum
    return {
      shouldProgress: true,
      reason: `You're exceeding target reps (${Math.round(avgReps)} vs ${targetReps}) with moderate effort`,
      suggestedAction: "Small weight increase to optimize muscle growth",
      currentPerformance,
      recommendation: {
        newWeight: Math.round((avgWeight + weightIncrease) * 2) / 2,
        newReps: targetReps
      }
    };
  }

  // If difficulty is high (≥8) and not hitting target reps, decrease weight or reps
  if (avgDifficulty >= 8 && avgReps < targetReps - 2) {
    const weightDecrease = avgWeight > 0 ? Math.round(avgWeight * 0.1 * 2) / 2 : 5; // 10% decrease
    return {
      shouldProgress: true,
      reason: `High difficulty (${currentPerformance.avgDifficulty}/10) and not reaching target reps`,
      suggestedAction: "Reduce weight to improve form and build consistency",
      currentPerformance,
      recommendation: {
        newWeight: Math.round((avgWeight - weightDecrease) * 2) / 2,
        newReps: targetReps
      }
    };
  }

  // If making consistent progress, encourage continuation
  if (avgReps >= targetReps - 1 && avgReps <= targetReps + 1 && avgDifficulty >= 6 && avgDifficulty <= 8) {
    return {
      shouldProgress: false,
      reason: `You're in the optimal range (${Math.round(avgReps)} reps, ${currentPerformance.avgDifficulty}/10 difficulty)`,
      suggestedAction: "Keep this weight and focus on perfect form",
      currentPerformance
    };
  }

  // Default: keep current settings
  return {
    shouldProgress: false,
    reason: "Continue current progression",
    suggestedAction: "Log more workouts to analyze trends",
    currentPerformance
  };
}
