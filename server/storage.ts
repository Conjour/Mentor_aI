import { db } from "./db";
import { 
  users, webAuthnCredentials, healthMetrics, nutritionPlans, foodLogs, supplementLogs, 
  challenges, tasks, reflections, userStats, achievements, waterLogs, stepsLogs,
  priceAlerts, favoriteAssets, nutritionistConversations, nutritionistMessages, workoutPlans,
  notes, habits, habitLogs, reminders, moodEnergyLogs, menstrualCycles, exerciseLibrary,
  userPreferences, calendarEvents, pantryItems, fridgeItems, groceryListItems, drugLibrary,
  type User, type InsertUser, type WebAuthnCredential, type InsertWebAuthnCredential,
  type HealthMetrics, type InsertHealthMetrics,
  type NutritionPlan, type InsertNutritionPlan, type FoodLog, type InsertFoodLog,
  type SupplementLog, type InsertSupplementLog, type Challenge, type InsertChallenge,
  type Task, type InsertTask, type Reflection, type InsertReflection,
  type UserStats, type Achievement, type WaterLog, type InsertWaterLog,
  type StepsLog, type InsertStepsLog,
  type PriceAlert, type InsertPriceAlert, type FavoriteAsset, type InsertFavoriteAsset,
  type NutritionistConversation, type InsertNutritionistConversation,
  type NutritionistMessage, type InsertNutritionistMessage,
  type WorkoutPlan, type InsertWorkoutPlan,
  type ExerciseLibrary, type InsertExerciseLibrary,
  type Note, type InsertNote,
  type Habit, type InsertHabit, type HabitLog, type InsertHabitLog,
  type Reminder, type InsertReminder,
  type MoodEnergyLog, type InsertMoodEnergyLog,
  type MenstrualCycle, type InsertMenstrualCycle,
  type UserPreferences, type InsertUserPreferences,
  type CalendarEvent, type InsertCalendarEvent,
  type PantryItem, type InsertPantryItem,
  type FridgeItem, type InsertFridgeItem,
  type GroceryListItem, type InsertGroceryListItem,
  type DrugLibrary
} from "@shared/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(user: User, password: string): Promise<boolean>;
  deleteUser(id: string): Promise<void>;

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
  updateWaterLog(userId: string, date: string, cups: number): Promise<WaterLog>;
  
  // Steps Logs
  getStepsLog(userId: string, date: string): Promise<StepsLog | undefined>;
  updateStepsLog(userId: string, date: string, steps: number): Promise<StepsLog>;
  
  // Price Alerts
  getPriceAlerts(userId: string): Promise<PriceAlert[]>;
  createPriceAlert(alert: InsertPriceAlert): Promise<PriceAlert>;
  deletePriceAlert(id: string, userId: string): Promise<void>;
  updatePriceAlertStatus(id: string, userId: string, isActive: boolean): Promise<PriceAlert>;
  
  // Favorite Assets
  getFavoriteAssets(userId: string): Promise<FavoriteAsset[]>;
  addFavoriteAsset(favorite: InsertFavoriteAsset): Promise<FavoriteAsset>;
  removeFavoriteAsset(id: string, userId: string): Promise<void>;
  
  // Nutritionist Chat
  getConversations(userId: string): Promise<NutritionistConversation[]>;
  getConversation(id: string, userId: string): Promise<NutritionistConversation | undefined>;
  createConversation(conversation: InsertNutritionistConversation): Promise<NutritionistConversation>;
  updateConversation(id: string, userId: string, data: Partial<InsertNutritionistConversation>): Promise<NutritionistConversation>;
  deleteConversation(id: string, userId: string): Promise<void>;
  getMessages(conversationId: string, limit?: number): Promise<NutritionistMessage[]>;
  createMessage(message: InsertNutritionistMessage): Promise<NutritionistMessage>;
  
  // Workout Plans
  getWorkoutPlans(userId: string, limit?: number): Promise<WorkoutPlan[]>;
  createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan>;
  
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
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db.insert(users).values({
      username: insertUser.username,
      password: hashedPassword,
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

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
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

  async updateWaterLog(userId: string, date: string, cups: number): Promise<WaterLog> {
    const existing = await this.getWaterLog(userId, date);
    
    if (existing) {
      const [updated] = await db
        .update(waterLogs)
        .set({ cups })
        .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date)))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(waterLogs).values({ userId, date, cups }).returning();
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

  async getPriceAlerts(userId: string): Promise<PriceAlert[]> {
    return db.select().from(priceAlerts)
      .where(eq(priceAlerts.userId, userId))
      .orderBy(desc(priceAlerts.createdAt));
  }

  async createPriceAlert(alert: InsertPriceAlert): Promise<PriceAlert> {
    const [created] = await db.insert(priceAlerts).values(alert).returning();
    return created;
  }

  async deletePriceAlert(id: string, userId: string): Promise<void> {
    await db.delete(priceAlerts).where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, userId)));
  }

  async updatePriceAlertStatus(id: string, userId: string, isActive: boolean): Promise<PriceAlert> {
    const [updated] = await db
      .update(priceAlerts)
      .set({ isActive })
      .where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, userId)))
      .returning();
    return updated;
  }

  async getFavoriteAssets(userId: string): Promise<FavoriteAsset[]> {
    return db.select().from(favoriteAssets)
      .where(eq(favoriteAssets.userId, userId))
      .orderBy(desc(favoriteAssets.addedAt));
  }

  async addFavoriteAsset(favorite: InsertFavoriteAsset): Promise<FavoriteAsset> {
    const [created] = await db.insert(favoriteAssets).values(favorite).returning();
    return created;
  }

  async removeFavoriteAsset(id: string, userId: string): Promise<void> {
    await db.delete(favoriteAssets).where(and(eq(favoriteAssets.id, id), eq(favoriteAssets.userId, userId)));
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

  async getWorkoutPlans(userId: string, limit = 5): Promise<WorkoutPlan[]> {
    return db.select().from(workoutPlans)
      .where(eq(workoutPlans.userId, userId))
      .orderBy(desc(workoutPlans.createdAt))
      .limit(limit);
  }

  async createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan> {
    const [created] = await db.insert(workoutPlans).values(plan).returning();
    return created;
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
}

export const storage = new DatabaseStorage();
