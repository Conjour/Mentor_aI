import { db } from "./db";
import { 
  users, webAuthnCredentials, healthMetrics, nutritionPlans, aiMealPlans, foodLogs, supplementLogs, 
  challenges, tasks, reflections, userStats, achievements, waterLogs, stepsLogs,
  nutritionistConversations, nutritionistMessages, workoutPlans,
  notes, templates, habits, habitLogs, reminders, moodEnergyLogs, menstrualCycles, exerciseLibrary,
  userPreferences, calendarEvents, pantryItems, fridgeItems, groceryListItems, drugLibrary, skinConditions,
  wellnessTips, wellnessTipLikes,
  crews, crewMembers, crewChallenges, crewActivities, accountabilityPairs, personalExperiments, experimentLogs,
  recipes, recipeIngredients, recipeInstructions, runningCircuits, runningCircuitLogs, trails, savedTrails,
  exerciseCompletions, exercisePerformance, workoutSessions,
  nonNegotiables, nonNegotiableCompletions,
  whoopTokens, whoopRecovery, whoopSleep, whoopWorkouts, whoopCycles, whoopBodyMeasurements,
  stravaTokens, stravaActivities, moodLogs, trainingLoad, terraUsers, terraData, terraHeartRate, terraSleep, terraGlucose, terraActivity, notificationPreferences,
  userFollows, activityPosts, postReactions, postComments, crewMessages, crewInvitations,
  crewEvents, crewEventAttendees, recipeReviews, recipeFavorites, recipeCollections, recipeCollectionItems,
  blockedUsers, contentReports, bugReports,
  coaches, coachClientRelationships, clientCheckIns, clientProfiles, bodyMetricsHistory, clientExperienceLogs, bodyCompositionScans,
  type User, type InsertUser, type UpsertUser, type WebAuthnCredential, type InsertWebAuthnCredential,
  type TrainingLoad, type InsertTrainingLoad,
  type HealthMetrics, type InsertHealthMetrics,
  type NutritionPlan, type InsertNutritionPlan, type AiMealPlan, type InsertAiMealPlan, type FoodLog, type InsertFoodLog,
  type SupplementLog, type InsertSupplementLog, type Challenge, type InsertChallenge,
  type Task, type InsertTask, type Reflection, type InsertReflection,
  type UserStats, type Achievement, type WaterLog, type InsertWaterLog,
  type StepsLog, type InsertStepsLog,
  type NutritionistConversation, type InsertNutritionistConversation,
  type NutritionistMessage, type InsertNutritionistMessage,
  type WorkoutPlan, type InsertWorkoutPlan,
  type ExerciseLibrary, type InsertExerciseLibrary,
  type ExerciseCompletion, type InsertExerciseCompletion,
  type ExercisePerformance, type InsertExercisePerformance,
  type WorkoutSession, type InsertWorkoutSession,
  type NonNegotiable, type InsertNonNegotiable,
  type NonNegotiableCompletion, type InsertNonNegotiableCompletion,
  type Note, type InsertNote,
  type Template, type InsertTemplate,
  type Habit, type InsertHabit, type HabitLog, type InsertHabitLog,
  type Reminder, type InsertReminder,
  type MoodEnergyLog, type InsertMoodEnergyLog,
  type MenstrualCycle, type InsertMenstrualCycle,
  type UserPreferences, type InsertUserPreferences,
  type CalendarEvent, type InsertCalendarEvent,
  type PantryItem, type InsertPantryItem,
  type FridgeItem, type InsertFridgeItem,
  type GroceryListItem, type InsertGroceryListItem,
  type DrugLibrary,
  type SkinCondition, type InsertSkinCondition,
  type WellnessTip, type InsertWellnessTip, type WellnessTipLike,
  type Crew, type InsertCrew, type CrewMember, type InsertCrewMember,
  type CrewChallenge, type InsertCrewChallenge, type CrewActivity, type InsertCrewActivity,
  type AccountabilityPair, type InsertAccountabilityPair,
  type PersonalExperiment, type InsertPersonalExperiment, type ExperimentLog, type InsertExperimentLog,
  type Recipe, type InsertRecipe, type RecipeIngredient, type InsertRecipeIngredient,
  type RecipeInstruction, type InsertRecipeInstruction,
  type RunningCircuit, type InsertRunningCircuit, type RunningCircuitLog, type InsertRunningCircuitLog,
  type Trail, type InsertTrail, type SavedTrail, type InsertSavedTrail,
  type WhoopToken, type InsertWhoopToken,
  type WhoopRecovery, type InsertWhoopRecovery,
  type WhoopSleep, type InsertWhoopSleep,
  type WhoopWorkout, type InsertWhoopWorkout,
  type WhoopCycle, type InsertWhoopCycle,
  type WhoopBodyMeasurement, type InsertWhoopBodyMeasurement,
  type FastingSession, type InsertFastingSession,
  type TherapySession, type InsertTherapySession,
  type BiomarkerType, type InsertBiomarkerType,
  type Biomarker, type InsertBiomarker,
  fastingSessions, therapySessions, biomarkerTypes, biomarkers,
  type TokenConfig, type InsertTokenConfig,
  type TokenBalance, type InsertTokenBalance,
  type TokenTransaction, type InsertTokenTransaction,
  type RewardConfig, type InsertRewardConfig,
  type ExternalWallet, type InsertExternalWallet,
  type ProcessedDeposit, type InsertProcessedDeposit,
  tokenConfig, tokenBalances, tokenTransactions, rewardConfig,
  externalWallets, processedDeposits,
  type UserFollow, type InsertUserFollow,
  type ActivityPost, type InsertActivityPost,
  type PostReaction, type InsertPostReaction,
  type PostComment, type InsertPostComment,
  type CrewMessage, type InsertCrewMessage,
  type CrewInvitation, type InsertCrewInvitation,
  type CrewEvent, type InsertCrewEvent,
  type CrewEventAttendee, type InsertCrewEventAttendee,
  type RecipeReview, type InsertRecipeReview,
  type RecipeFavorite, type InsertRecipeFavorite,
  type RecipeCollection, type InsertRecipeCollection,
  type RecipeCollectionItem, type InsertRecipeCollectionItem,
  type BlockedUser, type InsertBlockedUser,
  type ContentReport, type InsertContentReport,
  type BugReport, type InsertBugReport,
  type Coach, type InsertCoach,
  type CoachClientRelationship, type InsertCoachClientRelationship,
  type ClientCheckIn, type InsertClientCheckIn,
  type ClientProfile, type InsertClientProfile,
  type BodyMetricsHistory, type InsertBodyMetricsHistory,
  type ClientExperienceLog, type InsertClientExperienceLog,
  type BodyCompositionScan, type InsertBodyCompositionScan
} from "@shared/schema";
import { eq, and, desc, sql, gte, lte, or, ilike } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  verifyPassword(user: User, password: string): Promise<boolean>;
  deleteUser(id: string): Promise<void>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  updateUserSubscription(userId: string, tier: string, status: string): Promise<User>;
  updateUserEmail(userId: string, email: string): Promise<User>;
  updateUserUsername(userId: string, username: string): Promise<User>;
  createVerificationToken(userId: string): Promise<string>;
  verifyEmailToken(token: string): Promise<User | undefined>;

  // WebAuthn
  createWebAuthnCredential(credential: InsertWebAuthnCredential): Promise<WebAuthnCredential>;
  getWebAuthnCredential(credentialId: string): Promise<WebAuthnCredential | undefined>;
  getUserWebAuthnCredentials(userId: string): Promise<WebAuthnCredential[]>;
  updateWebAuthnCounter(credentialId: string, counter: number): Promise<void>;
  deleteWebAuthnCredential(id: string): Promise<void>;
  
  // Health Metrics
  getHealthMetrics(userId: string): Promise<HealthMetrics | undefined>;
  upsertHealthMetrics(metrics: InsertHealthMetrics): Promise<HealthMetrics>;
  
  // Nutrition Plans
  getNutritionPlans(userId: string, limit?: number): Promise<NutritionPlan[]>;
  createNutritionPlan(plan: InsertNutritionPlan): Promise<NutritionPlan>;
  
  // AI Meal Plans
  getAiMealPlans(userId: string, limit?: number): Promise<AiMealPlan[]>;
  getAiMealPlan(id: string, userId: string): Promise<AiMealPlan | undefined>;
  createAiMealPlan(plan: InsertAiMealPlan): Promise<AiMealPlan>;
  deleteAiMealPlan(id: string, userId: string): Promise<void>;
  updateAiMealPlanName(id: string, userId: string, planName: string): Promise<AiMealPlan>;
  
  // Food Logs
  getFoodLogs(userId: string, date: string): Promise<FoodLog[]>;
  createFoodLog(log: InsertFoodLog): Promise<FoodLog>;
  deleteFoodLog(id: string, userId: string): Promise<void>;
  
  // Supplement Logs
  getSupplementLogs(userId: string, date: string): Promise<SupplementLog[]>;
  createSupplementLog(log: InsertSupplementLog): Promise<SupplementLog>;
  updateSupplementLog(id: string, userId: string, amount: number): Promise<SupplementLog>;
  
  // Challenges
  getChallenges(userId: string, date: string): Promise<Challenge[]>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  completeChallenge(id: string, userId: string): Promise<Challenge>;
  
  // Tasks
  getTasks(userId: string, date: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, userId: string, completed: boolean): Promise<Task>;
  deleteTask(id: string, userId: string): Promise<void>;
  
  // Reflections
  getReflections(userId: string): Promise<Reflection[]>;
  getReflection(userId: string, weekOf: string): Promise<Reflection | undefined>;
  createReflection(reflection: InsertReflection): Promise<Reflection>;
  updateReflection(id: string, userId: string, data: Partial<InsertReflection>): Promise<Reflection>;
  
  // User Stats
  getUserStats(userId: string): Promise<UserStats>;
  updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats>;
  updateStreak(userId: string, date: string): Promise<void>;
  
  // Achievements
  getAchievements(userId: string): Promise<Achievement[]>;
  unlockAchievement(userId: string, name: string): Promise<Achievement>;
  
  // Water Logs
  getWaterLog(userId: string, date: string): Promise<WaterLog | undefined>;
  updateWaterLog(userId: string, date: string, milliliters: number): Promise<WaterLog>;
  
  // Steps Logs
  getStepsLog(userId: string, date: string): Promise<StepsLog | undefined>;
  updateStepsLog(userId: string, date: string, steps: number): Promise<StepsLog>;
  
  // Nutritionist Chat
  getConversations(userId: string): Promise<NutritionistConversation[]>;
  getConversation(id: string, userId: string): Promise<NutritionistConversation | undefined>;
  createConversation(conversation: InsertNutritionistConversation): Promise<NutritionistConversation>;
  updateConversation(id: string, userId: string, data: Partial<InsertNutritionistConversation>): Promise<NutritionistConversation>;
  deleteConversation(id: string, userId: string): Promise<void>;
  getMessages(conversationId: string, limit?: number): Promise<NutritionistMessage[]>;
  createMessage(message: InsertNutritionistMessage): Promise<NutritionistMessage>;
  getUserMessageCountSinceDate(userId: string, date: Date): Promise<number>;
  
  // Workout Plans
  getWorkoutPlans(userId: string, limit?: number): Promise<WorkoutPlan[]>;
  getWorkoutPlan(id: string, userId: string): Promise<WorkoutPlan | undefined>;
  createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan>;
  
  // Exercise Completions
  getExerciseCompletions(userId: string, workoutPlanId: string, date: string): Promise<ExerciseCompletion[]>;
  toggleExerciseCompletion(userId: string, workoutPlanId: string, exerciseName: string, date: string): Promise<ExerciseCompletion | null>;
  
  // Exercise Performance
  logExercisePerformance(performance: InsertExercisePerformance): Promise<ExercisePerformance>;
  getExercisePerformance(userId: string, exerciseName: string, limit?: number): Promise<ExercisePerformance[]>;
  getWorkoutPerformance(userId: string, workoutPlanId: string, date: string): Promise<ExercisePerformance[]>;
  getExerciseHistory(userId: string, exerciseName: string, days?: number): Promise<ExercisePerformance[]>;
  
  // Non-Negotiables
  getNonNegotiables(userId: string): Promise<NonNegotiable[]>;
  createNonNegotiable(nonNegotiable: InsertNonNegotiable): Promise<NonNegotiable>;
  deleteNonNegotiable(id: string, userId: string): Promise<void>;
  getNonNegotiableCompletions(userId: string, date: string): Promise<NonNegotiableCompletion[]>;
  toggleNonNegotiableCompletion(nonNegotiableId: string, userId: string, date: string): Promise<NonNegotiableCompletion | null>;
  
  // Workout Sessions
  getActiveWorkoutSession(userId: string, date: string): Promise<WorkoutSession | undefined>;
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateWorkoutSession(sessionId: string, userId: string, data: Partial<InsertWorkoutSession>): Promise<WorkoutSession>;
  completeWorkoutSession(sessionId: string, userId: string): Promise<WorkoutSession>;
  
  // Exercise Library
  getExerciseLibrary(category?: string, difficulty?: string): Promise<ExerciseLibrary[]>;
  getExercise(id: string): Promise<ExerciseLibrary | undefined>;
  createExercise(exercise: InsertExerciseLibrary): Promise<ExerciseLibrary>;
  
  // Notes
  getNotes(userId: string): Promise<Note[]>;
  getNote(id: string, userId: string): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, userId: string, data: Partial<InsertNote>): Promise<Note>;
  deleteNote(id: string, userId: string): Promise<void>;
  
  // Templates
  getTemplates(userId?: string, category?: string): Promise<Template[]>; // Returns system templates + user's custom templates
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: string, userId: string, data: Partial<InsertTemplate>): Promise<Template>;
  deleteTemplate(id: string, userId: string): Promise<void>;
  incrementTemplateUsage(id: string): Promise<void>;
  
  // Habits
  getHabits(userId: string): Promise<Habit[]>;
  getHabit(id: string, userId: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, userId: string, data: Partial<InsertHabit>): Promise<Habit>;
  deleteHabit(id: string, userId: string): Promise<void>;
  getHabitLogs(habitId: string, userId: string, startDate: string, endDate: string): Promise<HabitLog[]>;
  logHabit(log: InsertHabitLog): Promise<HabitLog>;
  updateHabitStreak(habitId: string, userId: string, date: string): Promise<void>;
  
  // Reminders
  getReminders(userId: string): Promise<Reminder[]>;
  getReminder(id: string, userId: string): Promise<Reminder | undefined>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, userId: string, data: Partial<InsertReminder>): Promise<Reminder>;
  deleteReminder(id: string, userId: string): Promise<void>;
  updateReminderLastTriggered(id: string, userId: string): Promise<Reminder>;
  
  // Streak Freeze Tokens
  useStreakFreezeToken(userId: string): Promise<UserStats>;
  resetMonthlyTokens(userId: string): Promise<UserStats>;
  
  // Mood & Energy Logs
  getMoodEnergyLogs(userId: string, startDate: string, endDate: string): Promise<MoodEnergyLog[]>;
  createMoodEnergyLog(log: InsertMoodEnergyLog): Promise<MoodEnergyLog>;
  getMoodEnergyInsights(userId: string, days: number): Promise<{ avgMood: number; avgEnergy: number; totalLogs: number }>;

  // Menstrual Cycles
  getMenstrualCycles(userId: string, limit?: number): Promise<MenstrualCycle[]>;
  getMenstrualCycle(id: string, userId: string): Promise<MenstrualCycle | undefined>;
  createMenstrualCycle(cycle: InsertMenstrualCycle): Promise<MenstrualCycle>;
  updateMenstrualCycle(id: string, userId: string, data: Partial<InsertMenstrualCycle>): Promise<MenstrualCycle>;
  deleteMenstrualCycle(id: string, userId: string): Promise<void>;
  getCurrentCyclePhase(userId: string): Promise<{ phase: string; dayOfCycle: number } | null>;

  // User Preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;

  // Calendar Events
  getCalendarEvents(userId: string, startDate: string, endDate: string): Promise<CalendarEvent[]>;
  getCalendarEvent(id: string, userId: string): Promise<CalendarEvent | undefined>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  updateCalendarEvent(id: string, userId: string, data: Partial<InsertCalendarEvent>): Promise<CalendarEvent>;
  deleteCalendarEvent(id: string, userId: string): Promise<void>;

  // Pantry Items
  getPantryItems(userId: string): Promise<PantryItem[]>;
  getPantryItem(id: string, userId: string): Promise<PantryItem | undefined>;
  createPantryItem(item: InsertPantryItem): Promise<PantryItem>;
  updatePantryItem(id: string, userId: string, data: Partial<InsertPantryItem>): Promise<PantryItem>;
  deletePantryItem(id: string, userId: string): Promise<void>;

  // Fridge Items
  getFridgeItems(userId: string): Promise<FridgeItem[]>;
  getFridgeItem(id: string, userId: string): Promise<FridgeItem | undefined>;
  createFridgeItem(item: InsertFridgeItem): Promise<FridgeItem>;
  updateFridgeItem(id: string, userId: string, data: Partial<InsertFridgeItem>): Promise<FridgeItem>;
  deleteFridgeItem(id: string, userId: string): Promise<void>;

  // Grocery List Items
  getGroceryListItems(userId: string): Promise<GroceryListItem[]>;
  getGroceryListItem(id: string, userId: string): Promise<GroceryListItem | undefined>;
  createGroceryListItem(item: InsertGroceryListItem): Promise<GroceryListItem>;
  updateGroceryListItem(id: string, userId: string, data: Partial<InsertGroceryListItem>): Promise<GroceryListItem>;
  deleteGroceryListItem(id: string, userId: string): Promise<void>;

  // Drug Library (read-only educational resource)
  getAllDrugs(): Promise<DrugLibrary[]>;
  getDrugsByType(drugType: string): Promise<DrugLibrary[]>;
  getDrugById(id: string): Promise<DrugLibrary | undefined>;

  // Skin Conditions Library (read-only educational resource)
  getAllSkinConditions(): Promise<SkinCondition[]>;
  getSkinConditionsByCategory(category: string): Promise<SkinCondition[]>;
  getSkinConditionById(id: string): Promise<SkinCondition | undefined>;
  searchSkinConditions(query: string): Promise<SkinCondition[]>;

  // Wellness Tips Library
  getWellnessTips(filters?: { category?: string; search?: string; tags?: string[] }): Promise<WellnessTip[]>;
  getWellnessTip(id: string): Promise<WellnessTip | undefined>;
  createWellnessTip(tip: InsertWellnessTip): Promise<WellnessTip>;
  updateWellnessTip(id: string, data: Partial<InsertWellnessTip>): Promise<WellnessTip>;
  deleteWellnessTip(id: string): Promise<void>;
  incrementTipViews(id: string): Promise<void>;
  toggleTipLike(userId: string, tipId: string): Promise<{ liked: boolean }>;
  getTipLikes(tipId: string): Promise<WellnessTipLike[]>;

  // Leaderboards
  getLeaderboard(category: 'steps' | 'workouts' | 'habits' | 'challenges', period: 'weekly' | 'monthly' | 'all-time'): Promise<Array<{ rank: number; userId: string; username: string; score: number; period: string }>>;

  // Accountability Partners
  getAccountabilityPairs(userId: string): Promise<any[]>;
  createAccountabilityPairRequest(user1Id: string, user2Id: string): Promise<any>;
  acceptAccountabilityPair(pairId: string, userId: string): Promise<any>;
  rejectAccountabilityPair(pairId: string): Promise<void>;
  getPartnerProgress(partnerId: string, userId: string): Promise<any>;
  getAllUsers(excludeUserId: string): Promise<User[]>;

  // Crews
  getAllCrews(): Promise<any[]>;
  getCrew(crewId: string): Promise<any | undefined>;
  createCrew(data: any): Promise<any>;
  joinCrew(crewId: string, userId: string): Promise<any>;
  leaveCrew(crewId: string, userId: string): Promise<void>;
  getCrewMembers(crewId: string, requestingUserId?: string): Promise<any[]>;
  
  // Crew Challenges
  createCrewChallenge(data: any): Promise<any>;
  getCrewChallenges(crewId: string): Promise<any[]>;
  updateCrewChallengeProgress(challengeId: string, progress: any): Promise<any>;
  
  // Crew Activities
  createCrewActivity(data: InsertCrewActivity): Promise<CrewActivity>;
  getCrewActivities(crewId: string, limit?: number): Promise<any[]>;

  // Personal Experiments (N-of-1)
  getExperiments(userId: string): Promise<PersonalExperiment[]>;
  getExperiment(id: string, userId: string): Promise<PersonalExperiment | undefined>;
  createExperiment(experiment: InsertPersonalExperiment): Promise<PersonalExperiment>;
  updateExperiment(id: string, userId: string, data: Partial<InsertPersonalExperiment>): Promise<PersonalExperiment>;
  deleteExperiment(id: string, userId: string): Promise<void>;
  
  // Experiment Logs
  getExperimentLogs(experimentId: string): Promise<ExperimentLog[]>;
  createExperimentLog(log: InsertExperimentLog): Promise<ExperimentLog>;
  deleteExperimentLog(id: string, experimentId: string): Promise<void>;

  // Recipe Builder
  getRecipes(userId: string): Promise<Recipe[]>;
  getRecipe(id: string, userId: string): Promise<Recipe | undefined>;
  getCommunityRecipes(): Promise<Recipe[]>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  updateRecipe(id: string, userId: string, data: Partial<InsertRecipe>): Promise<Recipe>;
  deleteRecipe(id: string, userId: string): Promise<void>;
  createRecipeIngredient(ingredient: InsertRecipeIngredient): Promise<RecipeIngredient>;
  getRecipeIngredients(recipeId: string): Promise<RecipeIngredient[]>;
  createRecipeInstruction(instruction: InsertRecipeInstruction): Promise<RecipeInstruction>;
  getRecipeInstructions(recipeId: string): Promise<RecipeInstruction[]>;
  verifyRecipe(id: string, status: string, notes?: string): Promise<Recipe>;

  // Running Circuit Tracker
  getRunningCircuits(userId: string): Promise<RunningCircuit[]>;
  getRunningCircuit(id: string, userId: string): Promise<RunningCircuit | undefined>;
  createRunningCircuit(circuit: InsertRunningCircuit): Promise<RunningCircuit>;
  updateRunningCircuit(id: string, userId: string, data: Partial<InsertRunningCircuit>): Promise<RunningCircuit>;
  deleteRunningCircuit(id: string, userId: string): Promise<void>;
  getRunningCircuitLogs(circuitId: string): Promise<RunningCircuitLog[]>;
  createRunningCircuitLog(log: InsertRunningCircuitLog): Promise<RunningCircuitLog>;
  
  // Trail Discovery
  getTrails(search?: string, difficulty?: string): Promise<Trail[]>;
  getTrail(id: string): Promise<Trail | undefined>;
  createTrail(trail: InsertTrail): Promise<Trail>;
  getSavedTrails(userId: string): Promise<SavedTrail[]>;
  saveTrail(savedTrail: InsertSavedTrail): Promise<SavedTrail>;
  removeSavedTrail(id: string, userId: string): Promise<void>;
  updateSavedTrail(id: string, userId: string, data: Partial<InsertSavedTrail>): Promise<SavedTrail>;

  // WHOOP Integration
  getWhoopToken(userId: string): Promise<WhoopToken | undefined>;
  getWhoopTokenByUserId(whoopUserId: string): Promise<WhoopToken | undefined>;
  upsertWhoopToken(token: InsertWhoopToken): Promise<WhoopToken>;
  deleteWhoopToken(userId: string): Promise<void>;
  updateWhoopToken(token: Partial<InsertWhoopToken> & { userId: string }): Promise<WhoopToken>;
  
  getWhoopRecovery(userId: string, limit?: number): Promise<WhoopRecovery[]>;
  upsertWhoopRecovery(recovery: InsertWhoopRecovery): Promise<WhoopRecovery>;
  
  getWhoopSleep(userId: string, limit?: number): Promise<WhoopSleep[]>;
  upsertWhoopSleep(sleep: InsertWhoopSleep): Promise<WhoopSleep>;
  deleteWhoopSleep(id: string): Promise<void>;
  
  getWhoopWorkouts(userId: string, limit?: number): Promise<WhoopWorkout[]>;
  upsertWhoopWorkout(workout: InsertWhoopWorkout): Promise<WhoopWorkout>;
  deleteWhoopWorkout(id: string): Promise<void>;
  
  getWhoopCycles(userId: string, limit?: number): Promise<WhoopCycle[]>;
  upsertWhoopCycle(cycle: InsertWhoopCycle): Promise<WhoopCycle>;
  
  getWhoopBodyMeasurement(userId: string): Promise<WhoopBodyMeasurement | undefined>;
  upsertWhoopBodyMeasurement(measurement: InsertWhoopBodyMeasurement): Promise<WhoopBodyMeasurement>;

  // Strava Integration
  getStravaToken(userId: string): Promise<any>;
  upsertStravaToken(token: any): Promise<any>;
  deleteStravaToken(userId: string): Promise<void>;
  getStravaActivities(userId: string, limit?: number): Promise<any[]>;
  upsertStravaActivity(activity: any): Promise<any>;
  deleteStravaActivity(id: string): Promise<void>;

  // Mood Tracking
  getMoodLogs(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getMoodLog(userId: string, date: string): Promise<any>;
  createMoodLog(log: any): Promise<any>;
  updateMoodLog(id: string, userId: string, data: any): Promise<any>;

  // Training Load
  getTrainingLoad(userId: string, startDate?: string, endDate?: string): Promise<TrainingLoad[]>;
  upsertTrainingLoad(load: InsertTrainingLoad): Promise<TrainingLoad>;

  // Terra Integration
  getTerraUser(userId: string): Promise<any>;
  upsertTerraUser(terraUser: any): Promise<any>;
  deleteTerraUser(userId: string): Promise<void>;
  getTerraData(terraUserId: string, dataType?: string, startDate?: string, endDate?: string): Promise<any[]>;
  createTerraData(data: any): Promise<any>;
  
  // Terra Real-time Heart Rate
  getTerraHeartRateByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getTerraHeartRateByWorkout(workoutId: string): Promise<any[]>;
  createTerraHeartRate(data: any): Promise<any>;
  getLatestHeartRate(userId: string): Promise<any>;
  
  // Terra Sleep Tracking
  getTerraSleepByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getTerraSleepByDate(userId: string, sleepDate: string): Promise<any>;
  createTerraSleep(data: any): Promise<any>;
  getSleepQualityTrend(userId: string, days: number): Promise<any[]>;
  
  // Terra Continuous Glucose Monitoring
  getTerraGlucoseByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getTerraGlucoseRecent(userId: string, hours: number): Promise<any[]>;
  createTerraGlucose(data: any): Promise<any>;
  getGlucoseTrends(userId: string, startDate: string, endDate: string): Promise<any>;
  
  // Terra Activity Tracking
  getTerraActivityByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getTerraActivityByType(userId: string, activityType: string, limit?: number): Promise<any[]>;
  createTerraActivity(data: any): Promise<any>;
  getTerraActivityById(id: string): Promise<any>;

  // Notification Preferences
  getNotificationPreferences(userId: string): Promise<any>;
  upsertNotificationPreferences(preferences: any): Promise<any>;

  // Biohacking: Fasting Tracker
  getFastingSessions(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getActiveFastingSession(userId: string): Promise<any>;
  getFastingStreakData(userId: string): Promise<{ currentStreak: number; longestStreak: number; totalCompleted: number; lastFastDate: string | null }>;
  createFastingSession(session: any): Promise<any>;
  updateFastingSession(id: string, userId: string, data: any): Promise<any>;
  endFastingSession(id: string, userId: string, status: string, breakReason?: string): Promise<any>;
  deleteFastingSession(id: string, userId: string): Promise<void>;

  // Biohacking: Cold/Heat Therapy
  getTherapySessions(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  getTherapySessionsByType(userId: string, type: string, limit?: number): Promise<any[]>;
  createTherapySession(session: any): Promise<any>;
  updateTherapySession(id: string, userId: string, data: any): Promise<any>;
  deleteTherapySession(id: string, userId: string): Promise<void>;

  // Biohacking: Custom Biomarker Types
  getCustomBiomarkerTypes(userId: string): Promise<any[]>;
  getCustomBiomarkerType(id: string, userId: string): Promise<any | undefined>;
  createCustomBiomarkerType(type: any): Promise<any>;
  updateCustomBiomarkerType(id: string, userId: string, data: any): Promise<any>;
  deleteCustomBiomarkerType(id: string, userId: string): Promise<void>;
  
  // Biohacking: Biomarker Tracking
  getBiomarkers(userId: string, type?: string, startDate?: string, endDate?: string): Promise<any[]>;
  getBiomarkerTypes(userId: string): Promise<string[]>;
  createBiomarker(biomarker: any): Promise<any>;
  upsertBiomarker(biomarker: any): Promise<any>;
  updateBiomarker(id: string, userId: string, data: any): Promise<any>;
  deleteBiomarker(id: string, userId: string): Promise<void>;

  // Body Composition Scanning
  getBodyCompositionScans(userId: string, limit?: number): Promise<BodyCompositionScan[]>;
  getBodyCompositionScan(id: string, userId: string): Promise<BodyCompositionScan | undefined>;
  getLatestBodyCompositionScan(userId: string): Promise<BodyCompositionScan | undefined>;
  getBodyCompositionScansByMode(userId: string, scanMode: string, limit?: number): Promise<BodyCompositionScan[]>;
  createBodyCompositionScan(scan: InsertBodyCompositionScan): Promise<BodyCompositionScan>;
  updateBodyCompositionScan(id: string, userId: string, data: Partial<InsertBodyCompositionScan>): Promise<BodyCompositionScan>;
  deleteBodyCompositionScan(id: string, userId: string): Promise<void>;
  getBodyCompositionProgress(userId: string, startDate?: string, endDate?: string): Promise<BodyCompositionScan[]>;

  // Crypto / Token System
  getTokenConfig(): Promise<TokenConfig | undefined>;
  createTokenConfig(config: InsertTokenConfig): Promise<TokenConfig>;
  updateTokenConfig(id: string, data: Partial<InsertTokenConfig>): Promise<TokenConfig>;
  getTokenBalance(userId: string): Promise<TokenBalance | undefined>;
  createTokenBalance(balance: InsertTokenBalance): Promise<TokenBalance>;
  updateTokenBalance(userId: string, newBalance: string): Promise<TokenBalance>;
  getTokenTransactions(userId: string, limit?: number): Promise<TokenTransaction[]>;
  createTokenTransaction(transaction: InsertTokenTransaction): Promise<TokenTransaction>;
  getRewardConfigs(): Promise<RewardConfig[]>;
  getRewardConfig(activityType: string): Promise<RewardConfig | undefined>;
  createRewardConfig(config: InsertRewardConfig): Promise<RewardConfig>;
  updateRewardConfig(id: string, data: Partial<InsertRewardConfig>): Promise<RewardConfig>;
  getTotalTokensEarned(userId: string): Promise<string>;
  getTotalTokensSpent(userId: string): Promise<string>;
  
  // External Wallets
  getExternalWallet(userId: string): Promise<any | undefined>;
  getExternalWalletByAddress(walletAddress: string): Promise<any | undefined>;
  createExternalWallet(wallet: any): Promise<any>;
  updateExternalWallet(userId: string, data: any): Promise<any>;
  deleteExternalWallet(userId: string): Promise<void>;
  
  // Coach-Client Check-Ins
  createCheckIn(checkIn: InsertClientCheckIn): Promise<ClientCheckIn>;
  getClientCheckIns(clientId: string, limit?: number): Promise<ClientCheckIn[]>;
  getCoachPendingCheckIns(coachId: string): Promise<ClientCheckIn[]>;
  getCheckIn(id: string): Promise<ClientCheckIn | undefined>;
  updateCheckIn(id: string, data: Partial<InsertClientCheckIn>): Promise<ClientCheckIn>;
  submitCheckIn(id: string, clientId: string, data: Partial<InsertClientCheckIn>): Promise<ClientCheckIn>;
  reviewCheckIn(id: string, coachId: string, feedback: string, privateNotes?: string): Promise<ClientCheckIn>;
  
  // Processed Deposits
  getProcessedDeposit(transactionSignature: string): Promise<any | undefined>;
  createProcessedDeposit(deposit: any): Promise<any>;
  getProcessedDeposits(userId: string, limit?: number): Promise<any[]>;

  // User Blocking & Safety
  blockUser(blockerId: string, blockedId: string, reason?: string): Promise<BlockedUser>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  getBlockedUsers(userId: string): Promise<BlockedUser[]>;
  isUserBlocked(blockerId: string, blockedId: string): Promise<boolean>;
  
  // Content Reporting
  reportContent(report: InsertContentReport): Promise<ContentReport>;
  getReports(status?: string, limit?: number): Promise<ContentReport[]>;
  updateReportStatus(reportId: string, status: string, reviewedBy: string, reviewNotes?: string): Promise<ContentReport>;
  
  // Bug Reports
  createBugReport(report: InsertBugReport): Promise<BugReport>;
  getBugReports(userId?: string, status?: string, limit?: number): Promise<BugReport[]>;
  getBugReport(id: string): Promise<BugReport | undefined>;
  updateBugReportStatus(id: string, status: string, adminNotes?: string): Promise<BugReport>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const lowerUsername = username.toLowerCase();
    const [user] = await db.select().from(users).where(
      sql`LOWER(${users.username}) = ${lowerUsername}`
    );
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (!insertUser.username || !insertUser.password) {
      throw new Error("Username and password are required");
    }
    
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db.insert(users).values({
      username: insertUser.username,
      password: hashedPassword,
      authProvider: 'local',
    }).returning();
    
    await db.insert(userStats).values({ userId: user.id });
    
    const defaultAchievements = [
      { userId: user.id, name: "Week Warrior", description: "7-day streak", icon: "Flame" },
      { userId: user.id, name: "Challenge Master", description: "10 challenges", icon: "Trophy" },
      { userId: user.id, name: "Goal Crusher", description: "Hit all goals", icon: "Target" },
      { userId: user.id, name: "Consistency King", description: "30-day streak", icon: "Star" },
    ];
    await db.insert(achievements).values(defaultAchievements);
    
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        authProvider: 'oauth',
        emailVerified: true,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          username: userData.username,
          updatedAt: new Date(),
        },
      })
      .returning();
    
    const existingStats = await db.select().from(userStats).where(eq(userStats.userId, user.id));
    if (existingStats.length === 0) {
      await db.insert(userStats).values({ userId: user.id });
    }
    
    const existingAchievements = await db.select().from(achievements).where(eq(achievements.userId, user.id));
    if (existingAchievements.length === 0) {
      const defaultAchievements = [
        { userId: user.id, name: "Week Warrior", description: "7-day streak", icon: "Flame" },
        { userId: user.id, name: "Challenge Master", description: "10 challenges", icon: "Trophy" },
        { userId: user.id, name: "Goal Crusher", description: "Hit all goals", icon: "Target" },
        { userId: user.id, name: "Consistency King", description: "30-day streak", icon: "Star" },
      ];
      await db.insert(achievements).values(defaultAchievements);
    }
    
    return user;
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    if (!user.password) {
      return false;
    }
    return bcrypt.compare(password, user.password);
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ stripeCustomerId, stripeSubscriptionId })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateUserSubscription(userId: string, tier: string, status: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ subscriptionTier: tier, subscriptionStatus: status })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateUserEmail(userId: string, email: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ email, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateUserUsername(userId: string, username: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ username, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async createVerificationToken(userId: string): Promise<string> {
    const crypto = await import('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    
    await db
      .update(users)
      .set({ 
        verificationToken: token, 
        verificationTokenExpires: expiresAt,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId));
    
    return token;
  }

  async verifyEmailToken(token: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.verificationToken, token));
    
    if (!user) {
      return undefined;
    }

    // Check if token has expired
    if (user.verificationTokenExpires && new Date() > user.verificationTokenExpires) {
      return undefined;
    }
    
    const [updated] = await db
      .update(users)
      .set({
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();
    
    return updated;
  }

  async createWebAuthnCredential(credential: InsertWebAuthnCredential): Promise<WebAuthnCredential> {
    const [newCredential] = await db.insert(webAuthnCredentials).values(credential).returning();
    return newCredential;
  }

  async getWebAuthnCredential(credentialId: string): Promise<WebAuthnCredential | undefined> {
    const [credential] = await db.select().from(webAuthnCredentials).where(eq(webAuthnCredentials.credentialId, credentialId));
    return credential;
  }

  async getUserWebAuthnCredentials(userId: string): Promise<WebAuthnCredential[]> {
    return db.select().from(webAuthnCredentials).where(eq(webAuthnCredentials.userId, userId));
  }

  async updateWebAuthnCounter(credentialId: string, counter: number): Promise<void> {
    await db.update(webAuthnCredentials)
      .set({ counter })
      .where(eq(webAuthnCredentials.credentialId, credentialId));
  }

  async deleteWebAuthnCredential(id: string): Promise<void> {
    await db.delete(webAuthnCredentials).where(eq(webAuthnCredentials.id, id));
  }

  async getHealthMetrics(userId: string): Promise<HealthMetrics | undefined> {
    const [metrics] = await db.select().from(healthMetrics).where(eq(healthMetrics.userId, userId));
    return metrics;
  }

  async upsertHealthMetrics(metrics: InsertHealthMetrics): Promise<HealthMetrics> {
    const existing = await this.getHealthMetrics(metrics.userId);
    
    if (existing) {
      const [updated] = await db
        .update(healthMetrics)
        .set({ ...metrics, updatedAt: new Date() })
        .where(eq(healthMetrics.userId, metrics.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(healthMetrics).values(metrics).returning();
    return created;
  }

  async getNutritionPlans(userId: string, limit = 5): Promise<NutritionPlan[]> {
    return db.select().from(nutritionPlans)
      .where(eq(nutritionPlans.userId, userId))
      .orderBy(desc(nutritionPlans.createdAt))
      .limit(limit);
  }

  async createNutritionPlan(plan: InsertNutritionPlan): Promise<NutritionPlan> {
    const [created] = await db.insert(nutritionPlans).values(plan).returning();
    return created;
  }

  async getAiMealPlans(userId: string, limit = 10): Promise<AiMealPlan[]> {
    return db.select().from(aiMealPlans)
      .where(eq(aiMealPlans.userId, userId))
      .orderBy(desc(aiMealPlans.createdAt))
      .limit(limit);
  }

  async getAiMealPlan(id: string, userId: string): Promise<AiMealPlan | undefined> {
    const [plan] = await db.select().from(aiMealPlans)
      .where(and(eq(aiMealPlans.id, id), eq(aiMealPlans.userId, userId)));
    return plan;
  }

  async createAiMealPlan(plan: InsertAiMealPlan): Promise<AiMealPlan> {
    const [created] = await db.insert(aiMealPlans).values(plan).returning();
    return created;
  }

  async deleteAiMealPlan(id: string, userId: string): Promise<void> {
    await db.delete(aiMealPlans).where(and(eq(aiMealPlans.id, id), eq(aiMealPlans.userId, userId)));
  }

  async updateAiMealPlanName(id: string, userId: string, planName: string): Promise<AiMealPlan> {
    const [updated] = await db.update(aiMealPlans)
      .set({ planName })
      .where(and(eq(aiMealPlans.id, id), eq(aiMealPlans.userId, userId)))
      .returning();
    return updated;
  }

  async getFoodLogs(userId: string, date: string): Promise<FoodLog[]> {
    return db.select().from(foodLogs)
      .where(and(eq(foodLogs.userId, userId), eq(foodLogs.date, date)))
      .orderBy(desc(foodLogs.loggedAt));
  }

  async createFoodLog(log: InsertFoodLog): Promise<FoodLog> {
    const [created] = await db.insert(foodLogs).values(log).returning();
    
    await db.update(userStats)
      .set({ totalMeals: sql`${userStats.totalMeals} + 1` })
      .where(eq(userStats.userId, log.userId));
    
    return created;
  }

  async deleteFoodLog(id: string, userId: string): Promise<void> {
    await db.delete(foodLogs).where(and(eq(foodLogs.id, id), eq(foodLogs.userId, userId)));
  }

  async getSupplementLogs(userId: string, date: string): Promise<SupplementLog[]> {
    return db.select().from(supplementLogs)
      .where(and(eq(supplementLogs.userId, userId), eq(supplementLogs.date, date)))
      .orderBy(desc(supplementLogs.loggedAt));
  }

  async createSupplementLog(log: InsertSupplementLog): Promise<SupplementLog> {
    const [created] = await db.insert(supplementLogs).values(log).returning();
    return created;
  }

  async updateSupplementLog(id: string, userId: string, amount: number): Promise<SupplementLog> {
    const [updated] = await db
      .update(supplementLogs)
      .set({ amount })
      .where(and(eq(supplementLogs.id, id), eq(supplementLogs.userId, userId)))
      .returning();
    return updated;
  }

  async getChallenges(userId: string, date: string): Promise<Challenge[]> {
    return db.select().from(challenges)
      .where(and(eq(challenges.userId, userId), eq(challenges.date, date)))
      .orderBy(desc(challenges.id));
  }

  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [created] = await db.insert(challenges).values(challenge).returning();
    return created;
  }

  async completeChallenge(id: string, userId: string): Promise<Challenge> {
    const [updated] = await db
      .update(challenges)
      .set({ completed: true, completedAt: new Date() })
      .where(and(eq(challenges.id, id), eq(challenges.userId, userId)))
      .returning();
    
    await db.update(userStats)
      .set({ 
        totalChallenges: sql`${userStats.totalChallenges} + 1`,
        currency: sql`${userStats.currency} + 50`
      })
      .where(eq(userStats.userId, userId));
    
    return updated;
  }

  async getTasks(userId: string, date: string): Promise<Task[]> {
    return db.select().from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.date, date)))
      .orderBy(desc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [created] = await db.insert(tasks).values(task).returning();
    return created;
  }

  async updateTask(id: string, userId: string, completed: boolean): Promise<Task> {
    const [updated] = await db
      .update(tasks)
      .set({ completed })
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    return updated;
  }

  async deleteTask(id: string, userId: string): Promise<void> {
    await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
  }

  async getReflections(userId: string): Promise<Reflection[]> {
    return db.select().from(reflections)
      .where(eq(reflections.userId, userId))
      .orderBy(desc(reflections.weekOf));
  }

  async getReflection(userId: string, weekOf: string): Promise<Reflection | undefined> {
    const [reflection] = await db.select().from(reflections)
      .where(and(eq(reflections.userId, userId), eq(reflections.weekOf, weekOf)));
    return reflection;
  }

  async createReflection(reflection: InsertReflection): Promise<Reflection> {
    const [created] = await db.insert(reflections).values(reflection).returning();
    
    await db.update(userStats)
      .set({ 
        totalReflections: sql`${userStats.totalReflections} + 1`,
        currency: sql`${userStats.currency} + 100`
      })
      .where(eq(userStats.userId, reflection.userId));
    
    return created;
  }

  async updateReflection(id: string, userId: string, data: Partial<InsertReflection>): Promise<Reflection> {
    const [updated] = await db
      .update(reflections)
      .set(data)
      .where(and(eq(reflections.id, id), eq(reflections.userId, userId)))
      .returning();
    return updated;
  }

  async getUserStats(userId: string): Promise<UserStats> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    
    if (!stats) {
      const [created] = await db.insert(userStats).values({ userId }).returning();
      return created;
    }
    
    return stats;
  }

  async updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats> {
    const [updated] = await db
      .update(userStats)
      .set(updates)
      .where(eq(userStats.userId, userId))
      .returning();
    return updated;
  }

  async updateStreak(userId: string, date: string): Promise<void> {
    const stats = await this.getUserStats(userId);
    const lastActive = stats.lastActiveDate;
    const currentDate = new Date(date);
    
    if (lastActive) {
      const lastActiveDate = new Date(lastActive);
      const daysDiff = Math.floor((currentDate.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        const newStreak = (stats.currentStreak || 0) + 1;
        await db.update(userStats)
          .set({
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, stats.longestStreak || 0),
            lastActiveDate: date,
            currency: sql`${userStats.currency} + 10`
          })
          .where(eq(userStats.userId, userId));
      } else if (daysDiff > 1) {
        await db.update(userStats)
          .set({ currentStreak: 1, lastActiveDate: date })
          .where(eq(userStats.userId, userId));
      }
    } else {
      await db.update(userStats)
        .set({ currentStreak: 1, lastActiveDate: date })
        .where(eq(userStats.userId, userId));
    }
  }

  async getAchievements(userId: string): Promise<Achievement[]> {
    return db.select().from(achievements).where(eq(achievements.userId, userId));
  }

  async unlockAchievement(userId: string, name: string): Promise<Achievement> {
    const [updated] = await db
      .update(achievements)
      .set({ unlocked: true, unlockedAt: new Date() })
      .where(and(eq(achievements.userId, userId), eq(achievements.name, name)))
      .returning();
    
    await db.update(userStats)
      .set({ currency: sql`${userStats.currency} + 200` })
      .where(eq(userStats.userId, userId));
    
    return updated;
  }

  async getWaterLog(userId: string, date: string): Promise<WaterLog | undefined> {
    const [log] = await db.select().from(waterLogs)
      .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date)));
    return log;
  }

  async updateWaterLog(userId: string, date: string, milliliters: number): Promise<WaterLog> {
    const existing = await this.getWaterLog(userId, date);
    
    if (existing) {
      const [updated] = await db
        .update(waterLogs)
        .set({ milliliters })
        .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date)))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(waterLogs).values({ userId, date, milliliters }).returning();
    return created;
  }

  async getStepsLog(userId: string, date: string): Promise<StepsLog | undefined> {
    const [log] = await db.select().from(stepsLogs)
      .where(and(eq(stepsLogs.userId, userId), eq(stepsLogs.date, date)));
    return log;
  }

  async updateStepsLog(userId: string, date: string, steps: number): Promise<StepsLog> {
    const existing = await this.getStepsLog(userId, date);
    
    if (existing) {
      const [updated] = await db
        .update(stepsLogs)
        .set({ steps })
        .where(and(eq(stepsLogs.userId, userId), eq(stepsLogs.date, date)))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(stepsLogs).values({ userId, date, steps }).returning();
    return created;
  }

  async getConversations(userId: string): Promise<NutritionistConversation[]> {
    return db.select().from(nutritionistConversations)
      .where(eq(nutritionistConversations.userId, userId))
      .orderBy(desc(nutritionistConversations.lastMessageAt));
  }

  async getConversation(id: string, userId: string): Promise<NutritionistConversation | undefined> {
    const [conversation] = await db.select().from(nutritionistConversations)
      .where(and(eq(nutritionistConversations.id, id), eq(nutritionistConversations.userId, userId)));
    return conversation;
  }

  async createConversation(conversation: InsertNutritionistConversation): Promise<NutritionistConversation> {
    const [created] = await db.insert(nutritionistConversations).values(conversation).returning();
    return created;
  }

  async updateConversation(id: string, userId: string, data: Partial<InsertNutritionistConversation>): Promise<NutritionistConversation> {
    const [updated] = await db
      .update(nutritionistConversations)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(nutritionistConversations.id, id), eq(nutritionistConversations.userId, userId)))
      .returning();
    return updated;
  }

  async deleteConversation(id: string, userId: string): Promise<void> {
    await db.delete(nutritionistConversations)
      .where(and(eq(nutritionistConversations.id, id), eq(nutritionistConversations.userId, userId)));
  }

  async getMessages(conversationId: string, limit = 100): Promise<NutritionistMessage[]> {
    return db.select().from(nutritionistMessages)
      .where(eq(nutritionistMessages.conversationId, conversationId))
      .orderBy(nutritionistMessages.createdAt)
      .limit(limit);
  }

  async createMessage(message: InsertNutritionistMessage): Promise<NutritionistMessage> {
    const [created] = await db.insert(nutritionistMessages).values(message).returning();
    
    await db.update(nutritionistConversations)
      .set({ lastMessageAt: new Date(), updatedAt: new Date() })
      .where(eq(nutritionistConversations.id, message.conversationId));
    
    return created;
  }

  async getUserMessageCountSinceDate(userId: string, date: Date): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(nutritionistMessages)
      .where(and(
        eq(nutritionistMessages.userId, userId),
        eq(nutritionistMessages.role, "user"),
        sql`${nutritionistMessages.createdAt} >= ${date}`
      ));
    
    return Number(result[0]?.count || 0);
  }

  async getWorkoutPlans(userId: string, limit = 5): Promise<WorkoutPlan[]> {
    return db.select().from(workoutPlans)
      .where(eq(workoutPlans.userId, userId))
      .orderBy(desc(workoutPlans.createdAt))
      .limit(limit);
  }

  async getWorkoutPlan(id: string, userId: string): Promise<WorkoutPlan | undefined> {
    const [plan] = await db.select().from(workoutPlans)
      .where(and(eq(workoutPlans.id, id), eq(workoutPlans.userId, userId)))
      .limit(1);
    return plan;
  }

  async createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan> {
    const [created] = await db.insert(workoutPlans).values(plan).returning();
    return created;
  }

  async getExerciseCompletions(userId: string, workoutPlanId: string, date: string): Promise<ExerciseCompletion[]> {
    return db.select().from(exerciseCompletions)
      .where(and(
        eq(exerciseCompletions.userId, userId),
        eq(exerciseCompletions.workoutPlanId, workoutPlanId),
        eq(exerciseCompletions.date, date)
      ));
  }

  async toggleExerciseCompletion(userId: string, workoutPlanId: string, exerciseName: string, date: string): Promise<ExerciseCompletion | null> {
    const existing = await db.select().from(exerciseCompletions)
      .where(and(
        eq(exerciseCompletions.userId, userId),
        eq(exerciseCompletions.workoutPlanId, workoutPlanId),
        eq(exerciseCompletions.exerciseName, exerciseName),
        eq(exerciseCompletions.date, date)
      ))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(exerciseCompletions)
        .where(eq(exerciseCompletions.id, existing[0].id));
      return null;
    } else {
      const [created] = await db.insert(exerciseCompletions)
        .values({ userId, workoutPlanId, exerciseName, date })
        .returning();
      return created;
    }
  }

  async logExercisePerformance(performance: InsertExercisePerformance): Promise<ExercisePerformance> {
    const [created] = await db.insert(exercisePerformance).values(performance).returning();
    return created;
  }

  async getExercisePerformance(userId: string, exerciseName: string, limit: number = 50): Promise<ExercisePerformance[]> {
    return db.select().from(exercisePerformance)
      .where(and(
        eq(exercisePerformance.userId, userId),
        eq(exercisePerformance.exerciseName, exerciseName)
      ))
      .orderBy(desc(exercisePerformance.date), desc(exercisePerformance.setNumber))
      .limit(limit);
  }

  async getWorkoutPerformance(userId: string, workoutPlanId: string, date: string): Promise<ExercisePerformance[]> {
    return db.select().from(exercisePerformance)
      .where(and(
        eq(exercisePerformance.userId, userId),
        eq(exercisePerformance.workoutPlanId, workoutPlanId),
        eq(exercisePerformance.date, date)
      ))
      .orderBy(exercisePerformance.setNumber);
  }

  async getExerciseHistory(userId: string, exerciseName: string, days: number = 30): Promise<ExercisePerformance[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    return db.select().from(exercisePerformance)
      .where(and(
        eq(exercisePerformance.userId, userId),
        eq(exercisePerformance.exerciseName, exerciseName),
        sql`${exercisePerformance.date} >= ${cutoffDateStr}`
      ))
      .orderBy(desc(exercisePerformance.date), exercisePerformance.setNumber);
  }

  async getActiveWorkoutSession(userId: string, date: string): Promise<WorkoutSession | undefined> {
    const [session] = await db.select().from(workoutSessions)
      .where(and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.date, date),
        eq(workoutSessions.status, 'in_progress')
      ))
      .limit(1);
    return session;
  }

  async createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const [created] = await db.insert(workoutSessions).values(session).returning();
    return created;
  }

  async updateWorkoutSession(sessionId: string, userId: string, data: Partial<InsertWorkoutSession>): Promise<WorkoutSession> {
    const [updated] = await db.update(workoutSessions)
      .set(data)
      .where(and(
        eq(workoutSessions.id, sessionId),
        eq(workoutSessions.userId, userId)
      ))
      .returning();
    return updated;
  }

  async completeWorkoutSession(sessionId: string, userId: string): Promise<WorkoutSession> {
    const [updated] = await db.update(workoutSessions)
      .set({ status: 'completed', completedAt: new Date() })
      .where(and(
        eq(workoutSessions.id, sessionId),
        eq(workoutSessions.userId, userId)
      ))
      .returning();
    return updated;
  }

  async getWorkoutSessions(
    userId: string, 
    options?: { 
      status?: 'in_progress' | 'completed' | 'abandoned';
      limit?: number;
      offset?: number;
    }
  ): Promise<WorkoutSession[]> {
    let query = db.select().from(workoutSessions)
      .where(eq(workoutSessions.userId, userId))
      .$dynamic();
    
    if (options?.status) {
      query = query.where(eq(workoutSessions.status, options.status));
    }
    
    query = query.orderBy(desc(workoutSessions.date), desc(workoutSessions.startedAt));
    
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    
    if (options?.offset) {
      query = query.offset(options.offset);
    }
    
    return await query;
  }

  async getWorkoutSessionById(sessionId: string, userId: string): Promise<WorkoutSession | undefined> {
    const [session] = await db.select().from(workoutSessions)
      .where(and(
        eq(workoutSessions.id, sessionId),
        eq(workoutSessions.userId, userId)
      ))
      .limit(1);
    return session;
  }

  async getNonNegotiables(userId: string): Promise<NonNegotiable[]> {
    return db.select().from(nonNegotiables)
      .where(eq(nonNegotiables.userId, userId))
      .orderBy(nonNegotiables.createdAt);
  }

  async createNonNegotiable(nonNegotiable: InsertNonNegotiable): Promise<NonNegotiable> {
    const [created] = await db.insert(nonNegotiables).values(nonNegotiable).returning();
    return created;
  }

  async deleteNonNegotiable(id: string, userId: string): Promise<void> {
    await db.delete(nonNegotiables)
      .where(and(
        eq(nonNegotiables.id, id),
        eq(nonNegotiables.userId, userId)
      ));
  }

  async getNonNegotiableCompletions(userId: string, date: string): Promise<NonNegotiableCompletion[]> {
    return db.select().from(nonNegotiableCompletions)
      .where(and(
        eq(nonNegotiableCompletions.userId, userId),
        eq(nonNegotiableCompletions.date, date)
      ));
  }

  async toggleNonNegotiableCompletion(nonNegotiableId: string, userId: string, date: string): Promise<NonNegotiableCompletion | null> {
    const existing = await db.select().from(nonNegotiableCompletions)
      .where(and(
        eq(nonNegotiableCompletions.nonNegotiableId, nonNegotiableId),
        eq(nonNegotiableCompletions.date, date)
      ))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(nonNegotiableCompletions)
        .where(eq(nonNegotiableCompletions.id, existing[0].id));
      return null;
    } else {
      const [created] = await db.insert(nonNegotiableCompletions)
        .values({ nonNegotiableId, userId, date })
        .returning();
      return created;
    }
  }

  async getExerciseLibrary(category?: string, difficulty?: string): Promise<ExerciseLibrary[]> {
    let query = db.select().from(exerciseLibrary);
    
    if (category && difficulty) {
      return db.select().from(exerciseLibrary)
        .where(and(eq(exerciseLibrary.category, category), eq(exerciseLibrary.difficulty, difficulty)));
    } else if (category) {
      return db.select().from(exerciseLibrary).where(eq(exerciseLibrary.category, category));
    } else if (difficulty) {
      return db.select().from(exerciseLibrary).where(eq(exerciseLibrary.difficulty, difficulty));
    }
    
    return db.select().from(exerciseLibrary);
  }

  async getExercise(id: string): Promise<ExerciseLibrary | undefined> {
    const [exercise] = await db.select().from(exerciseLibrary).where(eq(exerciseLibrary.id, id));
    return exercise;
  }

  async createExercise(exercise: InsertExerciseLibrary): Promise<ExerciseLibrary> {
    const [created] = await db.insert(exerciseLibrary).values(exercise).returning();
    return created;
  }

  async getNotes(userId: string): Promise<Note[]> {
    return db.select().from(notes)
      .where(eq(notes.userId, userId))
      .orderBy(desc(notes.updatedAt));
  }

  async getNote(id: string, userId: string): Promise<Note | undefined> {
    const [note] = await db.select().from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
    return note;
  }

  async createNote(note: InsertNote): Promise<Note> {
    const [created] = await db.insert(notes).values(note).returning();
    return created;
  }

  async updateNote(id: string, userId: string, data: Partial<InsertNote>): Promise<Note> {
    const [updated] = await db
      .update(notes)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning();
    return updated;
  }

  async deleteNote(id: string, userId: string): Promise<void> {
    await db.delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
  }

  // Templates
  async getTemplates(userId?: string, category?: string): Promise<Template[]> {
    const conditions = [];
    
    // Include system templates and optionally user's custom templates
    if (userId) {
      conditions.push(or(eq(templates.isSystem, true), eq(templates.userId, userId)));
    } else {
      conditions.push(eq(templates.isSystem, true));
    }
    
    if (category) {
      conditions.push(eq(templates.category, category));
    }
    
    return db.select().from(templates)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(templates.updatedAt), desc(templates.usageCount));
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates)
      .where(eq(templates.id, id));
    return template;
  }

  async createTemplate(template: InsertTemplate): Promise<Template> {
    const [created] = await db.insert(templates).values(template).returning();
    return created;
  }

  async updateTemplate(id: string, userId: string, data: Partial<InsertTemplate>): Promise<Template> {
    const [updated] = await db
      .update(templates)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(templates.id, id), eq(templates.userId, userId)))
      .returning();
    return updated;
  }

  async deleteTemplate(id: string, userId: string): Promise<void> {
    await db.delete(templates)
      .where(and(eq(templates.id, id), eq(templates.userId, userId)));
  }

  async incrementTemplateUsage(id: string): Promise<void> {
    await db
      .update(templates)
      .set({ 
        usageCount: sql`${templates.usageCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(templates.id, id));
  }

  async getHabits(userId: string): Promise<Habit[]> {
    return db.select().from(habits)
      .where(and(eq(habits.userId, userId), eq(habits.active, true)))
      .orderBy(desc(habits.createdAt));
  }

  async getHabit(id: string, userId: string): Promise<Habit | undefined> {
    const [habit] = await db.select().from(habits)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)));
    return habit;
  }

  async createHabit(habit: InsertHabit): Promise<Habit> {
    const [created] = await db.insert(habits).values(habit).returning();
    return created;
  }

  async updateHabit(id: string, userId: string, data: Partial<InsertHabit>): Promise<Habit> {
    const [updated] = await db
      .update(habits)
      .set(data)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .returning();
    return updated;
  }

  async deleteHabit(id: string, userId: string): Promise<void> {
    await db.update(habits)
      .set({ active: false })
      .where(and(eq(habits.id, id), eq(habits.userId, userId)));
  }

  async getHabitLogs(habitId: string, userId: string, startDate: string, endDate: string): Promise<HabitLog[]> {
    return db.select().from(habitLogs)
      .where(and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.userId, userId),
        sql`${habitLogs.date} >= ${startDate}`,
        sql`${habitLogs.date} <= ${endDate}`
      ))
      .orderBy(habitLogs.date);
  }

  async logHabit(log: InsertHabitLog): Promise<HabitLog> {
    const existing = await db.select().from(habitLogs)
      .where(and(
        eq(habitLogs.habitId, log.habitId),
        eq(habitLogs.date, log.date)
      ))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(habitLogs)
        .set({ completed: log.completed })
        .where(eq(habitLogs.id, existing[0].id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(habitLogs).values(log).returning();
      return created;
    }
  }

  async updateHabitStreak(habitId: string, userId: string, date: string): Promise<void> {
    const habit = await this.getHabit(habitId, userId);
    if (!habit) return;

    const yesterday = new Date(date);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const [yesterdayLog] = await db.select().from(habitLogs)
      .where(and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.date, yesterdayStr),
        eq(habitLogs.completed, true)
      ))
      .limit(1);

    const newStreak = yesterdayLog ? (habit.currentStreak || 0) + 1 : 1;
    const longestStreak = Math.max(newStreak, habit.longestStreak || 0);

    await db.update(habits)
      .set({ 
        currentStreak: newStreak,
        longestStreak: longestStreak
      })
      .where(eq(habits.id, habitId));
  }

  async getReminders(userId: string): Promise<Reminder[]> {
    return db.select().from(reminders)
      .where(eq(reminders.userId, userId))
      .orderBy(desc(reminders.createdAt));
  }

  async getReminder(id: string, userId: string): Promise<Reminder | undefined> {
    const [reminder] = await db.select().from(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)));
    return reminder;
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const [created] = await db.insert(reminders).values(reminder).returning();
    return created;
  }

  async updateReminder(id: string, userId: string, data: Partial<InsertReminder>): Promise<Reminder> {
    const [updated] = await db
      .update(reminders)
      .set(data)
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)))
      .returning();
    return updated;
  }

  async deleteReminder(id: string, userId: string): Promise<void> {
    await db.delete(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)));
  }

  async updateReminderLastTriggered(id: string, userId: string): Promise<Reminder> {
    const [updated] = await db
      .update(reminders)
      .set({ lastTriggered: new Date() })
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)))
      .returning();
    return updated;
  }

  async useStreakFreezeToken(userId: string): Promise<UserStats> {
    const stats = await this.getUserStats(userId);
    
    const currentTokens = stats.streakFreezeTokens ?? 2;
    const tokensUsed = stats.tokensUsedThisMonth ?? 0;
    
    if (currentTokens <= 0) {
      throw new Error('No streak freeze tokens available');
    }

    const today = new Date().toISOString().split('T')[0];
    const [updated] = await db
      .update(userStats)
      .set({ 
        streakFreezeTokens: currentTokens - 1,
        tokensUsedThisMonth: tokensUsed + 1,
        lastActiveDate: today
      })
      .where(eq(userStats.userId, userId))
      .returning();
    
    return updated;
  }

  async resetMonthlyTokens(userId: string): Promise<UserStats> {
    const today = new Date().toISOString().split('T')[0];
    const [updated] = await db
      .update(userStats)
      .set({ 
        streakFreezeTokens: 2,
        tokensUsedThisMonth: 0,
        lastTokenResetDate: today
      })
      .where(eq(userStats.userId, userId))
      .returning();
    
    return updated;
  }

  async getMoodEnergyLogs(userId: string, startDate: string, endDate: string): Promise<MoodEnergyLog[]> {
    return db.select().from(moodEnergyLogs)
      .where(and(
        eq(moodEnergyLogs.userId, userId),
        sql`${moodEnergyLogs.date} >= ${startDate}`,
        sql`${moodEnergyLogs.date} <= ${endDate}`
      ))
      .orderBy(desc(moodEnergyLogs.date));
  }

  async createMoodEnergyLog(log: InsertMoodEnergyLog): Promise<MoodEnergyLog> {
    const existing = await db.select().from(moodEnergyLogs)
      .where(and(
        eq(moodEnergyLogs.userId, log.userId),
        eq(moodEnergyLogs.date, log.date)
      ))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(moodEnergyLogs)
        .set({ mood: log.mood, energy: log.energy, note: log.note })
        .where(eq(moodEnergyLogs.id, existing[0].id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(moodEnergyLogs).values(log).returning();
      return created;
    }
  }

  async getMoodEnergyInsights(userId: string, days: number): Promise<{ avgMood: number; avgEnergy: number; totalLogs: number }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().split('T')[0];

    const logs = await db.select().from(moodEnergyLogs)
      .where(and(
        eq(moodEnergyLogs.userId, userId),
        sql`${moodEnergyLogs.date} >= ${startDateStr}`
      ));

    if (logs.length === 0) {
      return { avgMood: 0, avgEnergy: 0, totalLogs: 0 };
    }

    const avgMood = logs.reduce((sum, log) => sum + log.mood, 0) / logs.length;
    const avgEnergy = logs.reduce((sum, log) => sum + log.energy, 0) / logs.length;

    return {
      avgMood: Math.round(avgMood * 10) / 10,
      avgEnergy: Math.round(avgEnergy * 10) / 10,
      totalLogs: logs.length
    };
  }

  async getMenstrualCycles(userId: string, limit: number = 12): Promise<MenstrualCycle[]> {
    return db.select().from(menstrualCycles)
      .where(eq(menstrualCycles.userId, userId))
      .orderBy(desc(menstrualCycles.startDate))
      .limit(limit);
  }

  async getMenstrualCycle(id: string, userId: string): Promise<MenstrualCycle | undefined> {
    const [cycle] = await db.select().from(menstrualCycles)
      .where(and(eq(menstrualCycles.id, id), eq(menstrualCycles.userId, userId)));
    return cycle;
  }

  async createMenstrualCycle(cycle: InsertMenstrualCycle): Promise<MenstrualCycle> {
    const [created] = await db.insert(menstrualCycles).values(cycle).returning();
    return created;
  }

  async updateMenstrualCycle(id: string, userId: string, data: Partial<InsertMenstrualCycle>): Promise<MenstrualCycle> {
    const [updated] = await db
      .update(menstrualCycles)
      .set(data)
      .where(and(eq(menstrualCycles.id, id), eq(menstrualCycles.userId, userId)))
      .returning();
    return updated;
  }

  async deleteMenstrualCycle(id: string, userId: string): Promise<void> {
    await db.delete(menstrualCycles)
      .where(and(eq(menstrualCycles.id, id), eq(menstrualCycles.userId, userId)));
  }

  async getCurrentCyclePhase(userId: string): Promise<{ phase: string; dayOfCycle: number } | null> {
    const cycles = await this.getMenstrualCycles(userId, 1);
    if (cycles.length === 0) return null;

    const latestCycle = cycles[0];
    const today = new Date();
    const startDate = new Date(latestCycle.startDate);
    const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const avgCycleLength = latestCycle.cycleLength || 28;
    const dayOfCycle = (daysDiff % avgCycleLength) + 1;
    
    let phase = '';
    if (dayOfCycle <= 5) {
      phase = 'menstrual';
    } else if (dayOfCycle <= 14) {
      phase = 'follicular';
    } else if (dayOfCycle <= 16) {
      phase = 'ovulation';
    } else {
      phase = 'luteal';
    }

    return { phase, dayOfCycle };
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async upsertUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(preferences.userId);
    
    if (existing) {
      const [updated] = await db
        .update(userPreferences)
        .set({ ...preferences, updatedAt: new Date() })
        .where(eq(userPreferences.userId, preferences.userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userPreferences).values(preferences).returning();
      return created;
    }
  }

  async getCalendarEvents(userId: string, startDate: string, endDate: string): Promise<CalendarEvent[]> {
    const events = await db
      .select()
      .from(calendarEvents)
      .where(
        and(
          eq(calendarEvents.userId, userId),
          gte(calendarEvents.date, startDate),
          lte(calendarEvents.date, endDate)
        )
      )
      .orderBy(calendarEvents.date, calendarEvents.startTime);
    return events;
  }

  async getCalendarEvent(id: string, userId: string): Promise<CalendarEvent | undefined> {
    const [event] = await db
      .select()
      .from(calendarEvents)
      .where(and(eq(calendarEvents.id, id), eq(calendarEvents.userId, userId)));
    return event;
  }

  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const [created] = await db.insert(calendarEvents).values(event).returning();
    return created;
  }

  async updateCalendarEvent(id: string, userId: string, data: Partial<InsertCalendarEvent>): Promise<CalendarEvent> {
    const [updated] = await db
      .update(calendarEvents)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(calendarEvents.id, id), eq(calendarEvents.userId, userId)))
      .returning();
    return updated;
  }

  async deleteCalendarEvent(id: string, userId: string): Promise<void> {
    await db.delete(calendarEvents)
      .where(and(eq(calendarEvents.id, id), eq(calendarEvents.userId, userId)));
  }

  // Pantry Items
  async getPantryItems(userId: string): Promise<PantryItem[]> {
    const items = await db.select().from(pantryItems)
      .where(eq(pantryItems.userId, userId))
      .orderBy(desc(pantryItems.createdAt));
    return items;
  }

  async getPantryItem(id: string, userId: string): Promise<PantryItem | undefined> {
    const [item] = await db.select().from(pantryItems)
      .where(and(eq(pantryItems.id, id), eq(pantryItems.userId, userId)));
    return item;
  }

  async createPantryItem(item: InsertPantryItem): Promise<PantryItem> {
    const [created] = await db.insert(pantryItems).values(item).returning();
    return created;
  }

  async updatePantryItem(id: string, userId: string, data: Partial<InsertPantryItem>): Promise<PantryItem> {
    const [updated] = await db
      .update(pantryItems)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(pantryItems.id, id), eq(pantryItems.userId, userId)))
      .returning();
    return updated;
  }

  async deletePantryItem(id: string, userId: string): Promise<void> {
    await db.delete(pantryItems)
      .where(and(eq(pantryItems.id, id), eq(pantryItems.userId, userId)));
  }

  // Fridge Items
  async getFridgeItems(userId: string): Promise<FridgeItem[]> {
    const items = await db.select().from(fridgeItems)
      .where(eq(fridgeItems.userId, userId))
      .orderBy(desc(fridgeItems.createdAt));
    return items;
  }

  async getFridgeItem(id: string, userId: string): Promise<FridgeItem | undefined> {
    const [item] = await db.select().from(fridgeItems)
      .where(and(eq(fridgeItems.id, id), eq(fridgeItems.userId, userId)));
    return item;
  }

  async createFridgeItem(item: InsertFridgeItem): Promise<FridgeItem> {
    const [created] = await db.insert(fridgeItems).values(item).returning();
    return created;
  }

  async updateFridgeItem(id: string, userId: string, data: Partial<InsertFridgeItem>): Promise<FridgeItem> {
    const [updated] = await db
      .update(fridgeItems)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(fridgeItems.id, id), eq(fridgeItems.userId, userId)))
      .returning();
    return updated;
  }

  async deleteFridgeItem(id: string, userId: string): Promise<void> {
    await db.delete(fridgeItems)
      .where(and(eq(fridgeItems.id, id), eq(fridgeItems.userId, userId)));
  }

  // Grocery List Items
  async getGroceryListItems(userId: string): Promise<GroceryListItem[]> {
    const items = await db.select().from(groceryListItems)
      .where(eq(groceryListItems.userId, userId))
      .orderBy(desc(groceryListItems.createdAt));
    return items;
  }

  async getGroceryListItem(id: string, userId: string): Promise<GroceryListItem | undefined> {
    const [item] = await db.select().from(groceryListItems)
      .where(and(eq(groceryListItems.id, id), eq(groceryListItems.userId, userId)));
    return item;
  }

  async createGroceryListItem(item: InsertGroceryListItem): Promise<GroceryListItem> {
    const [created] = await db.insert(groceryListItems).values(item).returning();
    return created;
  }

  async updateGroceryListItem(id: string, userId: string, data: Partial<InsertGroceryListItem>): Promise<GroceryListItem> {
    const [updated] = await db
      .update(groceryListItems)
      .set(data)
      .where(and(eq(groceryListItems.id, id), eq(groceryListItems.userId, userId)))
      .returning();
    return updated;
  }

  async deleteGroceryListItem(id: string, userId: string): Promise<void> {
    await db.delete(groceryListItems)
      .where(and(eq(groceryListItems.id, id), eq(groceryListItems.userId, userId)));
  }

  // Drug Library
  async getAllDrugs(): Promise<DrugLibrary[]> {
    const drugs = await db.select().from(drugLibrary).orderBy(drugLibrary.name);
    return drugs;
  }

  async getDrugsByType(drugType: string): Promise<DrugLibrary[]> {
    const drugs = await db.select().from(drugLibrary)
      .where(eq(drugLibrary.drugType, drugType))
      .orderBy(drugLibrary.name);
    return drugs;
  }

  async getDrugById(id: string): Promise<DrugLibrary | undefined> {
    const [drug] = await db.select().from(drugLibrary).where(eq(drugLibrary.id, id));
    return drug;
  }

  // Skin Conditions Library
  async getAllSkinConditions(): Promise<SkinCondition[]> {
    const conditions = await db.select().from(skinConditions).orderBy(skinConditions.name);
    return conditions;
  }

  async getSkinConditionsByCategory(category: string): Promise<SkinCondition[]> {
    const conditions = await db.select().from(skinConditions)
      .where(eq(skinConditions.category, category))
      .orderBy(skinConditions.name);
    return conditions;
  }

  async getSkinConditionById(id: string): Promise<SkinCondition | undefined> {
    const [condition] = await db.select().from(skinConditions).where(eq(skinConditions.id, id));
    return condition;
  }

  async searchSkinConditions(query: string): Promise<SkinCondition[]> {
    const searchLower = query.toLowerCase();
    const conditions = await db.select().from(skinConditions)
      .where(
        or(
          sql`LOWER(${skinConditions.name}) LIKE ${`%${searchLower}%`}`,
          sql`LOWER(${skinConditions.description}) LIKE ${`%${searchLower}%`}`
        )
      )
      .orderBy(skinConditions.name);
    return conditions;
  }

  // Wellness Tips Library
  async getWellnessTips(filters?: { category?: string; search?: string; tags?: string[] }): Promise<WellnessTip[]> {
    let query = db.select().from(wellnessTips).$dynamic();
    
    if (filters?.category) {
      query = query.where(eq(wellnessTips.category, filters.category));
    }
    
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      query = query.where(
        or(
          sql`LOWER(${wellnessTips.title}) LIKE ${`%${searchLower}%`}`,
          sql`LOWER(${wellnessTips.content}) LIKE ${`%${searchLower}%`}`
        )
      );
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      query = query.where(
        sql`${wellnessTips.tags} && ARRAY[${filters.tags.join(',')}]::text[]`
      );
    }
    
    const tips = await query.orderBy(desc(wellnessTips.createdAt));
    return tips;
  }

  async getWellnessTip(id: string): Promise<WellnessTip | undefined> {
    const [tip] = await db.select().from(wellnessTips).where(eq(wellnessTips.id, id));
    return tip;
  }

  async createWellnessTip(tip: InsertWellnessTip): Promise<WellnessTip> {
    const [newTip] = await db.insert(wellnessTips).values(tip).returning();
    return newTip!;
  }

  async updateWellnessTip(id: string, data: Partial<InsertWellnessTip>): Promise<WellnessTip> {
    const [updated] = await db.update(wellnessTips)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(wellnessTips.id, id))
      .returning();
    return updated!;
  }

  async deleteWellnessTip(id: string): Promise<void> {
    await db.delete(wellnessTips).where(eq(wellnessTips.id, id));
  }

  async incrementTipViews(id: string): Promise<void> {
    await db.update(wellnessTips)
      .set({ viewCount: sql`${wellnessTips.viewCount} + 1` })
      .where(eq(wellnessTips.id, id));
  }

  async toggleTipLike(userId: string, tipId: string): Promise<{ liked: boolean }> {
    const [existing] = await db.select().from(wellnessTipLikes)
      .where(and(eq(wellnessTipLikes.userId, userId), eq(wellnessTipLikes.tipId, tipId)));
    
    if (existing) {
      await db.delete(wellnessTipLikes)
        .where(and(eq(wellnessTipLikes.userId, userId), eq(wellnessTipLikes.tipId, tipId)));
      await db.update(wellnessTips)
        .set({ likeCount: sql`${wellnessTips.likeCount} - 1` })
        .where(eq(wellnessTips.id, tipId));
      return { liked: false };
    } else {
      await db.insert(wellnessTipLikes).values({ userId, tipId });
      await db.update(wellnessTips)
        .set({ likeCount: sql`${wellnessTips.likeCount} + 1` })
        .where(eq(wellnessTips.id, tipId));
      return { liked: true };
    }
  }

  async getTipLikes(tipId: string): Promise<WellnessTipLike[]> {
    const likes = await db.select().from(wellnessTipLikes).where(eq(wellnessTipLikes.tipId, tipId));
    return likes;
  }

  // Leaderboards
  async getLeaderboard(
    category: 'steps' | 'workouts' | 'habits' | 'challenges',
    period: 'weekly' | 'monthly' | 'all-time'
  ): Promise<Array<{ rank: number; userId: string; username: string; score: number; period: string }>> {
    const now = new Date();
    const periodDays = period === 'weekly' ? 7 : period === 'monthly' ? 30 : 0;
    const startDate = periodDays > 0 
      ? new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      : null;

    let results: any[] = [];

    if (category === 'steps') {
      const query = db
        .select({
          userId: users.id,
          username: users.username,
          score: sql<number>`COALESCE(SUM(${stepsLogs.steps}), 0)`.as('score')
        })
        .from(users)
        .leftJoin(stepsLogs, eq(stepsLogs.userId, users.id))
        .$dynamic();

      if (startDate) {
        results = await query.where(gte(stepsLogs.date, startDate)).groupBy(users.id, users.username).orderBy(desc(sql`score`));
      } else {
        results = await query.groupBy(users.id, users.username).orderBy(desc(sql`score`));
      }
    } else if (category === 'workouts') {
      // Build the join condition based on whether we need date filtering
      const joinCondition = startDate
        ? and(
            eq(workoutSessions.userId, users.id),
            eq(workoutSessions.status, 'completed'),
            gte(workoutSessions.date, startDate)
          )
        : and(
            eq(workoutSessions.userId, users.id),
            eq(workoutSessions.status, 'completed')
          );

      results = await db
        .select({
          userId: users.id,
          username: users.username,
          score: sql<number>`COUNT(${workoutSessions.id})`.as('score')
        })
        .from(users)
        .leftJoin(workoutSessions, joinCondition)
        .groupBy(users.id, users.username)
        .orderBy(desc(sql`score`));
    } else if (category === 'habits') {
      const query = db
        .select({
          userId: users.id,
          username: users.username,
          score: sql<number>`COUNT(${habitLogs.id})`.as('score')
        })
        .from(users)
        .leftJoin(habitLogs, eq(habitLogs.userId, users.id))
        .$dynamic();

      if (startDate) {
        results = await query.where(gte(habitLogs.date, startDate)).groupBy(users.id, users.username).orderBy(desc(sql`score`));
      } else {
        results = await query.groupBy(users.id, users.username).orderBy(desc(sql`score`));
      }
    } else if (category === 'challenges') {
      const query = db
        .select({
          userId: users.id,
          username: users.username,
          score: sql<number>`COUNT(${challenges.id})`.as('score')
        })
        .from(users)
        .leftJoin(challenges, and(eq(challenges.userId, users.id), eq(challenges.completed, true)))
        .$dynamic();

      if (startDate) {
        results = await query.where(sql`${challenges.completedAt} >= ${startDate}`).groupBy(users.id, users.username).orderBy(desc(sql`score`));
      } else {
        results = await query.groupBy(users.id, users.username).orderBy(desc(sql`score`));
      }
    }

    return results.map((r, index) => ({
      rank: index + 1,
      userId: r.userId,
      username: r.username,
      score: Number(r.score || 0),
      period
    }));
  }

  // Accountability Partners
  async getAccountabilityPairs(userId: string): Promise<any[]> {
    const pairs = await db
      .select()
      .from(accountabilityPairs)
      .where(
        and(
          or(eq(accountabilityPairs.user1Id, userId), eq(accountabilityPairs.user2Id, userId)),
          eq(accountabilityPairs.status, 'active')
        )
      );

    const pairsWithUsers = await Promise.all(
      pairs.map(async (pair) => {
        const partnerId = pair.user1Id === userId ? pair.user2Id : pair.user1Id;
        const [partner] = await db.select().from(users).where(eq(users.id, partnerId));
        return {
          ...pair,
          partner: { id: partner.id, username: partner.username }
        };
      })
    );

    return pairsWithUsers;
  }

  async createAccountabilityPairRequest(user1Id: string, user2Id: string): Promise<any> {
    const [pair] = await db
      .insert(accountabilityPairs)
      .values({ user1Id, user2Id, status: 'pending' })
      .returning();
    return pair;
  }

  async acceptAccountabilityPair(pairId: string, userId: string): Promise<any> {
    const [updated] = await db
      .update(accountabilityPairs)
      .set({ status: 'active' })
      .where(eq(accountabilityPairs.id, pairId))
      .returning();
    return updated;
  }

  async rejectAccountabilityPair(pairId: string): Promise<void> {
    await db.delete(accountabilityPairs).where(eq(accountabilityPairs.id, pairId));
  }

  async getPartnerProgress(partnerId: string, userId: string): Promise<any> {
    const today = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, partnerId));
    const recentSteps = await db
      .select()
      .from(stepsLogs)
      .where(and(eq(stepsLogs.userId, partnerId), gte(stepsLogs.date, sevenDaysAgo)));
    const recentHabits = await db
      .select()
      .from(habitLogs)
      .where(and(eq(habitLogs.userId, partnerId), gte(habitLogs.date, sevenDaysAgo)));
    const recentChallenges = await db
      .select()
      .from(challenges)
      .where(and(eq(challenges.userId, partnerId), eq(challenges.completed, true), gte(challenges.date, sevenDaysAgo)));

    return {
      stats,
      recentSteps: recentSteps.reduce((sum, log) => sum + log.steps, 0),
      recentHabits: recentHabits.length,
      recentChallenges: recentChallenges.length
    };
  }

  async getAllUsers(excludeUserId: string): Promise<User[]> {
    const allUsers = await db
      .select()
      .from(users)
      .where(sql`${users.id} != ${excludeUserId}`);

    const blockedByMeList = await this.getBlockedUsers(excludeUserId);
    const blockedIds = blockedByMeList.map(b => b.blockedId);
    
    const whoBlockedMeList = await db
      .select()
      .from(blockedUsers)
      .where(eq(blockedUsers.blockedId, excludeUserId));
    const blockerIds = whoBlockedMeList.map(b => b.blockerId);
    
    const allBlockedIds = [...blockedIds, ...blockerIds];
    return allUsers.filter(user => !allBlockedIds.includes(user.id));
  }

  // Crews
  async isCrewMember(crewId: string, userId: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(crewMembers)
      .where(and(eq(crewMembers.crewId, crewId), eq(crewMembers.userId, userId)))
      .limit(1);
    return !!member;
  }

  async getAllCrews(): Promise<any[]> {
    const allCrews = await db
      .select()
      .from(crews)
      .where(eq(crews.isPrivate, false))
      .orderBy(desc(crews.createdAt));

    const crewsWithCounts = await Promise.all(
      allCrews.map(async (crew) => {
        const memberCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(crewMembers)
          .where(eq(crewMembers.crewId, crew.id));
        return {
          ...crew,
          memberCount: Number(memberCount[0]?.count || 0)
        };
      })
    );

    return crewsWithCounts;
  }

  async getCrew(crewId: string): Promise<any | undefined> {
    const [crew] = await db.select().from(crews).where(eq(crews.id, crewId));
    if (!crew) return undefined;

    const memberCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(crewMembers)
      .where(eq(crewMembers.crewId, crewId));

    return {
      ...crew,
      memberCount: Number(memberCount[0]?.count || 0)
    };
  }

  async createCrew(data: InsertCrew): Promise<Crew> {
    const [crew] = await db.insert(crews).values(data).returning();
    await db.insert(crewMembers).values({
      crewId: crew.id,
      userId: data.createdBy,
      role: 'admin'
    });
    return crew;
  }

  async joinCrew(crewId: string, userId: string): Promise<CrewMember> {
    const [member] = await db
      .insert(crewMembers)
      .values({ crewId, userId, role: 'member' })
      .returning();
    return member;
  }

  async leaveCrew(crewId: string, userId: string): Promise<void> {
    await db
      .delete(crewMembers)
      .where(and(eq(crewMembers.crewId, crewId), eq(crewMembers.userId, userId)));
  }

  async getCrewMembers(crewId: string, requestingUserId?: string): Promise<any[]> {
    const members = await db
      .select({
        id: crewMembers.id,
        crewId: crewMembers.crewId,
        userId: crewMembers.userId,
        role: crewMembers.role,
        joinedAt: crewMembers.joinedAt,
        username: users.username
      })
      .from(crewMembers)
      .innerJoin(users, eq(users.id, crewMembers.userId))
      .where(eq(crewMembers.crewId, crewId));

    if (!requestingUserId) {
      return members;
    }

    const blockedByMeList = await this.getBlockedUsers(requestingUserId);
    const blockedIds = blockedByMeList.map(b => b.blockedId);
    
    const whoBlockedMeList = await db
      .select()
      .from(blockedUsers)
      .where(eq(blockedUsers.blockedId, requestingUserId));
    const blockerIds = whoBlockedMeList.map(b => b.blockerId);
    
    const allBlockedIds = [...blockedIds, ...blockerIds];
    return members.filter(member => !allBlockedIds.includes(member.userId));
  }

  async createCrewChallenge(data: InsertCrewChallenge): Promise<CrewChallenge> {
    const [challenge] = await db.insert(crewChallenges).values(data).returning();
    return challenge;
  }

  async getCrewChallenges(crewId: string): Promise<CrewChallenge[]> {
    return db
      .select()
      .from(crewChallenges)
      .where(eq(crewChallenges.crewId, crewId))
      .orderBy(desc(crewChallenges.createdAt));
  }

  async updateCrewChallengeProgress(challengeId: string, progress: any): Promise<CrewChallenge> {
    const [updated] = await db
      .update(crewChallenges)
      .set({ status: progress.status })
      .where(eq(crewChallenges.id, challengeId))
      .returning();
    return updated;
  }
  
  // Crew Activities
  async createCrewActivity(data: InsertCrewActivity): Promise<CrewActivity> {
    const [activity] = await db.insert(crewActivities).values(data).returning();
    return activity;
  }
  
  async getCrewActivities(crewId: string, limit = 50): Promise<any[]> {
    const activities = await db
      .select({
        id: crewActivities.id,
        activityType: crewActivities.activityType,
        activityData: crewActivities.activityData,
        createdAt: crewActivities.createdAt,
        username: users.username,
        userId: users.id,
      })
      .from(crewActivities)
      .leftJoin(users, eq(crewActivities.userId, users.id))
      .where(eq(crewActivities.crewId, crewId))
      .orderBy(desc(crewActivities.createdAt))
      .limit(limit);
    return activities;
  }

  // Personal Experiments (N-of-1)
  async getExperiments(userId: string): Promise<PersonalExperiment[]> {
    return db.select().from(personalExperiments)
      .where(eq(personalExperiments.userId, userId))
      .orderBy(desc(personalExperiments.createdAt));
  }

  async getExperiment(id: string, userId: string): Promise<PersonalExperiment | undefined> {
    const [experiment] = await db.select().from(personalExperiments)
      .where(and(eq(personalExperiments.id, id), eq(personalExperiments.userId, userId)));
    return experiment;
  }

  async createExperiment(experiment: InsertPersonalExperiment): Promise<PersonalExperiment> {
    const [created] = await db.insert(personalExperiments).values(experiment).returning();
    return created;
  }

  async updateExperiment(id: string, userId: string, data: Partial<InsertPersonalExperiment>): Promise<PersonalExperiment> {
    const [updated] = await db.update(personalExperiments)
      .set(data)
      .where(and(eq(personalExperiments.id, id), eq(personalExperiments.userId, userId)))
      .returning();
    return updated;
  }

  async deleteExperiment(id: string, userId: string): Promise<void> {
    await db.delete(personalExperiments)
      .where(and(eq(personalExperiments.id, id), eq(personalExperiments.userId, userId)));
  }

  // Experiment Logs
  async getExperimentLogs(experimentId: string): Promise<ExperimentLog[]> {
    return db.select().from(experimentLogs)
      .where(eq(experimentLogs.experimentId, experimentId))
      .orderBy(desc(experimentLogs.date));
  }

  async createExperimentLog(log: InsertExperimentLog): Promise<ExperimentLog> {
    const [created] = await db.insert(experimentLogs).values(log).returning();
    return created;
  }

  async deleteExperimentLog(id: string, experimentId: string): Promise<void> {
    await db.delete(experimentLogs)
      .where(and(eq(experimentLogs.id, id), eq(experimentLogs.experimentId, experimentId)));
  }

  // Recipe Builder
  async getRecipes(userId: string): Promise<Recipe[]> {
    return db.select().from(recipes)
      .where(eq(recipes.userId, userId))
      .orderBy(desc(recipes.createdAt));
  }

  async getRecipe(id: string, userId: string): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes)
      .where(and(eq(recipes.id, id), eq(recipes.userId, userId)));
    return recipe;
  }

  async getCommunityRecipes(): Promise<Recipe[]> {
    return db.select().from(recipes)
      .where(and(eq(recipes.isPublic, true), eq(recipes.verificationStatus, 'verified')))
      .orderBy(desc(recipes.createdAt));
  }

  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const [created] = await db.insert(recipes).values(recipe).returning();
    return created;
  }

  async updateRecipe(id: string, userId: string, data: Partial<InsertRecipe>): Promise<Recipe> {
    const [updated] = await db.update(recipes)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(recipes.id, id), eq(recipes.userId, userId)))
      .returning();
    return updated;
  }

  async deleteRecipe(id: string, userId: string): Promise<void> {
    await db.delete(recipes)
      .where(and(eq(recipes.id, id), eq(recipes.userId, userId)));
  }

  async createRecipeIngredient(ingredient: InsertRecipeIngredient): Promise<RecipeIngredient> {
    const [created] = await db.insert(recipeIngredients).values(ingredient).returning();
    return created;
  }

  async getRecipeIngredients(recipeId: string): Promise<RecipeIngredient[]> {
    return db.select().from(recipeIngredients)
      .where(eq(recipeIngredients.recipeId, recipeId))
      .orderBy(recipeIngredients.orderIndex);
  }

  async createRecipeInstruction(instruction: InsertRecipeInstruction): Promise<RecipeInstruction> {
    const [created] = await db.insert(recipeInstructions).values(instruction).returning();
    return created;
  }

  async getRecipeInstructions(recipeId: string): Promise<RecipeInstruction[]> {
    return db.select().from(recipeInstructions)
      .where(eq(recipeInstructions.recipeId, recipeId))
      .orderBy(recipeInstructions.stepNumber);
  }

  async verifyRecipe(id: string, status: string, notes?: string): Promise<Recipe> {
    const [updated] = await db.update(recipes)
      .set({ verificationStatus: status, verificationNotes: notes, updatedAt: new Date() })
      .where(eq(recipes.id, id))
      .returning();
    return updated;
  }

  // Social Features - User Follows
  async followUser(followerId: string, followingId: string): Promise<UserFollow> {
    const [follow] = await db.insert(userFollows).values({ followerId, followingId }).returning();
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db.delete(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followingId, followingId)));
  }

  async getFollowers(userId: string): Promise<any[]> {
    const followers = await db
      .select({
        id: userFollows.id,
        userId: users.id,
        username: users.username,
        createdAt: userFollows.createdAt
      })
      .from(userFollows)
      .innerJoin(users, eq(users.id, userFollows.followerId))
      .where(eq(userFollows.followingId, userId))
      .orderBy(desc(userFollows.createdAt));
    return followers;
  }

  async getFollowing(userId: string): Promise<any[]> {
    const following = await db
      .select({
        id: userFollows.id,
        userId: users.id,
        username: users.username,
        createdAt: userFollows.createdAt
      })
      .from(userFollows)
      .innerJoin(users, eq(users.id, userFollows.followingId))
      .where(eq(userFollows.followerId, userId))
      .orderBy(desc(userFollows.createdAt));
    return following;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followingId, followingId)))
      .limit(1);
    return !!result;
  }

  // Social Feed - Activity Posts
  async createActivityPost(post: InsertActivityPost): Promise<ActivityPost> {
    const [created] = await db.insert(activityPosts).values(post).returning();
    return created;
  }

  async getActivityFeed(userId: string, limit: number = 20, offset: number = 0): Promise<any[]> {
    const following = await db
      .select({ followingId: userFollows.followingId })
      .from(userFollows)
      .where(eq(userFollows.followerId, userId));
    
    const followingIds = following.map(f => f.followingId);
    followingIds.push(userId);

    // Get blocked users to filter them out
    const blocked = await db
      .select({ blockedId: blockedUsers.blockedId })
      .from(blockedUsers)
      .where(eq(blockedUsers.blockerId, userId));
    
    const blockedIds = blocked.map(b => b.blockedId);

    // Build where conditions
    const conditions: any[] = [
      eq(activityPosts.isPublic, true),
      sql`${activityPosts.userId} = ANY(ARRAY[${sql.join(followingIds.map(id => sql`${id}`), sql`, `)}])`
    ];
    
    // Add blocked user filter if there are any
    if (blockedIds.length > 0) {
      conditions.push(sql`${activityPosts.userId} NOT IN (${sql.join(blockedIds.map(id => sql`${id}`), sql`, `)})`);
    }

    const posts = await db
      .select({
        post: activityPosts,
        user: { id: users.id, username: users.username },
        reactionCount: sql<number>`COUNT(DISTINCT ${postReactions.id})`.as('reactionCount'),
        commentCount: sql<number>`COUNT(DISTINCT ${postComments.id})`.as('commentCount')
      })
      .from(activityPosts)
      .innerJoin(users, eq(users.id, activityPosts.userId))
      .leftJoin(postReactions, eq(postReactions.postId, activityPosts.id))
      .leftJoin(postComments, eq(postComments.postId, activityPosts.id))
      .where(and(...conditions))
      .groupBy(activityPosts.id, users.id, users.username)
      .orderBy(desc(activityPosts.createdAt))
      .limit(limit)
      .offset(offset);

    return posts;
  }

  async getUserPosts(userId: string, limit: number = 20): Promise<any[]> {
    const posts = await db
      .select({
        post: activityPosts,
        reactionCount: sql<number>`COUNT(DISTINCT ${postReactions.id})`.as('reactionCount'),
        commentCount: sql<number>`COUNT(DISTINCT ${postComments.id})`.as('commentCount')
      })
      .from(activityPosts)
      .leftJoin(postReactions, eq(postReactions.postId, activityPosts.id))
      .leftJoin(postComments, eq(postComments.postId, activityPosts.id))
      .where(eq(activityPosts.userId, userId))
      .groupBy(activityPosts.id)
      .orderBy(desc(activityPosts.createdAt))
      .limit(limit);

    return posts;
  }

  async deleteActivityPost(postId: string, userId: string): Promise<void> {
    await db.delete(activityPosts)
      .where(and(eq(activityPosts.id, postId), eq(activityPosts.userId, userId)));
  }

  // Post Reactions
  async addPostReaction(postId: string, userId: string, reactionType: string = 'like'): Promise<PostReaction> {
    const [reaction] = await db.insert(postReactions)
      .values({ postId, userId, reactionType })
      .returning();
    return reaction;
  }

  async removePostReaction(postId: string, userId: string): Promise<void> {
    await db.delete(postReactions)
      .where(and(eq(postReactions.postId, postId), eq(postReactions.userId, userId)));
  }

  async getPostReactions(postId: string): Promise<any[]> {
    return db
      .select({
        reaction: postReactions,
        user: { id: users.id, username: users.username }
      })
      .from(postReactions)
      .innerJoin(users, eq(users.id, postReactions.userId))
      .where(eq(postReactions.postId, postId))
      .orderBy(desc(postReactions.createdAt));
  }

  // Post Comments
  async addPostComment(comment: InsertPostComment): Promise<PostComment> {
    const [created] = await db.insert(postComments).values(comment).returning();
    return created;
  }

  async getPostComments(postId: string): Promise<any[]> {
    return db
      .select({
        comment: postComments,
        user: { id: users.id, username: users.username }
      })
      .from(postComments)
      .innerJoin(users, eq(users.id, postComments.userId))
      .where(eq(postComments.postId, postId))
      .orderBy(postComments.createdAt);
  }

  async deletePostComment(commentId: string, userId: string): Promise<void> {
    await db.delete(postComments)
      .where(and(eq(postComments.id, commentId), eq(postComments.userId, userId)));
  }

  // Recipe Reviews & Favorites
  async addRecipeReview(review: InsertRecipeReview): Promise<RecipeReview> {
    const [created] = await db.insert(recipeReviews).values(review).returning();
    return created;
  }

  async getRecipeReviews(recipeId: string): Promise<any[]> {
    return db
      .select({
        review: recipeReviews,
        user: { id: users.id, username: users.username }
      })
      .from(recipeReviews)
      .innerJoin(users, eq(users.id, recipeReviews.userId))
      .where(eq(recipeReviews.recipeId, recipeId))
      .orderBy(desc(recipeReviews.createdAt));
  }

  async getRecipeAverageRating(recipeId: string): Promise<number> {
    const [result] = await db
      .select({ avgRating: sql<number>`AVG(${recipeReviews.rating})` })
      .from(recipeReviews)
      .where(eq(recipeReviews.recipeId, recipeId));
    return Number(result?.avgRating || 0);
  }

  async addRecipeFavorite(userId: string, recipeId: string): Promise<RecipeFavorite> {
    const [fav] = await db.insert(recipeFavorites).values({ userId, recipeId }).returning();
    return fav;
  }

  async removeRecipeFavorite(userId: string, recipeId: string): Promise<void> {
    await db.delete(recipeFavorites)
      .where(and(eq(recipeFavorites.userId, userId), eq(recipeFavorites.recipeId, recipeId)));
  }

  async getUserFavoriteRecipes(userId: string): Promise<any[]> {
    return db
      .select({ recipe: recipes })
      .from(recipeFavorites)
      .innerJoin(recipes, eq(recipes.id, recipeFavorites.recipeId))
      .where(eq(recipeFavorites.userId, userId))
      .orderBy(desc(recipeFavorites.createdAt));
  }

  // Crew Messages
  async sendCrewMessage(message: InsertCrewMessage): Promise<CrewMessage> {
    const [created] = await db.insert(crewMessages).values(message).returning();
    return created;
  }

  async getCrewMessages(crewId: string, limit: number = 50): Promise<any[]> {
    return db
      .select({
        message: crewMessages,
        user: { id: users.id, username: users.username }
      })
      .from(crewMessages)
      .innerJoin(users, eq(users.id, crewMessages.userId))
      .where(eq(crewMessages.crewId, crewId))
      .orderBy(desc(crewMessages.createdAt))
      .limit(limit);
  }

  // Crew Invitations
  async sendCrewInvitation(invitation: InsertCrewInvitation): Promise<CrewInvitation> {
    const [created] = await db.insert(crewInvitations).values(invitation).returning();
    return created;
  }

  async getUserCrewInvitations(userId: string): Promise<any[]> {
    return db
      .select({
        invitation: crewInvitations,
        crew: crews,
        inviter: { id: users.id, username: users.username }
      })
      .from(crewInvitations)
      .innerJoin(crews, eq(crews.id, crewInvitations.crewId))
      .innerJoin(users, eq(users.id, crewInvitations.inviterId))
      .where(and(
        eq(crewInvitations.invitedUserId, userId),
        eq(crewInvitations.status, 'pending')
      ))
      .orderBy(desc(crewInvitations.createdAt));
  }

  async acceptCrewInvitation(invitationId: string): Promise<CrewInvitation> {
    const [updated] = await db.update(crewInvitations)
      .set({ status: 'accepted' })
      .where(eq(crewInvitations.id, invitationId))
      .returning();
    return updated;
  }

  async declineCrewInvitation(invitationId: string): Promise<void> {
    await db.update(crewInvitations)
      .set({ status: 'declined' })
      .where(eq(crewInvitations.id, invitationId));
  }

  // Crew Events
  async createCrewEvent(event: InsertCrewEvent): Promise<CrewEvent> {
    const [created] = await db.insert(crewEvents).values(event).returning();
    return created;
  }

  async getCrewEvents(crewId: string): Promise<CrewEvent[]> {
    return db.select().from(crewEvents)
      .where(eq(crewEvents.crewId, crewId))
      .orderBy(crewEvents.eventDate);
  }

  async rsvpCrewEvent(eventId: string, userId: string, status: string): Promise<CrewEventAttendee> {
    const existing = await db.select().from(crewEventAttendees)
      .where(and(eq(crewEventAttendees.eventId, eventId), eq(crewEventAttendees.userId, userId)))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db.update(crewEventAttendees)
        .set({ status })
        .where(and(eq(crewEventAttendees.eventId, eventId), eq(crewEventAttendees.userId, userId)))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(crewEventAttendees)
        .values({ eventId, userId, status })
        .returning();
      return created;
    }
  }

  async getEventAttendees(eventId: string): Promise<any[]> {
    return db
      .select({
        attendee: crewEventAttendees,
        user: { id: users.id, username: users.username }
      })
      .from(crewEventAttendees)
      .innerJoin(users, eq(users.id, crewEventAttendees.userId))
      .where(eq(crewEventAttendees.eventId, eventId));
  }

  // Recipe Collections
  async isCollectionOwner(collectionId: string, userId: string): Promise<boolean> {
    const [collection] = await db
      .select()
      .from(recipeCollections)
      .where(and(eq(recipeCollections.id, collectionId), eq(recipeCollections.userId, userId)))
      .limit(1);
    return !!collection;
  }

  async createRecipeCollection(collection: InsertRecipeCollection): Promise<RecipeCollection> {
    const [created] = await db.insert(recipeCollections).values(collection).returning();
    return created;
  }

  async getUserRecipeCollections(userId: string): Promise<RecipeCollection[]> {
    return db.select().from(recipeCollections)
      .where(eq(recipeCollections.userId, userId))
      .orderBy(desc(recipeCollections.createdAt));
  }

  async addRecipeToCollection(collectionId: string, recipeId: string): Promise<RecipeCollectionItem> {
    const [item] = await db.insert(recipeCollectionItems)
      .values({ collectionId, recipeId })
      .returning();
    return item;
  }

  async removeRecipeFromCollection(collectionId: string, recipeId: string): Promise<void> {
    await db.delete(recipeCollectionItems)
      .where(and(
        eq(recipeCollectionItems.collectionId, collectionId),
        eq(recipeCollectionItems.recipeId, recipeId)
      ));
  }

  async getCollectionRecipes(collectionId: string): Promise<any[]> {
    return db
      .select({ recipe: recipes })
      .from(recipeCollectionItems)
      .innerJoin(recipes, eq(recipes.id, recipeCollectionItems.recipeId))
      .where(eq(recipeCollectionItems.collectionId, collectionId))
      .orderBy(desc(recipeCollectionItems.addedAt));
  }

  // Running Circuit Tracker
  async getRunningCircuits(userId: string): Promise<RunningCircuit[]> {
    return db.select().from(runningCircuits)
      .where(eq(runningCircuits.userId, userId))
      .orderBy(desc(runningCircuits.createdAt));
  }

  async getRunningCircuit(id: string, userId: string): Promise<RunningCircuit | undefined> {
    const [circuit] = await db.select().from(runningCircuits)
      .where(and(eq(runningCircuits.id, id), eq(runningCircuits.userId, userId)));
    return circuit;
  }

  async createRunningCircuit(circuit: InsertRunningCircuit): Promise<RunningCircuit> {
    const [created] = await db.insert(runningCircuits).values(circuit).returning();
    return created;
  }

  async updateRunningCircuit(id: string, userId: string, data: Partial<InsertRunningCircuit>): Promise<RunningCircuit> {
    const [updated] = await db.update(runningCircuits)
      .set(data)
      .where(and(eq(runningCircuits.id, id), eq(runningCircuits.userId, userId)))
      .returning();
    return updated;
  }

  async deleteRunningCircuit(id: string, userId: string): Promise<void> {
    await db.delete(runningCircuits)
      .where(and(eq(runningCircuits.id, id), eq(runningCircuits.userId, userId)));
  }

  async getRunningCircuitLogs(circuitId: string): Promise<RunningCircuitLog[]> {
    return db.select().from(runningCircuitLogs)
      .where(eq(runningCircuitLogs.circuitId, circuitId))
      .orderBy(desc(runningCircuitLogs.date));
  }

  async createRunningCircuitLog(log: InsertRunningCircuitLog): Promise<RunningCircuitLog> {
    const [created] = await db.insert(runningCircuitLogs).values(log).returning();
    return created;
  }

  // Trail Discovery
  async getTrails(search?: string, difficulty?: string): Promise<Trail[]> {
    let query = db.select().from(trails).$dynamic();
    
    if (search) {
      query = query.where(or(
        sql`${trails.name} ILIKE ${`%${search}%`}`,
        sql`${trails.location} ILIKE ${`%${search}%`}`
      ));
    }
    
    if (difficulty) {
      query = query.where(eq(trails.difficulty, difficulty));
    }
    
    return query.orderBy(desc(trails.rating));
  }

  async getTrail(id: string): Promise<Trail | undefined> {
    const [trail] = await db.select().from(trails).where(eq(trails.id, id));
    return trail;
  }

  async createTrail(trail: InsertTrail): Promise<Trail> {
    const [created] = await db.insert(trails).values(trail).returning();
    return created;
  }

  async getSavedTrails(userId: string): Promise<SavedTrail[]> {
    return db.select().from(savedTrails)
      .where(eq(savedTrails.userId, userId))
      .orderBy(desc(savedTrails.savedAt));
  }

  async saveTrail(savedTrail: InsertSavedTrail): Promise<SavedTrail> {
    const [created] = await db.insert(savedTrails).values(savedTrail).returning();
    return created;
  }

  async removeSavedTrail(id: string, userId: string): Promise<void> {
    await db.delete(savedTrails)
      .where(and(eq(savedTrails.id, id), eq(savedTrails.userId, userId)));
  }

  async updateSavedTrail(id: string, userId: string, data: Partial<InsertSavedTrail>): Promise<SavedTrail> {
    const [updated] = await db.update(savedTrails)
      .set(data)
      .where(and(eq(savedTrails.id, id), eq(savedTrails.userId, userId)))
      .returning();
    return updated;
  }

  // WHOOP Integration
  async getWhoopToken(userId: string): Promise<WhoopToken | undefined> {
    const [token] = await db.select().from(whoopTokens).where(eq(whoopTokens.userId, userId));
    return token;
  }

  async upsertWhoopToken(token: InsertWhoopToken): Promise<WhoopToken> {
    const existing = await this.getWhoopToken(token.userId);
    
    if (existing) {
      const [updated] = await db.update(whoopTokens)
        .set({ ...token, updatedAt: new Date() })
        .where(eq(whoopTokens.userId, token.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopTokens).values(token).returning();
    return created;
  }

  async deleteWhoopToken(userId: string): Promise<void> {
    await db.delete(whoopTokens).where(eq(whoopTokens.userId, userId));
  }

  async getWhoopRecovery(userId: string, limit: number = 30): Promise<WhoopRecovery[]> {
    return db.select().from(whoopRecovery)
      .where(eq(whoopRecovery.userId, userId))
      .orderBy(desc(whoopRecovery.createdAt))
      .limit(limit);
  }

  async upsertWhoopRecovery(recovery: InsertWhoopRecovery): Promise<WhoopRecovery> {
    const [existing] = await db.select().from(whoopRecovery)
      .where(and(
        eq(whoopRecovery.userId, recovery.userId),
        eq(whoopRecovery.cycleId, recovery.cycleId)
      ));
    
    if (existing) {
      const [updated] = await db.update(whoopRecovery)
        .set({ ...recovery, updatedAt: new Date() })
        .where(eq(whoopRecovery.id, existing.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopRecovery).values(recovery).returning();
    return created;
  }

  async getWhoopSleep(userId: string, limit: number = 30): Promise<WhoopSleep[]> {
    return db.select().from(whoopSleep)
      .where(eq(whoopSleep.userId, userId))
      .orderBy(desc(whoopSleep.start))
      .limit(limit);
  }

  async upsertWhoopSleep(sleep: InsertWhoopSleep): Promise<WhoopSleep> {
    const existing = await db.select().from(whoopSleep)
      .where(eq(whoopSleep.id, sleep.id));
    
    if (existing.length > 0) {
      const [updated] = await db.update(whoopSleep)
        .set(sleep)
        .where(eq(whoopSleep.id, sleep.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopSleep).values(sleep).returning();
    return created;
  }

  async getWhoopWorkouts(userId: string, limit: number = 30): Promise<WhoopWorkout[]> {
    return db.select().from(whoopWorkouts)
      .where(eq(whoopWorkouts.userId, userId))
      .orderBy(desc(whoopWorkouts.start))
      .limit(limit);
  }

  async upsertWhoopWorkout(workout: InsertWhoopWorkout): Promise<WhoopWorkout> {
    const existing = await db.select().from(whoopWorkouts)
      .where(eq(whoopWorkouts.id, workout.id));
    
    if (existing.length > 0) {
      const [updated] = await db.update(whoopWorkouts)
        .set(workout)
        .where(eq(whoopWorkouts.id, workout.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopWorkouts).values(workout).returning();
    return created;
  }

  async getWhoopCycles(userId: string, limit: number = 30): Promise<WhoopCycle[]> {
    return db.select().from(whoopCycles)
      .where(eq(whoopCycles.userId, userId))
      .orderBy(desc(whoopCycles.start))
      .limit(limit);
  }

  async upsertWhoopCycle(cycle: InsertWhoopCycle): Promise<WhoopCycle> {
    const existing = await db.select().from(whoopCycles)
      .where(eq(whoopCycles.id, cycle.id));
    
    if (existing.length > 0) {
      const [updated] = await db.update(whoopCycles)
        .set(cycle)
        .where(eq(whoopCycles.id, cycle.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopCycles).values(cycle).returning();
    return created;
  }

  async getWhoopBodyMeasurement(userId: string): Promise<WhoopBodyMeasurement | undefined> {
    const [measurement] = await db.select().from(whoopBodyMeasurements)
      .where(eq(whoopBodyMeasurements.userId, userId));
    return measurement;
  }

  async upsertWhoopBodyMeasurement(measurement: InsertWhoopBodyMeasurement): Promise<WhoopBodyMeasurement> {
    const existing = await this.getWhoopBodyMeasurement(measurement.userId);
    
    if (existing) {
      const [updated] = await db.update(whoopBodyMeasurements)
        .set({ ...measurement, updatedAt: new Date() })
        .where(eq(whoopBodyMeasurements.userId, measurement.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(whoopBodyMeasurements).values(measurement).returning();
    return created;
  }

  async getWhoopTokenByUserId(whoopUserId: string): Promise<WhoopToken | undefined> {
    const [token] = await db.select().from(whoopTokens).where(eq(whoopTokens.whoopUserId, whoopUserId));
    return token;
  }

  async updateWhoopToken(token: Partial<InsertWhoopToken> & { userId: string }): Promise<WhoopToken> {
    const [updated] = await db.update(whoopTokens)
      .set({ ...token, updatedAt: new Date() })
      .where(eq(whoopTokens.userId, token.userId))
      .returning();
    return updated;
  }

  async deleteWhoopSleep(id: string): Promise<void> {
    await db.delete(whoopSleep).where(eq(whoopSleep.id, id));
  }

  async deleteWhoopWorkout(id: string): Promise<void> {
    await db.delete(whoopWorkouts).where(eq(whoopWorkouts.id, id));
  }

  // Strava Integration
  async getStravaToken(userId: string): Promise<any> {
    const [token] = await db.select().from(stravaTokens).where(eq(stravaTokens.userId, userId));
    return token;
  }

  async upsertStravaToken(token: any): Promise<any> {
    const existing = await this.getStravaToken(token.userId);
    
    if (existing) {
      const [updated] = await db.update(stravaTokens)
        .set({ ...token, updatedAt: new Date() })
        .where(eq(stravaTokens.userId, token.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(stravaTokens).values(token).returning();
    return created;
  }

  async deleteStravaToken(userId: string): Promise<void> {
    await db.delete(stravaTokens).where(eq(stravaTokens.userId, userId));
  }

  async getStravaActivities(userId: string, limit: number = 30): Promise<any[]> {
    return db.select().from(stravaActivities)
      .where(eq(stravaActivities.userId, userId))
      .orderBy(desc(stravaActivities.startDate))
      .limit(limit);
  }

  async upsertStravaActivity(activity: any): Promise<any> {
    const existing = await db.select().from(stravaActivities)
      .where(eq(stravaActivities.id, activity.id));
    
    if (existing.length > 0) {
      const [updated] = await db.update(stravaActivities)
        .set(activity)
        .where(eq(stravaActivities.id, activity.id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(stravaActivities).values(activity).returning();
    return created;
  }

  async deleteStravaActivity(id: string): Promise<void> {
    await db.delete(stravaActivities).where(eq(stravaActivities.id, id));
  }

  // Mood Tracking
  async getMoodLogs(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    if (startDate && endDate) {
      return db.select().from(moodLogs)
        .where(and(
          eq(moodLogs.userId, userId),
          gte(moodLogs.date, startDate),
          lte(moodLogs.date, endDate)
        ))
        .orderBy(desc(moodLogs.date));
    }
    
    return db.select().from(moodLogs)
      .where(eq(moodLogs.userId, userId))
      .orderBy(desc(moodLogs.date));
  }

  async getMoodLog(userId: string, date: string): Promise<any> {
    const [log] = await db.select().from(moodLogs)
      .where(and(
        eq(moodLogs.userId, userId),
        eq(moodLogs.date, date)
      ));
    return log;
  }

  async createMoodLog(log: any): Promise<any> {
    const [created] = await db.insert(moodLogs).values(log).returning();
    return created;
  }

  async updateMoodLog(id: string, userId: string, data: any): Promise<any> {
    const [updated] = await db.update(moodLogs)
      .set(data)
      .where(and(
        eq(moodLogs.id, id),
        eq(moodLogs.userId, userId)
      ))
      .returning();
    return updated;
  }

  // Training Load
  async getTrainingLoad(userId: string, startDate?: string, endDate?: string): Promise<TrainingLoad[]> {
    if (startDate && endDate) {
      return db.select().from(trainingLoad)
        .where(and(
          eq(trainingLoad.userId, userId),
          gte(trainingLoad.date, startDate),
          lte(trainingLoad.date, endDate)
        ))
        .orderBy(desc(trainingLoad.date));
    }
    
    return db.select().from(trainingLoad)
      .where(eq(trainingLoad.userId, userId))
      .orderBy(desc(trainingLoad.date));
  }

  async upsertTrainingLoad(load: InsertTrainingLoad): Promise<TrainingLoad> {
    const existing = await db.select().from(trainingLoad)
      .where(and(
        eq(trainingLoad.userId, load.userId),
        eq(trainingLoad.date, load.date)
      ));
    
    if (existing.length > 0) {
      const [updated] = await db.update(trainingLoad)
        .set(load)
        .where(eq(trainingLoad.id, existing[0].id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(trainingLoad).values(load).returning();
    return created;
  }

  // Terra Integration
  async getTerraUser(userId: string): Promise<any> {
    const [terraUser] = await db.select().from(terraUsers)
      .where(eq(terraUsers.userId, userId));
    return terraUser;
  }

  async upsertTerraUser(terraUser: any): Promise<any> {
    const existing = await this.getTerraUser(terraUser.userId);
    
    if (existing) {
      const [updated] = await db.update(terraUsers)
        .set(terraUser)
        .where(eq(terraUsers.userId, terraUser.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(terraUsers).values(terraUser).returning();
    return created;
  }

  async deleteTerraUser(userId: string): Promise<void> {
    await db.delete(terraUsers).where(eq(terraUsers.userId, userId));
  }

  async getTerraData(terraUserId: string, dataType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = db.select().from(terraData)
      .where(eq(terraData.terraUserId, terraUserId));
    
    if (dataType) {
      query = query.where(eq(terraData.dataType, dataType));
    }
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(terraData.date, startDate),
        lte(terraData.date, endDate)
      ));
    }
    
    return query.orderBy(desc(terraData.date));
  }

  async createTerraData(data: any): Promise<any> {
    const [created] = await db.insert(terraData).values(data).returning();
    return created;
  }

  // Terra Real-time Heart Rate
  async getTerraHeartRateByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = db.select().from(terraHeartRate)
      .where(eq(terraHeartRate.userId, userId));
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(sql`DATE(${terraHeartRate.startTime})`, startDate),
        lte(sql`DATE(${terraHeartRate.startTime})`, endDate)
      ));
    }
    
    return query.orderBy(desc(terraHeartRate.startTime));
  }

  async getTerraHeartRateByWorkout(workoutId: string): Promise<any[]> {
    return db.select().from(terraHeartRate)
      .where(eq(terraHeartRate.workoutId, workoutId))
      .orderBy(desc(terraHeartRate.startTime));
  }

  async createTerraHeartRate(data: any): Promise<any> {
    const [created] = await db.insert(terraHeartRate).values(data).returning();
    return created;
  }

  async getLatestHeartRate(userId: string): Promise<any> {
    const [latest] = await db.select().from(terraHeartRate)
      .where(eq(terraHeartRate.userId, userId))
      .orderBy(desc(terraHeartRate.startTime))
      .limit(1);
    return latest;
  }

  // Terra Sleep Tracking
  async getTerraSleepByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = db.select().from(terraSleep)
      .where(eq(terraSleep.userId, userId));
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(terraSleep.sleepDate, startDate),
        lte(terraSleep.sleepDate, endDate)
      ));
    }
    
    return query.orderBy(desc(terraSleep.sleepDate));
  }

  async getTerraSleepByDate(userId: string, sleepDate: string): Promise<any> {
    const [sleep] = await db.select().from(terraSleep)
      .where(and(
        eq(terraSleep.userId, userId),
        eq(terraSleep.sleepDate, sleepDate)
      ));
    return sleep;
  }

  async createTerraSleep(data: any): Promise<any> {
    const [created] = await db.insert(terraSleep).values(data).returning();
    return created;
  }

  async getSleepQualityTrend(userId: string, days: number): Promise<any[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return db.select({
      sleepDate: terraSleep.sleepDate,
      sleepQuality: terraSleep.sleepQuality,
      totalDuration: terraSleep.totalDuration,
      deepSleepDuration: terraSleep.deepSleepDuration,
      remSleepDuration: terraSleep.remSleepDuration,
      sleepEfficiency: terraSleep.sleepEfficiency,
    }).from(terraSleep)
      .where(and(
        eq(terraSleep.userId, userId),
        gte(terraSleep.sleepDate, startDate.toISOString().split('T')[0])
      ))
      .orderBy(terraSleep.sleepDate);
  }

  // Terra Continuous Glucose Monitoring
  async getTerraGlucoseByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = db.select().from(terraGlucose)
      .where(eq(terraGlucose.userId, userId));
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(terraGlucose.timestamp, new Date(startDate)),
        lte(terraGlucose.timestamp, new Date(endDate))
      ));
    }
    
    return query.orderBy(desc(terraGlucose.timestamp));
  }

  async getTerraGlucoseRecent(userId: string, hours: number): Promise<any[]> {
    const since = new Date();
    since.setHours(since.getHours() - hours);
    
    return db.select().from(terraGlucose)
      .where(and(
        eq(terraGlucose.userId, userId),
        gte(terraGlucose.timestamp, since)
      ))
      .orderBy(desc(terraGlucose.timestamp));
  }

  async createTerraGlucose(data: any): Promise<any> {
    const [created] = await db.insert(terraGlucose).values(data).returning();
    return created;
  }

  async getGlucoseTrends(userId: string, startDate: string, endDate: string): Promise<any> {
    const readings = await db.select().from(terraGlucose)
      .where(and(
        eq(terraGlucose.userId, userId),
        gte(terraGlucose.timestamp, new Date(startDate)),
        lte(terraGlucose.timestamp, new Date(endDate))
      ))
      .orderBy(terraGlucose.timestamp);
    
    if (readings.length === 0) {
      return {
        avgGlucose: null,
        minGlucose: null,
        maxGlucose: null,
        readings: [],
        timeInRange: { low: 0, normal: 0, high: 0 }
      };
    }
    
    const values = readings.map(r => r.glucoseValue);
    const avgGlucose = values.reduce((a, b) => a + b, 0) / values.length;
    const minGlucose = Math.min(...values);
    const maxGlucose = Math.max(...values);
    
    let low = 0, normal = 0, high = 0;
    readings.forEach(r => {
      if (r.glucoseValue < 70) low++;
      else if (r.glucoseValue > 180) high++;
      else normal++;
    });
    
    const total = readings.length;
    
    return {
      avgGlucose: Math.round(avgGlucose),
      minGlucose,
      maxGlucose,
      readings,
      timeInRange: {
        low: Math.round((low / total) * 100),
        normal: Math.round((normal / total) * 100),
        high: Math.round((high / total) * 100)
      }
    };
  }

  // Terra Activity Tracking
  async getTerraActivityByUser(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = db.select().from(terraActivity)
      .where(eq(terraActivity.userId, userId));
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(sql`DATE(${terraActivity.startTime})`, startDate),
        lte(sql`DATE(${terraActivity.startTime})`, endDate)
      ));
    }
    
    return query.orderBy(desc(terraActivity.startTime));
  }

  async getTerraActivityByType(userId: string, activityType: string, limit?: number): Promise<any[]> {
    let query = db.select().from(terraActivity)
      .where(and(
        eq(terraActivity.userId, userId),
        eq(terraActivity.activityType, activityType)
      ))
      .orderBy(desc(terraActivity.startTime));
    
    if (limit) {
      query = query.limit(limit);
    }
    
    return query;
  }

  async createTerraActivity(data: any): Promise<any> {
    const [created] = await db.insert(terraActivity).values(data).returning();
    return created;
  }

  async getTerraActivityById(id: string): Promise<any> {
    const [activity] = await db.select().from(terraActivity)
      .where(eq(terraActivity.id, id));
    return activity;
  }

  // Notification Preferences
  async getNotificationPreferences(userId: string): Promise<any> {
    const [preferences] = await db.select().from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));
    return preferences;
  }

  async upsertNotificationPreferences(preferences: any): Promise<any> {
    const existing = await this.getNotificationPreferences(preferences.userId);
    
    if (existing) {
      const [updated] = await db.update(notificationPreferences)
        .set({ ...preferences, updatedAt: new Date() })
        .where(eq(notificationPreferences.userId, preferences.userId))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(notificationPreferences).values(preferences).returning();
    return created;
  }

  // Biohacking: Fasting Tracker
  async getFastingSessions(userId: string, startDate?: string, endDate?: string): Promise<FastingSession[]> {
    if (startDate && endDate) {
      return db.select().from(fastingSessions)
        .where(and(
          eq(fastingSessions.userId, userId),
          sql`DATE(${fastingSessions.startTime}) >= ${startDate}`,
          sql`DATE(${fastingSessions.startTime}) <= ${endDate}`
        ))
        .orderBy(desc(fastingSessions.startTime));
    }
    
    return db.select().from(fastingSessions)
      .where(eq(fastingSessions.userId, userId))
      .orderBy(desc(fastingSessions.startTime));
  }

  async getActiveFastingSession(userId: string): Promise<FastingSession | undefined> {
    const [session] = await db.select().from(fastingSessions)
      .where(and(
        eq(fastingSessions.userId, userId),
        eq(fastingSessions.status, 'active')
      ))
      .orderBy(desc(fastingSessions.startTime));
    return session;
  }

  async getFastingStreakData(userId: string): Promise<{ currentStreak: number; longestStreak: number; totalCompleted: number; lastFastDate: string | null }> {
    const completedSessions = await db.select().from(fastingSessions)
      .where(and(
        eq(fastingSessions.userId, userId),
        eq(fastingSessions.status, 'completed')
      ))
      .orderBy(desc(fastingSessions.startTime));

    const totalCompleted = completedSessions.length;

    if (totalCompleted === 0) {
      return { currentStreak: 0, longestStreak: 0, totalCompleted: 0, lastFastDate: null };
    }

    const sessionsByDate = new Map<string, boolean>();
    completedSessions.forEach(session => {
      const dateStr = new Date(session.startTime).toISOString().split('T')[0];
      sessionsByDate.set(dateStr, true);
    });

    const sortedDates = Array.from(sessionsByDate.keys()).sort((a, b) => 
      new Date(b).getTime() - new Date(a).getTime()
    );

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sortedDates.length; i++) {
      const currentDate = new Date(sortedDates[i]);
      currentDate.setHours(0, 0, 0, 0);

      if (i === 0) {
        const daysDiff = Math.floor((today.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
        if (daysDiff <= 1) {
          currentStreak = 1;
          tempStreak = 1;
        }
      } else {
        const prevDate = new Date(sortedDates[i - 1]);
        prevDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.floor((prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
          tempStreak++;
          if (currentStreak > 0) {
            currentStreak++;
          }
        } else {
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
          tempStreak = 1;
        }
      }

      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    }

    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    const lastFastDate = sortedDates[0] || null;

    return { currentStreak, longestStreak, totalCompleted, lastFastDate };
  }

  async createFastingSession(session: InsertFastingSession): Promise<FastingSession> {
    const [created] = await db.insert(fastingSessions).values(session).returning();
    return created;
  }

  async updateFastingSession(id: string, userId: string, data: Partial<InsertFastingSession>): Promise<FastingSession> {
    const [updated] = await db.update(fastingSessions)
      .set(data)
      .where(and(
        eq(fastingSessions.id, id),
        eq(fastingSessions.userId, userId)
      ))
      .returning();
    return updated;
  }

  async endFastingSession(id: string, userId: string, status: string, breakReason?: string): Promise<FastingSession> {
    const session = await db.select().from(fastingSessions)
      .where(and(
        eq(fastingSessions.id, id),
        eq(fastingSessions.userId, userId)
      ));

    if (session.length === 0) {
      throw new Error('Fasting session not found');
    }

    const endTime = new Date();
    const startTime = new Date(session[0].startTime);
    const actualDuration = Math.floor((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));

    const [updated] = await db.update(fastingSessions)
      .set({
        endTime,
        actualDuration,
        status,
        breakReason
      })
      .where(and(
        eq(fastingSessions.id, id),
        eq(fastingSessions.userId, userId)
      ))
      .returning();
    return updated;
  }

  async deleteFastingSession(id: string, userId: string): Promise<void> {
    await db.delete(fastingSessions)
      .where(and(
        eq(fastingSessions.id, id),
        eq(fastingSessions.userId, userId)
      ));
  }

  // Biohacking: Cold/Heat Therapy
  async getTherapySessions(userId: string, startDate?: string, endDate?: string): Promise<TherapySession[]> {
    if (startDate && endDate) {
      return db.select().from(therapySessions)
        .where(and(
          eq(therapySessions.userId, userId),
          gte(therapySessions.date, startDate),
          lte(therapySessions.date, endDate)
        ))
        .orderBy(desc(therapySessions.date));
    }
    
    return db.select().from(therapySessions)
      .where(eq(therapySessions.userId, userId))
      .orderBy(desc(therapySessions.date));
  }

  async getTherapySessionsByType(userId: string, type: string, limit?: number): Promise<TherapySession[]> {
    const query = db.select().from(therapySessions)
      .where(and(
        eq(therapySessions.userId, userId),
        eq(therapySessions.type, type)
      ))
      .orderBy(desc(therapySessions.date));
    
    if (limit) {
      return query.limit(limit);
    }
    return query;
  }

  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    const [created] = await db.insert(therapySessions).values(session).returning();
    return created;
  }

  async updateTherapySession(id: string, userId: string, data: Partial<InsertTherapySession>): Promise<TherapySession> {
    const [updated] = await db.update(therapySessions)
      .set(data)
      .where(and(
        eq(therapySessions.id, id),
        eq(therapySessions.userId, userId)
      ))
      .returning();
    return updated;
  }

  async deleteTherapySession(id: string, userId: string): Promise<void> {
    await db.delete(therapySessions)
      .where(and(
        eq(therapySessions.id, id),
        eq(therapySessions.userId, userId)
      ));
  }

  // Biohacking: Custom Biomarker Types
  async getCustomBiomarkerTypes(userId: string): Promise<BiomarkerType[]> {
    return db.select().from(biomarkerTypes)
      .where(eq(biomarkerTypes.userId, userId))
      .orderBy(biomarkerTypes.category, biomarkerTypes.name);
  }

  async getCustomBiomarkerType(id: string, userId: string): Promise<BiomarkerType | undefined> {
    const [result] = await db.select().from(biomarkerTypes)
      .where(and(
        eq(biomarkerTypes.id, id),
        eq(biomarkerTypes.userId, userId)
      ))
      .limit(1);
    return result;
  }

  async createCustomBiomarkerType(type: InsertBiomarkerType): Promise<BiomarkerType> {
    const [created] = await db.insert(biomarkerTypes).values(type).returning();
    return created;
  }

  async updateCustomBiomarkerType(id: string, userId: string, data: Partial<InsertBiomarkerType>): Promise<BiomarkerType> {
    const [updated] = await db.update(biomarkerTypes)
      .set(data)
      .where(and(
        eq(biomarkerTypes.id, id),
        eq(biomarkerTypes.userId, userId)
      ))
      .returning();
    return updated;
  }

  async deleteCustomBiomarkerType(id: string, userId: string): Promise<void> {
    await db.delete(biomarkerTypes)
      .where(and(
        eq(biomarkerTypes.id, id),
        eq(biomarkerTypes.userId, userId)
      ));
  }

  // Biohacking: Biomarker Tracking
  async getBiomarkers(userId: string, type?: string, startDate?: string, endDate?: string): Promise<Biomarker[]> {
    let conditions = [eq(biomarkers.userId, userId)];
    
    if (type) {
      conditions.push(eq(biomarkers.type, type));
    }
    
    if (startDate && endDate) {
      conditions.push(gte(biomarkers.date, startDate));
      conditions.push(lte(biomarkers.date, endDate));
    }
    
    return db.select().from(biomarkers)
      .where(and(...conditions))
      .orderBy(desc(biomarkers.date), desc(biomarkers.measurementTime));
  }

  async getBiomarkerTypes(userId: string): Promise<string[]> {
    const results = await db.selectDistinct({ type: biomarkers.type })
      .from(biomarkers)
      .where(eq(biomarkers.userId, userId));
    return results.map(r => r.type);
  }

  async createBiomarker(biomarker: InsertBiomarker): Promise<Biomarker> {
    const [created] = await db.insert(biomarkers).values(biomarker).returning();
    return created;
  }

  async upsertBiomarker(biomarker: InsertBiomarker): Promise<{ biomarker: Biomarker; wasCreated: boolean }> {
    // Check if biomarker already exists for this user, type, date, and time
    const [existing] = await db.select().from(biomarkers)
      .where(and(
        eq(biomarkers.userId, biomarker.userId),
        eq(biomarkers.type, biomarker.type),
        eq(biomarkers.date, biomarker.date),
        eq(biomarkers.measurementTime, biomarker.measurementTime || "")
      ))
      .limit(1);

    if (existing) {
      // Update existing biomarker
      const [updated] = await db.update(biomarkers)
        .set(biomarker)
        .where(eq(biomarkers.id, existing.id))
        .returning();
      return { biomarker: updated, wasCreated: false };
    } else {
      // Create new biomarker
      const [created] = await db.insert(biomarkers).values(biomarker).returning();
      return { biomarker: created, wasCreated: true };
    }
  }

  async updateBiomarker(id: string, userId: string, data: Partial<InsertBiomarker>): Promise<Biomarker> {
    const [updated] = await db.update(biomarkers)
      .set(data)
      .where(and(
        eq(biomarkers.id, id),
        eq(biomarkers.userId, userId)
      ))
      .returning();
    return updated;
  }

  async deleteBiomarker(id: string, userId: string): Promise<void> {
    await db.delete(biomarkers)
      .where(and(
        eq(biomarkers.id, id),
        eq(biomarkers.userId, userId)
      ));
  }

  // Body Composition Scanning
  async getBodyCompositionScans(userId: string, limit: number = 50): Promise<BodyCompositionScan[]> {
    return await db.select().from(bodyCompositionScans)
      .where(eq(bodyCompositionScans.userId, userId))
      .orderBy(desc(bodyCompositionScans.scanDate))
      .limit(limit);
  }

  async getBodyCompositionScan(id: string, userId: string): Promise<BodyCompositionScan | undefined> {
    const [scan] = await db.select().from(bodyCompositionScans)
      .where(and(
        eq(bodyCompositionScans.id, id),
        eq(bodyCompositionScans.userId, userId)
      ))
      .limit(1);
    return scan;
  }

  async getLatestBodyCompositionScan(userId: string): Promise<BodyCompositionScan | undefined> {
    const [scan] = await db.select().from(bodyCompositionScans)
      .where(eq(bodyCompositionScans.userId, userId))
      .orderBy(desc(bodyCompositionScans.scanDate))
      .limit(1);
    return scan;
  }

  async getBodyCompositionScansByMode(userId: string, scanMode: string, limit: number = 50): Promise<BodyCompositionScan[]> {
    return await db.select().from(bodyCompositionScans)
      .where(and(
        eq(bodyCompositionScans.userId, userId),
        eq(bodyCompositionScans.scanMode, scanMode)
      ))
      .orderBy(desc(bodyCompositionScans.scanDate))
      .limit(limit);
  }

  async createBodyCompositionScan(scan: InsertBodyCompositionScan): Promise<BodyCompositionScan> {
    const [created] = await db.insert(bodyCompositionScans).values(scan).returning();
    return created;
  }

  async updateBodyCompositionScan(id: string, userId: string, data: Partial<InsertBodyCompositionScan>): Promise<BodyCompositionScan> {
    const [updated] = await db.update(bodyCompositionScans)
      .set({ ...data, updatedAt: new Date() })
      .where(and(
        eq(bodyCompositionScans.id, id),
        eq(bodyCompositionScans.userId, userId)
      ))
      .returning();
    return updated;
  }

  async deleteBodyCompositionScan(id: string, userId: string): Promise<void> {
    await db.delete(bodyCompositionScans)
      .where(and(
        eq(bodyCompositionScans.id, id),
        eq(bodyCompositionScans.userId, userId)
      ));
  }

  async getBodyCompositionProgress(userId: string, startDate?: string, endDate?: string): Promise<BodyCompositionScan[]> {
    let query = db.select().from(bodyCompositionScans)
      .where(eq(bodyCompositionScans.userId, userId));

    if (startDate && endDate) {
      query = query.where(and(
        eq(bodyCompositionScans.userId, userId),
        gte(bodyCompositionScans.scanDate, new Date(startDate)),
        lte(bodyCompositionScans.scanDate, new Date(endDate))
      )) as any;
    } else if (startDate) {
      query = query.where(and(
        eq(bodyCompositionScans.userId, userId),
        gte(bodyCompositionScans.scanDate, new Date(startDate))
      )) as any;
    }

    return await query.orderBy(desc(bodyCompositionScans.scanDate));
  }

  // Crypto / Token System
  async getTokenConfig(): Promise<TokenConfig | undefined> {
    const configs = await db.select().from(tokenConfig).where(eq(tokenConfig.isActive, true)).limit(1);
    return configs[0];
  }

  async createTokenConfig(config: InsertTokenConfig): Promise<TokenConfig> {
    const [created] = await db.insert(tokenConfig).values(config).returning();
    return created;
  }

  async updateTokenConfig(id: string, data: Partial<InsertTokenConfig>): Promise<TokenConfig> {
    const [updated] = await db.update(tokenConfig)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tokenConfig.id, id))
      .returning();
    return updated;
  }

  async getTokenBalance(userId: string): Promise<TokenBalance | undefined> {
    const [balance] = await db.select().from(tokenBalances).where(eq(tokenBalances.userId, userId));
    return balance;
  }

  async createTokenBalance(balance: InsertTokenBalance): Promise<TokenBalance> {
    const [created] = await db.insert(tokenBalances).values(balance).returning();
    return created;
  }

  async updateTokenBalance(userId: string, newBalance: string): Promise<TokenBalance> {
    const [updated] = await db.update(tokenBalances)
      .set({ balance: newBalance, lastUpdated: new Date() })
      .where(eq(tokenBalances.userId, userId))
      .returning();
    return updated;
  }

  async getTokenTransactions(userId: string, limit: number = 50): Promise<TokenTransaction[]> {
    return db.select().from(tokenTransactions)
      .where(eq(tokenTransactions.userId, userId))
      .orderBy(desc(tokenTransactions.createdAt))
      .limit(limit);
  }

  async createTokenTransaction(transaction: InsertTokenTransaction): Promise<TokenTransaction> {
    const [created] = await db.insert(tokenTransactions).values(transaction).returning();
    return created;
  }

  async getRewardConfigs(): Promise<RewardConfig[]> {
    return db.select().from(rewardConfig).where(eq(rewardConfig.isActive, true));
  }

  async getRewardConfig(activityType: string): Promise<RewardConfig | undefined> {
    const [config] = await db.select().from(rewardConfig)
      .where(and(
        eq(rewardConfig.activityType, activityType),
        eq(rewardConfig.isActive, true)
      ));
    return config;
  }

  async createRewardConfig(config: InsertRewardConfig): Promise<RewardConfig> {
    const [created] = await db.insert(rewardConfig).values(config).returning();
    return created;
  }

  async updateRewardConfig(id: string, data: Partial<InsertRewardConfig>): Promise<RewardConfig> {
    const [updated] = await db.update(rewardConfig)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(rewardConfig.id, id))
      .returning();
    return updated;
  }

  async getTotalTokensEarned(userId: string): Promise<string> {
    const result = await db.select({
      total: sql<string>`COALESCE(SUM(CAST(${tokenTransactions.amount} AS NUMERIC)), 0)`
    })
    .from(tokenTransactions)
    .where(and(
      eq(tokenTransactions.userId, userId),
      eq(tokenTransactions.transactionType, 'earn')
    ));
    return result[0]?.total || '0';
  }

  async getTotalTokensSpent(userId: string): Promise<string> {
    const result = await db.select({
      total: sql<string>`COALESCE(SUM(CAST(${tokenTransactions.amount} AS NUMERIC)), 0)`
    })
    .from(tokenTransactions)
    .where(and(
      eq(tokenTransactions.userId, userId),
      eq(tokenTransactions.transactionType, 'spend')
    ));
    return result[0]?.total || '0';
  }

  // External Wallets
  async getExternalWallet(userId: string): Promise<ExternalWallet | undefined> {
    const [wallet] = await db.select().from(externalWallets).where(eq(externalWallets.userId, userId));
    return wallet;
  }

  async getExternalWalletByAddress(walletAddress: string): Promise<ExternalWallet | undefined> {
    const [wallet] = await db.select().from(externalWallets).where(eq(externalWallets.walletAddress, walletAddress));
    return wallet;
  }

  async createExternalWallet(wallet: InsertExternalWallet): Promise<ExternalWallet> {
    const [created] = await db.insert(externalWallets).values(wallet).returning();
    return created;
  }

  async updateExternalWallet(userId: string, data: Partial<InsertExternalWallet>): Promise<ExternalWallet> {
    const [updated] = await db.update(externalWallets)
      .set({ ...data, lastConnected: new Date() })
      .where(eq(externalWallets.userId, userId))
      .returning();
    return updated;
  }

  async deleteExternalWallet(userId: string): Promise<void> {
    await db.delete(externalWallets).where(eq(externalWallets.userId, userId));
  }

  // Processed Deposits
  async getProcessedDeposit(transactionSignature: string): Promise<ProcessedDeposit | undefined> {
    const [deposit] = await db.select().from(processedDeposits).where(eq(processedDeposits.transactionSignature, transactionSignature));
    return deposit;
  }

  async createProcessedDeposit(deposit: InsertProcessedDeposit): Promise<ProcessedDeposit> {
    const [created] = await db.insert(processedDeposits).values(deposit).returning();
    return created;
  }

  async getProcessedDeposits(userId: string, limit: number = 50): Promise<ProcessedDeposit[]> {
    return db.select().from(processedDeposits)
      .where(eq(processedDeposits.userId, userId))
      .orderBy(desc(processedDeposits.processedAt))
      .limit(limit);
  }

  // Coach-Client System

  // Coaches
  async createCoach(coach: InsertCoach): Promise<Coach> {
    const [created] = await db.insert(coaches).values(coach).returning();
    return created;
  }

  async getCoachByUserId(userId: string): Promise<Coach | undefined> {
    const [coach] = await db.select().from(coaches).where(eq(coaches.userId, userId));
    return coach;
  }

  async getCoach(coachId: string): Promise<Coach | undefined> {
    const [coach] = await db.select().from(coaches).where(eq(coaches.id, coachId));
    return coach;
  }

  async getAllCoaches(): Promise<any[]> {
    const allCoaches = await db
      .select({
        coach: coaches,
        user: {
          id: users.id,
          username: users.username,
          email: users.email
        }
      })
      .from(coaches)
      .innerJoin(users, eq(coaches.userId, users.id))
      .where(eq(coaches.isActive, true));
    
    return allCoaches.map(row => ({
      ...row.coach,
      user: row.user
    }));
  }

  async updateCoach(coachId: string, data: Partial<InsertCoach>): Promise<Coach> {
    const [updated] = await db.update(coaches).set(data).where(eq(coaches.id, coachId)).returning();
    return updated;
  }

  async isCoach(userId: string): Promise<boolean> {
    const coach = await this.getCoachByUserId(userId);
    return !!coach;
  }

  // Coach-Client Relationships
  async addClient(relationship: InsertCoachClientRelationship): Promise<CoachClientRelationship> {
    const [created] = await db.insert(coachClientRelationships).values(relationship).returning();
    return created;
  }

  async getCoachClients(coachId: string): Promise<any[]> {
    const relationships = await db
      .select({
        relationship: coachClientRelationships,
        user: users,
        healthMetrics: healthMetrics,
        clientProfile: clientProfiles
      })
      .from(coachClientRelationships)
      .leftJoin(users, eq(users.id, coachClientRelationships.clientId))
      .leftJoin(healthMetrics, eq(healthMetrics.userId, coachClientRelationships.clientId))
      .leftJoin(clientProfiles, eq(clientProfiles.userId, coachClientRelationships.clientId))
      .where(and(
        eq(coachClientRelationships.coachId, coachId),
        eq(coachClientRelationships.status, 'active')
      ))
      .orderBy(desc(coachClientRelationships.createdAt));

    // Get current workout plan for each client
    const clientsWithPlans = await Promise.all(
      relationships.map(async (rel) => {
        const currentPlan = await db
          .select()
          .from(workoutPlans)
          .where(eq(workoutPlans.userId, rel.user!.id))
          .orderBy(desc(workoutPlans.createdAt))
          .limit(1);

        // Get latest body metrics
        const latestMetrics = await db
          .select()
          .from(bodyMetricsHistory)
          .where(eq(bodyMetricsHistory.userId, rel.user!.id))
          .orderBy(desc(bodyMetricsHistory.recordedDate))
          .limit(1);

        return {
          ...rel,
          currentWorkoutPlan: currentPlan[0] || null,
          latestBodyMetrics: latestMetrics[0] || null
        };
      })
    );

    return clientsWithPlans;
  }

  async getClientCoach(clientId: string): Promise<any | undefined> {
    const [relationship] = await db
      .select({
        relationship: coachClientRelationships,
        coach: coaches,
        user: users
      })
      .from(coachClientRelationships)
      .leftJoin(coaches, eq(coaches.id, coachClientRelationships.coachId))
      .leftJoin(users, eq(users.id, coaches.userId))
      .where(and(
        eq(coachClientRelationships.clientId, clientId),
        eq(coachClientRelationships.status, 'active')
      ));

    return relationship;
  }

  async updateClientRelationship(relationshipId: string, data: Partial<InsertCoachClientRelationship>): Promise<CoachClientRelationship> {
    const [updated] = await db.update(coachClientRelationships).set(data).where(eq(coachClientRelationships.id, relationshipId)).returning();
    return updated;
  }

  async removeClient(relationshipId: string): Promise<void> {
    await db.update(coachClientRelationships)
      .set({ status: 'inactive' })
      .where(eq(coachClientRelationships.id, relationshipId));
  }

  // Client Profiles
  async createClientProfile(profile: InsertClientProfile): Promise<ClientProfile> {
    const [created] = await db.insert(clientProfiles).values(profile).returning();
    return created;
  }

  async getClientProfile(userId: string): Promise<ClientProfile | undefined> {
    const [profile] = await db.select().from(clientProfiles).where(eq(clientProfiles.userId, userId));
    return profile;
  }

  async updateClientProfile(userId: string, data: Partial<InsertClientProfile>): Promise<ClientProfile> {
    const [updated] = await db.update(clientProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clientProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Body Metrics History
  async addBodyMetrics(metrics: InsertBodyMetricsHistory): Promise<BodyMetricsHistory> {
    const [created] = await db.insert(bodyMetricsHistory).values(metrics).returning();
    return created;
  }

  async getClientBodyMetricsHistory(userId: string, limit: number = 50): Promise<BodyMetricsHistory[]> {
    return db.select().from(bodyMetricsHistory)
      .where(eq(bodyMetricsHistory.userId, userId))
      .orderBy(desc(bodyMetricsHistory.recordedDate))
      .limit(limit);
  }

  async getBodyMetricsByWorkoutPlan(workoutPlanId: string): Promise<BodyMetricsHistory[]> {
    return db.select().from(bodyMetricsHistory)
      .where(eq(bodyMetricsHistory.workoutPlanId, workoutPlanId))
      .orderBy(desc(bodyMetricsHistory.recordedDate));
  }

  async getBodyMetricsComparison(userId: string, startDate: string, endDate: string): Promise<{start: BodyMetricsHistory | null, end: BodyMetricsHistory | null}> {
    const [startMetrics] = await db.select().from(bodyMetricsHistory)
      .where(and(
        eq(bodyMetricsHistory.userId, userId),
        gte(bodyMetricsHistory.recordedDate, startDate)
      ))
      .orderBy(bodyMetricsHistory.recordedDate)
      .limit(1);

    const [endMetrics] = await db.select().from(bodyMetricsHistory)
      .where(and(
        eq(bodyMetricsHistory.userId, userId),
        lte(bodyMetricsHistory.recordedDate, endDate)
      ))
      .orderBy(desc(bodyMetricsHistory.recordedDate))
      .limit(1);

    return {
      start: startMetrics || null,
      end: endMetrics || null
    };
  }

  // Client Experience Logs
  async createExperienceLog(log: InsertClientExperienceLog): Promise<ClientExperienceLog> {
    const [created] = await db.insert(clientExperienceLogs).values(log).returning();
    return created;
  }

  async getClientExperienceLogs(userId: string, limit: number = 50): Promise<ClientExperienceLog[]> {
    return db.select().from(clientExperienceLogs)
      .where(eq(clientExperienceLogs.userId, userId))
      .orderBy(desc(clientExperienceLogs.logDate))
      .limit(limit);
  }

  async getExperienceLog(logId: string): Promise<ClientExperienceLog | undefined> {
    const [log] = await db.select().from(clientExperienceLogs).where(eq(clientExperienceLogs.id, logId));
    return log;
  }

  async updateExperienceLog(logId: string, data: Partial<InsertClientExperienceLog>): Promise<ClientExperienceLog> {
    const [updated] = await db.update(clientExperienceLogs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clientExperienceLogs.id, logId))
      .returning();
    return updated;
  }

  async addCoachFeedback(logId: string, coachId: string, feedback: string): Promise<ClientExperienceLog> {
    const [updated] = await db.update(clientExperienceLogs)
      .set({
        coachFeedback: feedback,
        coachReviewedBy: coachId,
        coachReviewedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(clientExperienceLogs.id, logId))
      .returning();
    return updated;
  }

  async getUnreviewedExperienceLogs(coachId: string, limit: number = 20): Promise<any[]> {
    // Get all clients for this coach
    const clientRelationships = await db
      .select({ clientId: coachClientRelationships.clientId })
      .from(coachClientRelationships)
      .where(and(
        eq(coachClientRelationships.coachId, coachId),
        eq(coachClientRelationships.status, 'active')
      ));

    const clientIds = clientRelationships.map(r => r.clientId);
    if (clientIds.length === 0) return [];

    // Get unreviewed logs from those clients
    const logs = await db
      .select({
        log: clientExperienceLogs,
        user: users
      })
      .from(clientExperienceLogs)
      .leftJoin(users, eq(users.id, clientExperienceLogs.userId))
      .where(and(
        sql`${clientExperienceLogs.userId} = ANY(${clientIds})`,
        sql`${clientExperienceLogs.coachReviewedAt} IS NULL`
      ))
      .orderBy(desc(clientExperienceLogs.logDate))
      .limit(limit);

    return logs;
  }

  // Client Check-Ins
  async createCheckIn(checkIn: InsertClientCheckIn): Promise<ClientCheckIn> {
    const [created] = await db.insert(clientCheckIns).values(checkIn).returning();
    return created;
  }

  async getClientCheckIns(clientId: string, limit: number = 50): Promise<ClientCheckIn[]> {
    return db.select().from(clientCheckIns)
      .where(eq(clientCheckIns.clientId, clientId))
      .orderBy(desc(clientCheckIns.dueDate))
      .limit(limit);
  }

  async getCoachPendingCheckIns(coachId: string): Promise<ClientCheckIn[]> {
    return db.select().from(clientCheckIns)
      .where(and(
        eq(clientCheckIns.coachId, coachId),
        eq(clientCheckIns.status, 'submitted')
      ))
      .orderBy(desc(clientCheckIns.submittedAt));
  }

  async getCheckIn(id: string): Promise<ClientCheckIn | undefined> {
    const [checkIn] = await db.select().from(clientCheckIns).where(eq(clientCheckIns.id, id));
    return checkIn;
  }

  async updateCheckIn(id: string, data: Partial<InsertClientCheckIn>): Promise<ClientCheckIn> {
    const [updated] = await db.update(clientCheckIns)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clientCheckIns.id, id))
      .returning();
    return updated;
  }

  async submitCheckIn(id: string, clientId: string, data: Partial<InsertClientCheckIn>): Promise<ClientCheckIn> {
    const [updated] = await db.update(clientCheckIns)
      .set({
        ...data,
        status: 'submitted',
        submittedAt: new Date(),
        updatedAt: new Date()
      })
      .where(and(
        eq(clientCheckIns.id, id),
        eq(clientCheckIns.clientId, clientId)
      ))
      .returning();
    return updated;
  }

  async reviewCheckIn(id: string, coachId: string, feedback: string, privateNotes?: string): Promise<ClientCheckIn> {
    const [updated] = await db.update(clientCheckIns)
      .set({
        coachFeedback: feedback,
        coachNotesPrivate: privateNotes,
        status: 'reviewed',
        reviewedAt: new Date(),
        updatedAt: new Date()
      })
      .where(and(
        eq(clientCheckIns.id, id),
        eq(clientCheckIns.coachId, coachId)
      ))
      .returning();
    return updated;
  }

  // User Blocking & Safety
  async blockUser(blockerId: string, blockedId: string, reason?: string): Promise<BlockedUser> {
    const [blocked] = await db.insert(blockedUsers)
      .values({ blockerId, blockedId, reason })
      .returning();
    return blocked;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    await db.delete(blockedUsers)
      .where(and(
        eq(blockedUsers.blockerId, blockerId),
        eq(blockedUsers.blockedId, blockedId)
      ));
  }

  async getBlockedUsers(userId: string): Promise<any[]> {
    const blocked = await db
      .select({
        id: blockedUsers.id,
        blockerId: blockedUsers.blockerId,
        blockedId: blockedUsers.blockedId,
        reason: blockedUsers.reason,
        createdAt: blockedUsers.createdAt,
        blockedUsername: users.username
      })
      .from(blockedUsers)
      .leftJoin(users, eq(users.id, blockedUsers.blockedId))
      .where(eq(blockedUsers.blockerId, userId))
      .orderBy(desc(blockedUsers.createdAt));
    return blocked;
  }

  async isUserBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const [result] = await db.select()
      .from(blockedUsers)
      .where(and(
        eq(blockedUsers.blockerId, blockerId),
        eq(blockedUsers.blockedId, blockedId)
      ))
      .limit(1);
    return !!result;
  }

  // Content Reporting
  async reportContent(report: InsertContentReport): Promise<ContentReport> {
    const [created] = await db.insert(contentReports)
      .values(report)
      .returning();
    return created;
  }

  async getReports(status?: string, limit: number = 50): Promise<ContentReport[]> {
    let query = db.select().from(contentReports);
    
    if (status) {
      query = query.where(eq(contentReports.status, status)) as any;
    }
    
    return query
      .orderBy(desc(contentReports.createdAt))
      .limit(limit);
  }

  async updateReportStatus(reportId: string, status: string, reviewedBy: string, reviewNotes?: string): Promise<ContentReport> {
    const [updated] = await db.update(contentReports)
      .set({ 
        status, 
        reviewedBy, 
        reviewNotes,
        reviewedAt: new Date()
      })
      .where(eq(contentReports.id, reportId))
      .returning();
    return updated;
  }

  // Bug Reports
  async createBugReport(report: InsertBugReport): Promise<BugReport> {
    const [bugReport] = await db.insert(bugReports).values(report).returning();
    return bugReport;
  }

  async getBugReports(userId?: string, status?: string, limit: number = 50): Promise<BugReport[]> {
    let query = db.select().from(bugReports);
    
    const conditions = [];
    if (userId) {
      conditions.push(eq(bugReports.userId, userId));
    }
    if (status) {
      conditions.push(eq(bugReports.status, status));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    const results = await query.orderBy(desc(bugReports.createdAt)).limit(limit);
    return results;
  }

  async getBugReport(id: string): Promise<BugReport | undefined> {
    const [report] = await db.select().from(bugReports).where(eq(bugReports.id, id));
    return report;
  }

  async updateBugReportStatus(id: string, status: string, adminNotes?: string): Promise<BugReport> {
    const [updated] = await db.update(bugReports)
      .set({ 
        status,
        adminNotes,
        updatedAt: new Date()
      })
      .where(eq(bugReports.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
