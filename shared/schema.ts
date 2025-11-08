import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, date, real, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").unique(),
  password: text("password"),
  email: text("email"),
  emailVerified: boolean("email_verified").default(false),
  verificationToken: text("verification_token"),
  verificationTokenExpires: timestamp("verification_token_expires"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  authProvider: text("auth_provider").default('local'),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionTier: text("subscription_tier").default('free'),
  subscriptionStatus: text("subscription_status"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  
  // Theme & Colors
  primaryColor: text("primary_color").default('#14b8a6'), // teal
  accentColor: text("accent_color").default('#a855f7'), // purple
  backgroundColor: text("background_color").default('default'),
  
  // Typography
  fontSize: text("font_size").default('medium'), // small, medium, large, xl
  fontFamily: text("font_family").default('inter'), // inter, manrope, jetbrains
  
  // Layout
  layoutDensity: text("layout_density").default('comfortable'), // compact, comfortable, spacious
  sidebarBehavior: text("sidebar_behavior").default('default'), // default, collapsed, auto-hide
  dashboardLayout: text("dashboard_layout").default('default'), // default, compact, minimal
  
  // Accessibility
  highContrast: boolean("high_contrast").default(false),
  reducedMotion: boolean("reduced_motion").default(false),
  largeClickTargets: boolean("large_click_targets").default(false),
  
  // Display
  showAnimations: boolean("show_animations").default(true),
  compactMode: boolean("compact_mode").default(false),
  
  // Privacy
  privacyMode: boolean("privacy_mode").default(false),
  
  // Language
  language: text("language").default('en'), // en (English), es (Spanish)
  
  // Unit Preferences
  weightUnit: text("weight_unit").default('lbs'), // lbs, kg
  heightUnit: text("height_unit").default('inches'), // inches, cm, feet
  distanceUnit: text("distance_unit").default('miles'), // miles, km
  temperatureUnit: text("temperature_unit").default('fahrenheit'), // fahrenheit, celsius
  
  // Tutorial
  hasCompletedTutorial: boolean("has_completed_tutorial").default(false),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  eventType: text("event_type").notNull(), // workout, meal, appointment, wellness, personal
  date: date("date").notNull(),
  startTime: text("start_time"), // HH:MM format
  endTime: text("end_time"), // HH:MM format
  location: text("location"),
  color: text("color"), // hex color for visual differentiation
  completed: boolean("completed").default(false),
  notes: text("notes"),
  workoutPlanId: varchar("workout_plan_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  workoutDayIndex: integer("workout_day_index"), // Which day from weeklyPlan to display (0-indexed)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const webAuthnCredentials = pgTable("webauthn_credentials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  credentialId: text("credential_id").notNull().unique(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").default(0),
  deviceName: text("device_name"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const healthMetrics = pgTable("health_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  age: integer("age"),
  weight: integer("weight"),
  height: integer("height"),
  goalWeight: integer("goal_weight"),
  dailyCalorieGoal: integer("daily_calorie_goal"),
  proteinTarget: integer("protein_target"),
  goal: text("goal"),
  dietaryRestrictions: text("dietary_restrictions").array(),
  allergens: text("allergens").array(),
  dietaryPreferences: text("dietary_preferences").array(),
  healthConditions: text("health_conditions").array(),
  budget: integer("budget"),
  location: text("location"),
  educationLevel: text("education_level"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const nutritionPlans = pgTable("nutrition_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  meals: jsonb("meals").notNull(),
  totalCalories: integer("total_calories"),
  totalCost: integer("total_cost"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiMealPlans = pgTable("ai_meal_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planName: text("plan_name"),
  goals: text("goals").notNull(),
  dietaryPreference: text("dietary_preference"),
  allergies: text("allergies").array(),
  mealsPerDay: integer("meals_per_day").notNull(),
  daysToGenerate: integer("days_to_generate").notNull(),
  calorieTarget: integer("calorie_target"),
  macroSplit: jsonb("macro_split"), // { protein: number, carbs: number, fats: number }
  mealPlanData: jsonb("meal_plan_data").notNull(), // The full generated meal plan
  metadata: jsonb("metadata"), // AI generation metadata
  tags: text("tags").array(),
  template: text("template"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const foodLogs = pgTable("food_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  brandName: text("brand_name"),
  servingSize: text("serving_size"),
  servingDescription: text("serving_description"),
  calories: integer("calories").notNull(),
  protein: real("protein"),
  carbs: real("carbs"),
  fat: real("fat"),
  saturatedFat: real("saturated_fat"),
  polyunsaturatedFat: real("polyunsaturated_fat"),
  monounsaturatedFat: real("monounsaturated_fat"),
  transFat: real("trans_fat"),
  cholesterol: real("cholesterol"),
  sodium: real("sodium"),
  potassium: real("potassium"),
  fiber: real("fiber"),
  sugar: real("sugar"),
  vitaminA: real("vitamin_a"),
  vitaminC: real("vitamin_c"),
  calcium: real("calcium"),
  iron: real("iron"),
  imageUrl: text("image_url"),
  fatSecretId: text("fatsecret_id"),
  mealType: text("meal_type"), // breakfast, lunch, dinner, snack
  numberOfServings: real("number_of_servings").default(1),
  tags: text("tags").array(),
  loggedAt: timestamp("logged_at").defaultNow(),
  date: date("date").notNull(),
});

export const supplementLogs = pgTable("supplement_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  amount: integer("amount").notNull(),
  unit: text("unit").notNull(),
  dailyGoal: integer("daily_goal").notNull(),
  timings: text("timings").array(),
  date: date("date").notNull(),
  loggedAt: timestamp("logged_at").defaultNow(),
});

export const supplementInteractions = pgTable("supplement_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  supplementName: text("supplement_name").notNull(),
  interactsWith: text("interacts_with").notNull(),
  interactionType: text("interaction_type").notNull(),
  severity: text("severity").notNull(),
  description: text("description").notNull(),
  evidence: text("evidence"),
});

export const menstrualCycles = pgTable("menstrual_cycles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  cycleLength: integer("cycle_length"),
  periodLength: integer("period_length"),
  symptoms: text("symptoms").array(),
  mood: text("mood"),
  notes: text("notes"),
});

export const personalExperiments = pgTable("personal_experiments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  hypothesis: text("hypothesis").notNull(),
  protocol: text("protocol").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  status: text("status").notNull().default('active'),
  outcomeMetrics: text("outcome_metrics").array(),
  results: text("results"),
  significance: text("significance"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const experimentLogs = pgTable("experiment_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  experimentId: varchar("experiment_id").notNull().references(() => personalExperiments.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  metrics: jsonb("metrics").notNull(),
  notes: text("notes"),
  loggedAt: timestamp("logged_at").defaultNow(),
});

export const habitContracts = pgTable("habit_contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  habitId: varchar("habit_id").references(() => habits.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  deposit: integer("deposit"),
  goal: text("goal").notNull(),
  duration: integer("duration").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: text("status").notNull().default('active'),
  progress: integer("progress").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crews = pgTable("crews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  isPrivate: boolean("is_private").default(false),
  createdBy: varchar("created_by").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewMembers = pgTable("crew_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default('member'),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const crewChallenges = pgTable("crew_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  goal: text("goal").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: text("status").notNull().default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewActivities = pgTable("crew_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  activityType: text("activity_type").notNull(),
  activityData: jsonb("activity_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accountabilityPairs = pgTable("accountability_pairs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: varchar("user1_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  user2Id: varchar("user2_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userFollows = pgTable("user_follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: varchar("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityPosts = pgTable("activity_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postType: text("post_type").notNull(), // 'workout', 'achievement', 'progress', 'general'
  title: text("title").notNull(),
  content: text("content"),
  metadata: jsonb("metadata"), // { workoutId, achievementId, beforeAfter, stats }
  isPublic: boolean("is_public").default(true),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postReactions = pgTable("post_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => activityPosts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reactionType: text("reaction_type").notNull().default('like'), // 'like', 'celebrate', 'strong', 'inspired'
  createdAt: timestamp("created_at").defaultNow(),
});

export const postComments: any = pgTable("post_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => activityPosts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  parentCommentId: varchar("parent_comment_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewMessages = pgTable("crew_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  messageType: text("message_type").default('text'), // 'text', 'image', 'system'
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewInvitations = pgTable("crew_invitations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  inviterId: varchar("inviter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  invitedUserId: varchar("invited_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default('pending'), // 'pending', 'accepted', 'declined'
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewEvents = pgTable("crew_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  crewId: varchar("crew_id").notNull().references(() => crews.id, { onDelete: "cascade" }),
  createdBy: varchar("created_by").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  eventDate: timestamp("event_date").notNull(),
  location: text("location"),
  eventType: text("event_type"), // 'workout', 'meetup', 'challenge', 'social'
  maxParticipants: integer("max_participants"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const crewEventAttendees = pgTable("crew_event_attendees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => crewEvents.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default('going'), // 'going', 'maybe', 'not_going'
  createdAt: timestamp("created_at").defaultNow(),
});

export const recipeReviews = pgTable("recipe_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recipeId: varchar("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recipeFavorites = pgTable("recipe_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recipeId: varchar("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recipeCollections = pgTable("recipe_collections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recipeCollectionItems = pgTable("recipe_collection_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collectionId: varchar("collection_id").notNull().references(() => recipeCollections.id, { onDelete: "cascade" }),
  recipeId: varchar("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  addedAt: timestamp("added_at").defaultNow(),
});

// User Safety & Moderation
export const blockedUsers = pgTable("blocked_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blockerId: varchar("blocker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  blockedId: varchar("blocked_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason"), // optional reason for blocking
  createdAt: timestamp("created_at").defaultNow(),
});

export const contentReports = pgTable("content_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: varchar("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  contentType: text("content_type").notNull(), // 'post', 'comment', 'recipe', 'crew_message', 'profile'
  contentId: varchar("content_id").notNull(), // ID of the reported content
  reportedUserId: varchar("reported_user_id").references(() => users.id, { onDelete: "set null" }), // user who created the content
  reason: text("reason").notNull(), // 'spam', 'harassment', 'inappropriate', 'violence', 'other'
  description: text("description"), // additional details from reporter
  status: text("status").notNull().default('pending'), // 'pending', 'reviewed', 'action_taken', 'dismissed'
  reviewedBy: varchar("reviewed_by").references(() => users.id, { onDelete: "set null" }), // admin/moderator who reviewed
  reviewNotes: text("review_notes"), // notes from moderator
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const coachProfiles = pgTable("coach_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  specialties: text("specialties").array(),
  bio: text("bio").notNull(),
  certifications: text("certifications").array(),
  hourlyRate: integer("hourly_rate"),
  availability: text("availability"),
  rating: integer("rating").default(0),
  totalClients: integer("total_clients").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  date: date("date").notNull(),
  challengeType: text("challenge_type").default('custom'),
  targetType: text("target_type"),
  targetValue: integer("target_value"),
  currentProgress: integer("current_progress").default(0),
  rewardAmount: integer("reward_amount").default(50),
  tags: text("tags").array(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  priority: text("priority"),
  timeBlock: text("time_block"),
  completed: boolean("completed").default(false),
  nonNegotiable: boolean("non_negotiable").default(false),
  date: date("date").notNull(),
  workoutPlanId: varchar("workout_plan_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reflections = pgTable("reflections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  weekOf: date("week_of").notNull(),
  wentWell: text("went_well"),
  challenges: text("challenges"),
  learnings: text("learnings"),
  goals: text("goals"),
  tags: text("tags").array(),
  template: text("template"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userStats = pgTable("user_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  totalChallenges: integer("total_challenges").default(0),
  totalMeals: integer("total_meals").default(0),
  totalReflections: integer("total_reflections").default(0),
  totalWhoopWorkouts: integer("total_whoop_workouts").default(0),
  totalWhoopWorkoutMinutes: integer("total_whoop_workout_minutes").default(0),
  totalWhoopCalories: integer("total_whoop_calories").default(0),
  currency: integer("currency").default(0),
  level: integer("level").default(1),
  lastActiveDate: date("last_active_date"),
  streakFreezeTokens: integer("streak_freeze_tokens").default(2),
  tokensUsedThisMonth: integer("tokens_used_this_month").default(0),
  lastTokenResetDate: date("last_token_reset_date"),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  unlocked: boolean("unlocked").default(false),
  unlockedAt: timestamp("unlocked_at"),
});

export const waterLogs = pgTable("water_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  milliliters: integer("milliliters").notNull(),
  date: date("date").notNull(),
  loggedAt: timestamp("logged_at").defaultNow(),
}, (table) => ({
  uniqueUserDate: sql`UNIQUE (user_id, date)`,
}));

export const stepsLogs = pgTable("steps_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  steps: integer("steps").notNull(),
  date: date("date").notNull(),
  loggedAt: timestamp("logged_at").defaultNow(),
}, (table) => ({
  uniqueUserDate: sql`UNIQUE (user_id, date)`,
}));

// DISABLED: Crypto Markets feature removed
// export const priceAlerts = pgTable("price_alerts", {
//   id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
//   userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
//   assetId: text("asset_id").notNull(),
//   assetSymbol: text("asset_symbol").notNull(),
//   assetName: text("asset_name").notNull(),
//   targetPrice: integer("target_price").notNull(),
//   condition: text("condition").notNull(),
//   isActive: boolean("is_active").default(true),
//   triggered: boolean("triggered").default(false),
//   triggeredAt: timestamp("triggered_at"),
//   createdAt: timestamp("created_at").defaultNow(),
// });

// export const favoriteAssets = pgTable("favorite_assets", {
//   id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
//   userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
//   assetId: text("asset_id").notNull(),
//   assetSymbol: text("asset_symbol").notNull(),
//   assetName: text("asset_name").notNull(),
//   addedAt: timestamp("added_at").defaultNow(),
// }, (table) => ({
//   uniqueUserAsset: sql`UNIQUE (user_id, asset_id)`,
// }));

export const nutritionistConversations = pgTable("nutritionist_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
});

export const nutritionistMessages = pgTable("nutritionist_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => nutritionistConversations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const workoutPlans = pgTable("workout_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  exercises: jsonb("exercises").notNull(),
  totalDuration: integer("total_duration"),
  difficulty: text("difficulty"),
  focus: text("focus"),
  tags: text("tags").array(),
  template: text("template"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const exerciseLibrary = pgTable("exercise_library", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  muscleGroups: text("muscle_groups").array().notNull(),
  muscleSubcategories: text("muscle_subcategories").array(),
  movementPattern: text("movement_pattern").notNull(),
  difficulty: text("difficulty").notNull(),
  equipment: text("equipment").notNull(),
  formTips: text("form_tips").array().notNull(),
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  description: text("description").notNull(),
  primaryMuscles: text("primary_muscles").array().notNull(),
  secondaryMuscles: text("secondary_muscles").array(),
  isCompound: boolean("is_compound").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const exerciseCompletions = pgTable("exercise_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workoutPlanId: varchar("workout_plan_id").notNull().references(() => workoutPlans.id, { onDelete: "cascade" }),
  exerciseName: text("exercise_name").notNull(),
  date: date("date").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
}, (table) => ({
  uniqueCompletion: sql`UNIQUE (user_id, workout_plan_id, exercise_name, date)`,
}));

export const exercisePerformance = pgTable("exercise_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workoutPlanId: varchar("workout_plan_id").references(() => workoutPlans.id, { onDelete: "cascade" }),
  exerciseName: text("exercise_name").notNull(),
  date: date("date").notNull(),
  setNumber: integer("set_number").notNull(),
  repsCompleted: integer("reps_completed").notNull(),
  weightUsed: real("weight_used"), // Can be null for bodyweight exercises
  weightUnit: text("weight_unit").default('lbs'), // lbs or kg
  difficultyRating: integer("difficulty_rating"), // 1-10 scale for RPE (Rate of Perceived Exertion)
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const workoutSessions = pgTable("workout_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workoutPlanId: varchar("workout_plan_id").notNull().references(() => workoutPlans.id, { onDelete: "cascade" }),
  status: text("status").notNull().default('in_progress'), // in_progress, completed, abandoned
  date: date("date").notNull(),
  performanceData: jsonb("performance_data"), // Stores set-by-set data for each exercise
  notes: text("notes"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const nonNegotiables = pgTable("non_negotiables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const nonNegotiableCompletions = pgTable("non_negotiable_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nonNegotiableId: varchar("non_negotiable_id").notNull().references(() => nonNegotiables.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
}, (table) => ({
  uniqueCompletion: sql`UNIQUE (non_negotiable_id, date)`,
}));

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  audioUrl: text("audio_url"), // URL to audio recording
  audioTimestamps: jsonb("audio_timestamps"), // [{time: number, label: string}] - marked moments
  audioDuration: integer("audio_duration"), // duration in seconds
  tags: text("tags").array(), // for organization
  template: text("template"), // template type if created from template
  color: text("color"), // color coding for visual organization
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }), // null for system templates
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // workout_log, meal_plan, reflection, goal_setting, note, habit, challenge
  content: jsonb("content").notNull(), // Structured template content
  icon: text("icon"), // Lucide icon name
  color: text("color"), // Color theme for visual distinction
  isSystem: boolean("is_system").default(false), // System templates vs custom user templates
  usageCount: integer("usage_count").default(0), // Track popularity
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  frequency: text("frequency").notNull(),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  active: boolean("active").default(true),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const habitLogs = pgTable("habit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  completed: boolean("completed").default(true),
  loggedAt: timestamp("logged_at").defaultNow(),
});

export const reminders = pgTable("reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  message: text("message").notNull(),
  triggerTime: text("trigger_time"),
  triggerContext: text("trigger_context"),
  repeatInterval: integer("repeat_interval"),
  enabled: boolean("enabled").default(true),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moodEnergyLogs = pgTable("mood_energy_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mood: integer("mood").notNull(),
  energy: integer("energy").notNull(),
  note: text("note"),
  date: date("date").notNull(),
  loggedAt: timestamp("logged_at").defaultNow(),
});

export const wearableConnections = pgTable("wearable_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  providerUserId: text("provider_user_id"),
  scopes: text("scopes").array(),
  connected: boolean("connected").default(true),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wearableData = pgTable("wearable_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  connectionId: varchar("connection_id").notNull().references(() => wearableConnections.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  dataType: text("data_type").notNull(),
  value: integer("value"),
  data: jsonb("data"),
  date: date("date").notNull(),
  syncedAt: timestamp("synced_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  username: true,
}).extend({
  id: z.string(),
});

export const insertHealthMetricsSchema = createInsertSchema(healthMetrics).omit({
  id: true,
  updatedAt: true,
});

export const insertNutritionPlanSchema = createInsertSchema(nutritionPlans).omit({
  id: true,
  createdAt: true,
});

export const insertAiMealPlanSchema = createInsertSchema(aiMealPlans).omit({
  id: true,
  createdAt: true,
});

export const insertFoodLogSchema = createInsertSchema(foodLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertSupplementLogSchema = createInsertSchema(supplementLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  completedAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertReflectionSchema = createInsertSchema(reflections).omit({
  id: true,
  createdAt: true,
});

export const insertWaterLogSchema = createInsertSchema(waterLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertStepsLogSchema = createInsertSchema(stepsLogs).omit({
  id: true,
  loggedAt: true,
});

// DISABLED: Crypto Markets feature removed
// export const insertPriceAlertSchema = createInsertSchema(priceAlerts).omit({
//   id: true,
//   triggered: true,
//   triggeredAt: true,
//   createdAt: true,
// });

// export const insertFavoriteAssetSchema = createInsertSchema(favoriteAssets).omit({
//   id: true,
//   addedAt: true,
// });

export const insertNutritionistConversationSchema = createInsertSchema(nutritionistConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastMessageAt: true,
});

export const insertNutritionistMessageSchema = createInsertSchema(nutritionistMessages).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutPlanSchema = createInsertSchema(workoutPlans).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseLibrarySchema = createInsertSchema(exerciseLibrary).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseCompletionSchema = createInsertSchema(exerciseCompletions).omit({
  id: true,
  completedAt: true,
});

export const insertExercisePerformanceSchema = createInsertSchema(exercisePerformance).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessions).omit({
  id: true,
  startedAt: true,
});

export const insertNonNegotiableSchema = createInsertSchema(nonNegotiables).omit({
  id: true,
  createdAt: true,
});

export const insertNonNegotiableCompletionSchema = createInsertSchema(nonNegotiableCompletions).omit({
  id: true,
  completedAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  usageCount: true,
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  createdAt: true,
  currentStreak: true,
  longestStreak: true,
});

export const insertHabitLogSchema = createInsertSchema(habitLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  createdAt: true,
  lastTriggered: true,
});

export const insertMoodEnergyLogSchema = createInsertSchema(moodEnergyLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertWearableConnectionSchema = createInsertSchema(wearableConnections).omit({
  id: true,
  createdAt: true,
  connected: true,
  lastSyncedAt: true,
});

export const insertWearableDataSchema = createInsertSchema(wearableData).omit({
  id: true,
  syncedAt: true,
});

export const insertWebAuthnCredentialSchema = createInsertSchema(webAuthnCredentials).omit({
  id: true,
  createdAt: true,
});

export const insertSupplementInteractionSchema = createInsertSchema(supplementInteractions).omit({
  id: true,
});

export const insertMenstrualCycleSchema = createInsertSchema(menstrualCycles).omit({
  id: true,
});

export const insertPersonalExperimentSchema = createInsertSchema(personalExperiments).omit({
  id: true,
  createdAt: true,
});

export const insertExperimentLogSchema = createInsertSchema(experimentLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertHabitContractSchema = createInsertSchema(habitContracts).omit({
  id: true,
  createdAt: true,
});

export const insertCrewSchema = createInsertSchema(crews).omit({
  id: true,
  createdAt: true,
});

export const insertCrewMemberSchema = createInsertSchema(crewMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertCrewChallengeSchema = createInsertSchema(crewChallenges).omit({
  id: true,
  createdAt: true,
});

export const insertCrewActivitySchema = createInsertSchema(crewActivities).omit({
  id: true,
  createdAt: true,
});

export const insertAccountabilityPairSchema = createInsertSchema(accountabilityPairs).omit({
  id: true,
  createdAt: true,
});

export const insertUserFollowSchema = createInsertSchema(userFollows).omit({
  id: true,
  createdAt: true,
});

export const insertActivityPostSchema = createInsertSchema(activityPosts).omit({
  id: true,
  createdAt: true,
});

export const insertPostReactionSchema = createInsertSchema(postReactions).omit({
  id: true,
  createdAt: true,
});

export const insertPostCommentSchema = createInsertSchema(postComments).omit({
  id: true,
  createdAt: true,
});

export const insertCrewMessageSchema = createInsertSchema(crewMessages).omit({
  id: true,
  createdAt: true,
});

export const insertCrewInvitationSchema = createInsertSchema(crewInvitations).omit({
  id: true,
  createdAt: true,
});

export const insertCrewEventSchema = createInsertSchema(crewEvents).omit({
  id: true,
  createdAt: true,
});

export const insertCrewEventAttendeeSchema = createInsertSchema(crewEventAttendees).omit({
  id: true,
  createdAt: true,
});

export const insertRecipeReviewSchema = createInsertSchema(recipeReviews).omit({
  id: true,
  createdAt: true,
});

export const insertRecipeFavoriteSchema = createInsertSchema(recipeFavorites).omit({
  id: true,
  createdAt: true,
});

export const insertBlockedUserSchema = createInsertSchema(blockedUsers).omit({
  id: true,
  createdAt: true,
});

export const insertContentReportSchema = createInsertSchema(contentReports).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
});

export const insertRecipeCollectionSchema = createInsertSchema(recipeCollections).omit({
  id: true,
  createdAt: true,
});

export const insertRecipeCollectionItemSchema = createInsertSchema(recipeCollectionItems).omit({
  id: true,
  addedAt: true,
});

export const insertCoachProfileSchema = createInsertSchema(coachProfiles).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertWebAuthnCredential = z.infer<typeof insertWebAuthnCredentialSchema>;
export type WebAuthnCredential = typeof webAuthnCredentials.$inferSelect;

export type InsertHealthMetrics = z.infer<typeof insertHealthMetricsSchema>;
export type HealthMetrics = typeof healthMetrics.$inferSelect;

export type InsertNutritionPlan = z.infer<typeof insertNutritionPlanSchema>;
export type NutritionPlan = typeof nutritionPlans.$inferSelect;

export type InsertAiMealPlan = z.infer<typeof insertAiMealPlanSchema>;
export type AiMealPlan = typeof aiMealPlans.$inferSelect;

export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;
export type FoodLog = typeof foodLogs.$inferSelect;

export type InsertSupplementLog = z.infer<typeof insertSupplementLogSchema>;
export type SupplementLog = typeof supplementLogs.$inferSelect;

export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challenges.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export type InsertReflection = z.infer<typeof insertReflectionSchema>;
export type Reflection = typeof reflections.$inferSelect;

export type InsertWaterLog = z.infer<typeof insertWaterLogSchema>;
export type WaterLog = typeof waterLogs.$inferSelect;

export type InsertStepsLog = z.infer<typeof insertStepsLogSchema>;
export type StepsLog = typeof stepsLogs.$inferSelect;

// DISABLED: Crypto Markets feature removed
// export type InsertPriceAlert = z.infer<typeof insertPriceAlertSchema>;
// export type PriceAlert = typeof priceAlerts.$inferSelect;

// export type InsertFavoriteAsset = z.infer<typeof insertFavoriteAssetSchema>;
// export type FavoriteAsset = typeof favoriteAssets.$inferSelect;

export type InsertNutritionistConversation = z.infer<typeof insertNutritionistConversationSchema>;
export type NutritionistConversation = typeof nutritionistConversations.$inferSelect;

export type InsertNutritionistMessage = z.infer<typeof insertNutritionistMessageSchema>;
export type NutritionistMessage = typeof nutritionistMessages.$inferSelect;

export type InsertWorkoutPlan = z.infer<typeof insertWorkoutPlanSchema>;
export type WorkoutPlan = typeof workoutPlans.$inferSelect;

export type InsertExerciseLibrary = z.infer<typeof insertExerciseLibrarySchema>;
export type ExerciseLibrary = typeof exerciseLibrary.$inferSelect;

export type InsertExerciseCompletion = z.infer<typeof insertExerciseCompletionSchema>;
export type ExerciseCompletion = typeof exerciseCompletions.$inferSelect;

export type InsertExercisePerformance = z.infer<typeof insertExercisePerformanceSchema>;
export type ExercisePerformance = typeof exercisePerformance.$inferSelect;

export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type WorkoutSession = typeof workoutSessions.$inferSelect;

export type InsertNonNegotiable = z.infer<typeof insertNonNegotiableSchema>;
export type NonNegotiable = typeof nonNegotiables.$inferSelect;

export type InsertNonNegotiableCompletion = z.infer<typeof insertNonNegotiableCompletionSchema>;
export type NonNegotiableCompletion = typeof nonNegotiableCompletions.$inferSelect;

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

export type InsertHabitLog = z.infer<typeof insertHabitLogSchema>;
export type HabitLog = typeof habitLogs.$inferSelect;

export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type Reminder = typeof reminders.$inferSelect;

export type InsertMoodEnergyLog = z.infer<typeof insertMoodEnergyLogSchema>;
export type MoodEnergyLog = typeof moodEnergyLogs.$inferSelect;

export type InsertWearableConnection = z.infer<typeof insertWearableConnectionSchema>;
export type WearableConnection = typeof wearableConnections.$inferSelect;

export type InsertWearableData = z.infer<typeof insertWearableDataSchema>;
export type WearableData = typeof wearableData.$inferSelect;

// Pantry & Fridge Management
export const pantryItems = pgTable("pantry_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: integer("quantity").default(1),
  unit: text("unit"),
  category: text("category"),
  expiryDate: date("expiry_date"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  aiGenerated: boolean("ai_generated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const fridgeItems = pgTable("fridge_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: integer("quantity").default(1),
  unit: text("unit"),
  category: text("category"),
  expiryDate: date("expiry_date"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  aiGenerated: boolean("ai_generated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const groceryListItems = pgTable("grocery_list_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: integer("quantity").default(1),
  unit: text("unit"),
  category: text("category"),
  checked: boolean("checked").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPantryItemSchema = createInsertSchema(pantryItems).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFridgeItemSchema = createInsertSchema(fridgeItems).omit({ id: true, createdAt: true, updatedAt: true });
export const insertGroceryListItemSchema = createInsertSchema(groceryListItems).omit({ id: true, createdAt: true });

// Drug Library
export const drugLibrary = pgTable("drug_library", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  drugType: text("drug_type").notNull(), // recreational, prescription
  category: text("category").notNull(), // stimulant, depressant, opioid, hallucinogen, prescription_antibiotic, prescription_antidepressant, etc.
  description: text("description").notNull(),
  commonNames: text("common_names").array(), // street names or brand names
  
  // Body system effects
  brainEffects: text("brain_effects").array(),
  heartEffects: text("heart_effects").array(),
  liverEffects: text("liver_effects").array(),
  lungEffects: text("lung_effects").array(),
  kidneyEffects: text("kidney_effects").array(),
  digestiveEffects: text("digestive_effects").array(),
  
  // Duration and effects
  shortTermEffects: text("short_term_effects").array(),
  longTermEffects: text("long_term_effects").array(),
  
  // Risk information
  addictionPotential: text("addiction_potential"), // low, moderate, high, very high
  overdoseRisk: text("overdose_risk"), // low, moderate, high, severe
  withdrawalSymptoms: text("withdrawal_symptoms").array(),
  
  // Medical information
  medicalUses: text("medical_uses").array(), // for prescriptions
  commonDosage: text("common_dosage"),
  interactions: text("interactions").array(), // drug interactions
  
  // Visual info
  iconColor: text("icon_color"), // hex color for visual identification
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDrugLibrarySchema = createInsertSchema(drugLibrary).omit({ id: true, createdAt: true, updatedAt: true });

// Skin Conditions Library
export const skinConditions = pgTable("skin_conditions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // inflammatory, autoimmune, infectious, allergic, chronic
  description: text("description").notNull(),
  commonNames: text("common_names").array(), // alternative names
  
  // Severity information
  severityLevels: text("severity_levels").array(), // mild, moderate, severe
  severityIndicators: text("severity_indicators").array(), // how to identify severity
  
  // Symptoms and characteristics
  symptoms: text("symptoms").array(),
  affectedAreas: text("affected_areas").array(), // body parts commonly affected
  triggers: text("triggers").array(), // common triggers
  
  // Treatment options
  topicalTreatments: text("topical_treatments").array(), // creams, ointments
  oralMedications: text("oral_medications").array(), // pills, antibiotics
  biologicTreatments: text("biologic_treatments").array(), // advanced treatments
  proceduralTreatments: text("procedural_treatments").array(), // surgery, laser, etc.
  
  // Management strategies
  permanentSolutions: text("permanent_solutions").array(), // if any exist
  severityControlMeds: text("severity_control_meds").array(), // medications to control severity
  lifestyleModifications: text("lifestyle_modifications").array(),
  dietaryRecommendations: text("dietary_recommendations").array(),
  skinCareRoutine: text("skin_care_routine").array(),
  
  // Prevention and prognosis
  preventionStrategies: text("prevention_strategies").array(),
  prognosis: text("prognosis"), // long-term outlook
  curability: text("curability"), // curable, manageable, chronic
  
  // Additional information
  complications: text("complications").array(),
  whenToSeeDermatologist: text("when_to_see_dermatologist").array(),
  relatedConditions: text("related_conditions").array(),
  
  // Visual info
  iconColor: text("icon_color"), // hex color for visual identification
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSkinConditionSchema = createInsertSchema(skinConditions).omit({ id: true, createdAt: true, updatedAt: true });
export type SkinCondition = typeof skinConditions.$inferSelect;
export type InsertSkinCondition = z.infer<typeof insertSkinConditionSchema>;

// Wellness Tips Library
export const wellnessTips = pgTable("wellness_tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // nutrition, supplements, mindfulness, exercise, sleep, hormones, recovery, general
  tags: text("tags").array(), // specific keywords for filtering
  source: text("source").default('@ascentusco'), // Instagram source attribution
  sourceUrl: text("source_url"), // Link to original post if available
  imageUrl: text("image_url"), // Optional image from the tip
  isFeatured: boolean("is_featured").default(false), // Highlight special tips
  viewCount: integer("view_count").default(0),
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const wellnessTipLikes = pgTable("wellness_tip_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tipId: varchar("tip_id").notNull().references(() => wellnessTips.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWellnessTipSchema = createInsertSchema(wellnessTips).omit({ id: true, createdAt: true, updatedAt: true, viewCount: true, likeCount: true });

// Recipe Builder
export const recipes = pgTable("recipes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  servings: integer("servings").notNull(),
  prepTime: integer("prep_time"), // minutes
  cookTime: integer("cook_time"), // minutes
  difficulty: text("difficulty"), // easy, medium, hard
  cuisine: text("cuisine"),
  dietaryTags: text("dietary_tags").array(), // vegan, gluten-free, etc.
  imageUrl: text("image_url"),
  isPublic: boolean("is_public").default(false),
  verificationStatus: text("verification_status").default('pending'), // pending, verified, rejected
  verificationNotes: text("verification_notes"),
  totalCalories: integer("total_calories"),
  totalProtein: integer("total_protein"),
  totalCarbs: integer("total_carbs"),
  totalFat: integer("total_fat"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const recipeIngredients = pgTable("recipe_ingredients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recipeId: varchar("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  amount: text("amount").notNull(), // 1.5, 2, etc.
  unit: text("unit").notNull(), // cup, tbsp, g, oz, etc.
  calories: integer("calories"),
  protein: integer("protein"),
  carbs: integer("carbs"),
  fat: integer("fat"),
  orderIndex: integer("order_index").notNull(),
});

export const recipeInstructions = pgTable("recipe_instructions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recipeId: varchar("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  stepNumber: integer("step_number").notNull(),
  instruction: text("instruction").notNull(),
});

// Running Circuit Tracker
export const runningCircuits = pgTable("running_circuits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  distance: text("distance"), // in km - temporarily text to match production
  distanceUnit: text("distance_unit").default('km'), // km or miles
  elevationGain: integer("elevation_gain"), // in meters
  elevationLoss: integer("elevation_loss"), // in meters
  difficulty: text("difficulty"), // easy, moderate, hard, expert
  surfaceType: text("surface_type"), // trail, road, track, mixed
  terrainTags: text("terrain_tags").array(), // hills, flat, stairs, gravel, paved
  routeType: text("route_type"), // loop, out_and_back, point_to_point
  routeData: jsonb("route_data"), // GPS coordinates array [{lat, lng, elevation, timestamp}]
  startLocation: text("start_location"),
  endLocation: text("end_location"),
  startLatitude: text("start_latitude"), // temporarily text to match production
  startLongitude: text("start_longitude"), // temporarily text to match production
  isLoop: boolean("is_loop").default(false),
  estimatedTime: integer("estimated_time"), // in minutes
  averageSpeed: text("average_speed"), // km/h or mph - temporarily text to match production
  bestTime: integer("best_time"), // in minutes (personal record)
  weatherConditions: text("weather_conditions"), // sunny, cloudy, rainy, windy
  temperature: integer("temperature"), // in celsius
  isFavorite: boolean("is_favorite").default(false),
  totalRuns: integer("total_runs").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const runningCircuitLogs = pgTable("running_circuit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  circuitId: varchar("circuit_id").notNull().references(() => runningCircuits.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  duration: integer("duration"), // in minutes
  pace: text("pace"), // min/km or min/mile
  averageHeartRate: integer("average_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  caloriesBurned: integer("calories_burned"),
  notes: text("notes"),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Trail Discovery
export const trails = pgTable("trails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  parkCode: text("park_code"), // NPS park code
  difficulty: text("difficulty"), // easy, moderate, hard
  length: text("length"), // in miles or km
  elevationGain: integer("elevation_gain"), // in meters
  routeType: text("route_type"), // loop, out and back, point to point
  description: text("description"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  activities: text("activities").array(), // hiking, running, biking, etc.
  rating: integer("rating"), // 1-5 stars
  reviewCount: integer("review_count").default(0),
  imageUrl: text("image_url"),
  trailUrl: text("trail_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const savedTrails = pgTable("saved_trails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  trailId: varchar("trail_id").notNull().references(() => trails.id, { onDelete: "cascade" }),
  notes: text("notes"),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  savedAt: timestamp("saved_at").defaultNow(),
});

// Insert schemas
export const insertRecipeSchema = createInsertSchema(recipes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertRecipeIngredientSchema = createInsertSchema(recipeIngredients).omit({ id: true });
export const insertRecipeInstructionSchema = createInsertSchema(recipeInstructions).omit({ id: true });
export const insertRunningCircuitSchema = createInsertSchema(runningCircuits).omit({ id: true, createdAt: true, updatedAt: true, totalRuns: true });
export const insertRunningCircuitLogSchema = createInsertSchema(runningCircuitLogs).omit({ id: true, completedAt: true });
export const insertTrailSchema = createInsertSchema(trails).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSavedTrailSchema = createInsertSchema(savedTrails).omit({ id: true, savedAt: true });

export type UserStats = typeof userStats.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;

export type InsertSupplementInteraction = z.infer<typeof insertSupplementInteractionSchema>;
export type SupplementInteraction = typeof supplementInteractions.$inferSelect;

export type InsertMenstrualCycle = z.infer<typeof insertMenstrualCycleSchema>;
export type MenstrualCycle = typeof menstrualCycles.$inferSelect;

export type InsertPersonalExperiment = z.infer<typeof insertPersonalExperimentSchema>;
export type PersonalExperiment = typeof personalExperiments.$inferSelect;

export type InsertExperimentLog = z.infer<typeof insertExperimentLogSchema>;
export type ExperimentLog = typeof experimentLogs.$inferSelect;

export type InsertHabitContract = z.infer<typeof insertHabitContractSchema>;
export type HabitContract = typeof habitContracts.$inferSelect;

export type InsertCrew = z.infer<typeof insertCrewSchema>;
export type Crew = typeof crews.$inferSelect;

export type InsertCrewMember = z.infer<typeof insertCrewMemberSchema>;
export type CrewMember = typeof crewMembers.$inferSelect;

export type InsertCrewChallenge = z.infer<typeof insertCrewChallengeSchema>;
export type CrewChallenge = typeof crewChallenges.$inferSelect;

export type InsertCrewActivity = z.infer<typeof insertCrewActivitySchema>;
export type CrewActivity = typeof crewActivities.$inferSelect;

export type InsertAccountabilityPair = z.infer<typeof insertAccountabilityPairSchema>;
export type AccountabilityPair = typeof accountabilityPairs.$inferSelect;

export type InsertUserFollow = z.infer<typeof insertUserFollowSchema>;
export type UserFollow = typeof userFollows.$inferSelect;

export type InsertActivityPost = z.infer<typeof insertActivityPostSchema>;
export type ActivityPost = typeof activityPosts.$inferSelect;

export type InsertPostReaction = z.infer<typeof insertPostReactionSchema>;
export type PostReaction = typeof postReactions.$inferSelect;

export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
export type PostComment = typeof postComments.$inferSelect;

export type InsertCrewMessage = z.infer<typeof insertCrewMessageSchema>;
export type CrewMessage = typeof crewMessages.$inferSelect;

export type InsertCrewInvitation = z.infer<typeof insertCrewInvitationSchema>;
export type CrewInvitation = typeof crewInvitations.$inferSelect;

export type InsertCrewEvent = z.infer<typeof insertCrewEventSchema>;
export type CrewEvent = typeof crewEvents.$inferSelect;

export type InsertCrewEventAttendee = z.infer<typeof insertCrewEventAttendeeSchema>;
export type CrewEventAttendee = typeof crewEventAttendees.$inferSelect;

export type InsertRecipeReview = z.infer<typeof insertRecipeReviewSchema>;
export type RecipeReview = typeof recipeReviews.$inferSelect;

export type InsertRecipeFavorite = z.infer<typeof insertRecipeFavoriteSchema>;
export type RecipeFavorite = typeof recipeFavorites.$inferSelect;

export type InsertBlockedUser = z.infer<typeof insertBlockedUserSchema>;
export type BlockedUser = typeof blockedUsers.$inferSelect;

export type InsertContentReport = z.infer<typeof insertContentReportSchema>;
export type ContentReport = typeof contentReports.$inferSelect;

export type InsertRecipeCollection = z.infer<typeof insertRecipeCollectionSchema>;
export type RecipeCollection = typeof recipeCollections.$inferSelect;

export type InsertRecipeCollectionItem = z.infer<typeof insertRecipeCollectionItemSchema>;
export type RecipeCollectionItem = typeof recipeCollectionItems.$inferSelect;

export type InsertCoachProfile = z.infer<typeof insertCoachProfileSchema>;
export type CoachProfile = typeof coachProfiles.$inferSelect;

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({ id: true, updatedAt: true });
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;

export type InsertPantryItem = z.infer<typeof insertPantryItemSchema>;
export type PantryItem = typeof pantryItems.$inferSelect;

export type InsertFridgeItem = z.infer<typeof insertFridgeItemSchema>;
export type FridgeItem = typeof fridgeItems.$inferSelect;

export type InsertGroceryListItem = z.infer<typeof insertGroceryListItemSchema>;
export type GroceryListItem = typeof groceryListItems.$inferSelect;

export type InsertDrugLibrary = z.infer<typeof insertDrugLibrarySchema>;
export type DrugLibrary = typeof drugLibrary.$inferSelect;

export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
export type Recipe = typeof recipes.$inferSelect;

export type InsertRecipeIngredient = z.infer<typeof insertRecipeIngredientSchema>;
export type RecipeIngredient = typeof recipeIngredients.$inferSelect;

export type InsertRecipeInstruction = z.infer<typeof insertRecipeInstructionSchema>;
export type RecipeInstruction = typeof recipeInstructions.$inferSelect;

export type InsertRunningCircuit = z.infer<typeof insertRunningCircuitSchema>;
export type RunningCircuit = typeof runningCircuits.$inferSelect;

export type InsertRunningCircuitLog = z.infer<typeof insertRunningCircuitLogSchema>;
export type RunningCircuitLog = typeof runningCircuitLogs.$inferSelect;

export type InsertTrail = z.infer<typeof insertTrailSchema>;
export type Trail = typeof trails.$inferSelect;

export type InsertSavedTrail = z.infer<typeof insertSavedTrailSchema>;
export type SavedTrail = typeof savedTrails.$inferSelect;

// DISABLED: Financial Transactions feature removed
// export const financialTransactions = pgTable("financial_transactions", {
//   id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
//   userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
//   amount: integer("amount").notNull(), // in cents
//   category: text("category").notNull(), // utilities, necessities, entertainment, food, transport, healthcare, other
//   subcategory: text("subcategory"), // specific type within category
//   description: text("description").notNull(),
//   paymentMethod: text("payment_method"), // cash, card, bank_transfer, etc.
//   date: date("date").notNull(),
//   notes: text("notes"),
//   createdAt: timestamp("created_at").defaultNow(),
// });

// export const insertFinancialTransactionSchema = createInsertSchema(financialTransactions).omit({
//   id: true,
//   createdAt: true,
// });

// export type InsertFinancialTransaction = z.infer<typeof insertFinancialTransactionSchema>;
// export type FinancialTransaction = typeof financialTransactions.$inferSelect;

// WHOOP Integration
export const whoopTokens = pgTable("whoop_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  scope: text("scope").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const whoopRecovery = pgTable("whoop_recovery", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cycleId: text("cycle_id").notNull(),
  sleepId: text("sleep_id"),
  score: real("score"),
  hrv: real("hrv"),
  restingHeartRate: integer("resting_heart_rate"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
  rawData: jsonb("raw_data"),
});

export const whoopSleep = pgTable("whoop_sleep", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  start: timestamp("start").notNull(),
  end: timestamp("end").notNull(),
  duration: integer("duration"),
  sleepPerformance: real("sleep_performance"),
  sleepConsistency: real("sleep_consistency"),
  sleepEfficiency: real("sleep_efficiency"),
  timeLightSleep: integer("time_light_sleep"),
  timeSlowWaveSleep: integer("time_slow_wave_sleep"),
  timeRemSleep: integer("time_rem_sleep"),
  timeAwake: integer("time_awake"),
  respiratoryRate: real("respiratory_rate"),
  spo2Percentage: real("spo2_percentage"),
  createdAt: timestamp("created_at").defaultNow(),
  rawData: jsonb("raw_data"),
});

export const whoopWorkouts = pgTable("whoop_workouts", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  start: timestamp("start").notNull(),
  end: timestamp("end").notNull(),
  sportId: integer("sport_id"),
  sportName: text("sport_name"),
  strain: real("strain"),
  averageHeartRate: integer("average_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  kilojoules: real("kilojoules"),
  distance: real("distance"),
  createdAt: timestamp("created_at").defaultNow(),
  rawData: jsonb("raw_data"),
});

export const whoopCycles = pgTable("whoop_cycles", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  start: timestamp("start").notNull(),
  end: timestamp("end"),
  strain: real("strain"),
  kilojoules: real("kilojoules"),
  averageHeartRate: integer("average_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  createdAt: timestamp("created_at").defaultNow(),
  rawData: jsonb("raw_data"),
});

export const whoopBodyMeasurements = pgTable("whoop_body_measurements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  heightMeters: real("height_meters"),
  weightKilograms: real("weight_kilograms"),
  maxHeartRate: integer("max_heart_rate"),
  updatedAt: timestamp("updated_at").defaultNow(),
  rawData: jsonb("raw_data"),
});

export const insertWhoopTokenSchema = createInsertSchema(whoopTokens).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWhoopRecoverySchema = createInsertSchema(whoopRecovery).omit({
  id: true,
  updatedAt: true,
});

export const insertWhoopSleepSchema = createInsertSchema(whoopSleep).omit({
  createdAt: true,
});

export const insertWhoopWorkoutSchema = createInsertSchema(whoopWorkouts).omit({
  createdAt: true,
});

export const insertWhoopCycleSchema = createInsertSchema(whoopCycles).omit({
  createdAt: true,
});

export const insertWhoopBodyMeasurementSchema = createInsertSchema(whoopBodyMeasurements).omit({
  id: true,
  updatedAt: true,
});

export type InsertWhoopToken = z.infer<typeof insertWhoopTokenSchema>;
export type WhoopToken = typeof whoopTokens.$inferSelect;

export type InsertWhoopRecovery = z.infer<typeof insertWhoopRecoverySchema>;
export type WhoopRecovery = typeof whoopRecovery.$inferSelect;

export type InsertWhoopSleep = z.infer<typeof insertWhoopSleepSchema>;
export type WhoopSleep = typeof whoopSleep.$inferSelect;

export type InsertWhoopWorkout = z.infer<typeof insertWhoopWorkoutSchema>;
export type WhoopWorkout = typeof whoopWorkouts.$inferSelect;

export type InsertWhoopCycle = z.infer<typeof insertWhoopCycleSchema>;
export type WhoopCycle = typeof whoopCycles.$inferSelect;

export type InsertWhoopBodyMeasurement = z.infer<typeof insertWhoopBodyMeasurementSchema>;
export type WhoopBodyMeasurement = typeof whoopBodyMeasurements.$inferSelect;

export type InsertWellnessTip = z.infer<typeof insertWellnessTipSchema>;
export type WellnessTip = typeof wellnessTips.$inferSelect;
export type WellnessTipLike = typeof wellnessTipLikes.$inferSelect;

export const stravaTokens = pgTable("strava_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  athleteId: text("athlete_id").notNull(),
  athleteData: jsonb("athlete_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const stravaActivities = pgTable("strava_activities", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(),
  sportType: text("sport_type"),
  startDate: timestamp("start_date").notNull(),
  distance: real("distance"),
  movingTime: integer("moving_time"),
  elapsedTime: integer("elapsed_time"),
  totalElevationGain: real("total_elevation_gain"),
  averageSpeed: real("average_speed"),
  maxSpeed: real("max_speed"),
  averageHeartrate: real("average_heartrate"),
  maxHeartrate: real("max_heartrate"),
  calories: real("calories"),
  kudosCount: integer("kudos_count"),
  achievementCount: integer("achievement_count"),
  mapPolyline: text("map_polyline"),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moodLogs = pgTable("mood_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  mood: text("mood").notNull(),
  energy: integer("energy").notNull(),
  stress: integer("stress").notNull(),
  notes: text("notes"),
  loggedAt: timestamp("logged_at").defaultNow(),
});

export const trainingLoad = pgTable("training_load", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  acuteLoad: real("acute_load").notNull(),
  chronicLoad: real("chronic_load").notNull(),
  trainingStressBalance: real("training_stress_balance").notNull(),
  dailyStrain: real("daily_strain").notNull(),
  recoveryScore: real("recovery_score"),
  recommendation: text("recommendation"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const terraUsers = pgTable("terra_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  terraUserId: text("terra_user_id").notNull(),
  provider: text("provider").notNull(),
  lastWebhookAt: timestamp("last_webhook_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const terraData = pgTable("terra_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  terraUserId: varchar("terra_user_id").notNull().references(() => terraUsers.id, { onDelete: "cascade" }),
  dataType: text("data_type").notNull(),
  date: date("date").notNull(),
  data: jsonb("data").notNull(),
  receivedAt: timestamp("received_at").defaultNow(),
});

// Real-time Heart Rate Monitoring
export const terraHeartRate = pgTable("terra_heart_rate", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  terraUserId: varchar("terra_user_id").references(() => terraUsers.id, { onDelete: "cascade" }),
  workoutId: varchar("workout_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  heartRateData: jsonb("heart_rate_data").notNull(), // array of {timestamp, bpm, hrv}
  avgHeartRate: integer("avg_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  minHeartRate: integer("min_heart_rate"),
  restingHeartRate: integer("resting_heart_rate"),
  hrv: real("hrv"), // heart rate variability in ms
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in seconds
  zone1Duration: integer("zone1_duration"), // very light (< 60% max HR)
  zone2Duration: integer("zone2_duration"), // light (60-70% max HR)
  zone3Duration: integer("zone3_duration"), // moderate (70-80% max HR)
  zone4Duration: integer("zone4_duration"), // hard (80-90% max HR)
  zone5Duration: integer("zone5_duration"), // maximum (90-100% max HR)
  calories: integer("calories"),
  dataSource: text("data_source"), // apple_health, whoop, garmin, polar, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced Sleep Tracking
export const terraSleep = pgTable("terra_sleep", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  terraUserId: varchar("terra_user_id").references(() => terraUsers.id, { onDelete: "cascade" }),
  sleepDate: date("sleep_date").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  totalDuration: integer("total_duration").notNull(), // in minutes
  awakeDuration: integer("awake_duration"), // time awake in minutes
  lightSleepDuration: integer("light_sleep_duration"), // in minutes
  deepSleepDuration: integer("deep_sleep_duration"), // in minutes
  remSleepDuration: integer("rem_sleep_duration"), // in minutes
  sleepEfficiency: real("sleep_efficiency"), // percentage
  sleepQuality: integer("sleep_quality"), // 1-100 score
  avgHeartRate: integer("avg_heart_rate"),
  minHeartRate: integer("min_heart_rate"),
  avgHrv: real("avg_hrv"), // ms
  respiratoryRate: real("respiratory_rate"), // breaths per minute
  sleepStages: jsonb("sleep_stages"), // array of {stage, startTime, duration}
  interruptions: integer("interruptions"), // number of wake-ups
  temperature: real("temperature"), // body temperature in Celsius
  oxygenSaturation: real("oxygen_saturation"), // SpO2 percentage
  dataSource: text("data_source"), // apple_health, whoop, oura, eight_sleep, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Continuous Glucose Monitoring (CGM)
export const terraGlucose = pgTable("terra_glucose", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  terraUserId: varchar("terra_user_id").references(() => terraUsers.id, { onDelete: "cascade" }),
  timestamp: timestamp("timestamp").notNull(),
  glucoseValue: real("glucose_value").notNull(), // mg/dL
  glucoseMmol: real("glucose_mmol"), // mmol/L
  trend: text("trend"), // rising_fast, rising, stable, falling, falling_fast
  trendArrow: text("trend_arrow"), // ↑↑, ↑, →, ↓, ↓↓
  deviceType: text("device_type"), // freestyle_libre, dexcom, medtronic
  sensorAge: integer("sensor_age"), // days since sensor insertion
  context: text("context"), // fasting, pre_meal, post_meal, exercise, sleep
  foodLogId: varchar("food_log_id").references(() => foodLogs.id, { onDelete: "set null" }),
  workoutId: varchar("workout_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  alert: text("alert"), // high, low, urgent_low, etc.
  dataSource: text("data_source"), // freestyle_libre, dexcom_g7, dexcom_g6, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Real-time Activity/Workout Data from Terra
export const terraActivity = pgTable("terra_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  terraUserId: varchar("terra_user_id").references(() => terraUsers.id, { onDelete: "cascade" }),
  activityType: text("activity_type").notNull(), // running, cycling, swimming, weightlifting, etc.
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in seconds
  distance: real("distance"), // in meters
  calories: integer("calories"),
  avgPace: real("avg_pace"), // min/km or min/mile
  avgSpeed: real("avg_speed"), // km/h or mph
  avgHeartRate: integer("avg_heart_rate"),
  maxHeartRate: integer("max_heart_rate"),
  avgPower: integer("avg_power"), // watts (for cycling)
  elevationGain: real("elevation_gain"), // meters
  steps: integer("steps"),
  activeZoneMinutes: integer("active_zone_minutes"),
  strain: real("strain"), // WHOOP strain score (0-21)
  tss: integer("tss"), // Training Stress Score
  route: jsonb("route"), // array of GPS coordinates
  splits: jsonb("splits"), // array of lap/split data
  dataSource: text("data_source"), // strava, whoop, garmin, apple_health, etc.
  externalId: text("external_id"), // ID from source platform
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationPreferences = pgTable("notification_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  workoutReminders: boolean("workout_reminders").default(true),
  workoutReminderTime: text("workout_reminder_time").default("08:00"),
  waterReminders: boolean("water_reminders").default(true),
  waterReminderInterval: integer("water_reminder_interval").default(120),
  supplementReminders: boolean("supplement_reminders").default(true),
  moodCheckReminders: boolean("mood_check_reminders").default(true),
  moodCheckTime: text("mood_check_time").default("20:00"),
  challengeNotifications: boolean("challenge_notifications").default(true),
  recoveryAlerts: boolean("recovery_alerts").default(true),
  trainingLoadAlerts: boolean("training_load_alerts").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Biohacking: Fasting Tracker
export const fastingSessions = pgTable("fasting_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  protocol: text("protocol").notNull(), // 16:8, 18:6, 20:4, OMAD, 24h, 48h, custom
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  targetDuration: integer("target_duration").notNull(), // in hours
  actualDuration: integer("actual_duration"), // in hours
  status: text("status").notNull().default('active'), // active, completed, broken
  breakReason: text("break_reason"),
  mood: text("mood"), // energized, focused, hungry, weak, etc.
  energy: integer("energy"), // 1-10 scale
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Biohacking: Cold/Heat Therapy
export const therapySessions = pgTable("therapy_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // ice_bath, cold_shower, sauna, hot_tub, contrast
  temperature: real("temperature"), // in Celsius
  duration: integer("duration").notNull(), // in minutes
  date: date("date").notNull(),
  sessionTime: text("session_time"), // HH:MM format
  intensity: text("intensity"), // light, moderate, intense
  mood: text("mood"), // invigorated, relaxed, painful, energized
  recoveryImpact: integer("recovery_impact"), // 1-10 scale
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Biohacking: Custom Biomarker Types
export const biomarkerTypes = pgTable("biomarker_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "Vitamin D", "Blood Pressure Systolic"
  unit: text("unit").notNull(), // e.g., "ng/mL", "mmHg"
  category: text("category"), // e.g., "Vitamins", "Hormones", "Vital Signs"
  minGoal: real("min_goal"), // minimum healthy range
  maxGoal: real("max_goal"), // maximum healthy range
  targetGoal: real("target_goal"), // optimal target
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Biohacking: Biomarker Tracking
export const biomarkers = pgTable("biomarkers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // glucose, ketones, hrv, rhr, testosterone, cortisol, custom
  customName: text("custom_name"), // for custom biomarkers (deprecated - use biomarkerTypeId)
  biomarkerTypeId: varchar("biomarker_type_id").references(() => biomarkerTypes.id, { onDelete: "set null" }), // reference to custom type
  value: real("value").notNull(),
  unit: text("unit").notNull(), // mg/dL, mmol/L, bpm, ng/dL, etc.
  date: date("date").notNull(),
  measurementTime: text("measurement_time"), // HH:MM format
  context: text("context"), // fasted, post-meal, morning, evening, pre-workout, post-workout
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStravaTokenSchema = createInsertSchema(stravaTokens).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStravaActivitySchema = createInsertSchema(stravaActivities).omit({
  createdAt: true,
});

export const insertMoodLogSchema = createInsertSchema(moodLogs).omit({
  id: true,
  loggedAt: true,
});

export const insertTrainingLoadSchema = createInsertSchema(trainingLoad).omit({
  id: true,
  createdAt: true,
});

export const insertTerraUserSchema = createInsertSchema(terraUsers).omit({
  id: true,
  createdAt: true,
});

export const insertTerraDataSchema = createInsertSchema(terraData).omit({
  id: true,
  receivedAt: true,
});

export const insertTerraHeartRateSchema = createInsertSchema(terraHeartRate).omit({
  id: true,
  createdAt: true,
});

export const insertTerraSleepSchema = createInsertSchema(terraSleep).omit({
  id: true,
  createdAt: true,
});

export const insertTerraGlucoseSchema = createInsertSchema(terraGlucose).omit({
  id: true,
  createdAt: true,
});

export const insertTerraActivitySchema = createInsertSchema(terraActivity).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationPreferencesSchema = createInsertSchema(notificationPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertStravaToken = z.infer<typeof insertStravaTokenSchema>;
export type StravaToken = typeof stravaTokens.$inferSelect;

export type InsertStravaActivity = z.infer<typeof insertStravaActivitySchema>;
export type StravaActivity = typeof stravaActivities.$inferSelect;

export type InsertMoodLog = z.infer<typeof insertMoodLogSchema>;
export type MoodLog = typeof moodLogs.$inferSelect;

export type InsertTrainingLoad = z.infer<typeof insertTrainingLoadSchema>;
export type TrainingLoad = typeof trainingLoad.$inferSelect;

export type InsertTerraUser = z.infer<typeof insertTerraUserSchema>;
export type TerraUser = typeof terraUsers.$inferSelect;

export type InsertTerraData = z.infer<typeof insertTerraDataSchema>;
export type TerraData = typeof terraData.$inferSelect;

export type InsertTerraHeartRate = z.infer<typeof insertTerraHeartRateSchema>;
export type TerraHeartRate = typeof terraHeartRate.$inferSelect;

export type InsertTerraSleep = z.infer<typeof insertTerraSleepSchema>;
export type TerraSleep = typeof terraSleep.$inferSelect;

export type InsertTerraGlucose = z.infer<typeof insertTerraGlucoseSchema>;
export type TerraGlucose = typeof terraGlucose.$inferSelect;

export type InsertTerraActivity = z.infer<typeof insertTerraActivitySchema>;
export type TerraActivity = typeof terraActivity.$inferSelect;

export type InsertNotificationPreferences = z.infer<typeof insertNotificationPreferencesSchema>;
export type NotificationPreferences = typeof notificationPreferences.$inferSelect;

export const insertFastingSessionSchema = createInsertSchema(fastingSessions).omit({
  id: true,
  createdAt: true,
});

export const insertTherapySessionSchema = createInsertSchema(therapySessions).omit({
  id: true,
  createdAt: true,
});

export const insertBiomarkerTypeSchema = createInsertSchema(biomarkerTypes).omit({
  id: true,
  createdAt: true,
});

export const insertBiomarkerSchema = createInsertSchema(biomarkers).omit({
  id: true,
  createdAt: true,
});

export type InsertBiomarkerType = z.infer<typeof insertBiomarkerTypeSchema>;
export type BiomarkerType = typeof biomarkerTypes.$inferSelect;

export type InsertFastingSession = z.infer<typeof insertFastingSessionSchema>;
export type FastingSession = typeof fastingSessions.$inferSelect;

export type InsertTherapySession = z.infer<typeof insertTherapySessionSchema>;
export type TherapySession = typeof therapySessions.$inferSelect;

export type InsertBiomarker = z.infer<typeof insertBiomarkerSchema>;
export type Biomarker = typeof biomarkers.$inferSelect;

// Crypto / Token System Tables
export const tokenConfig = pgTable("token_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenName: text("token_name").notNull(), // "N+ICE"
  tokenSymbol: text("token_symbol").notNull(), // "NICE"
  mintAddress: text("mint_address").notNull().unique(), // Solana SPL token mint address
  decimals: integer("decimals").default(9),
  network: text("network").default('devnet'), // 'devnet' or 'mainnet'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tokenBalances = pgTable("token_balances", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  balance: text("balance").notNull().default('0'), // Stored as string to handle large numbers
  walletAddress: text("wallet_address"), // User's Solana wallet address (optional)
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const tokenTransactions = pgTable("token_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  transactionType: text("transaction_type").notNull(), // 'earn', 'spend', 'transfer'
  amount: text("amount").notNull(), // Stored as string to handle large numbers
  balanceBefore: text("balance_before").notNull(),
  balanceAfter: text("balance_after").notNull(),
  reason: text("reason").notNull(), // 'workout_completed', 'challenge_won', 'premium_feature', etc.
  metadata: jsonb("metadata"), // Additional data (workout ID, challenge ID, etc.)
  solanaSignature: text("solana_signature"), // Blockchain transaction signature
  status: text("status").default('completed'), // 'pending', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const rewardConfig = pgTable("reward_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  activityType: text("activity_type").notNull().unique(), // 'workout', 'fasting', 'hydration', etc.
  baseReward: integer("base_reward").notNull(), // Base tokens earned
  minReward: integer("min_reward"), // Minimum tokens for this activity
  maxReward: integer("max_reward"), // Maximum tokens for this activity
  multiplierField: text("multiplier_field"), // Field to use for calculating bonus (e.g., 'duration', 'intensity')
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rewardItems = pgTable("reward_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'premium_features', 'wellness_courses', 'consultations', 'exclusive_content', 'physical_rewards'
  tokenCost: integer("token_cost").notNull(), // Cost in tokens
  imageUrl: text("image_url"),
  stock: integer("stock"), // null = unlimited, number = limited quantity
  isActive: boolean("is_active").default(true),
  featured: boolean("featured").default(false),
  metadata: jsonb("metadata"), // Additional data (course duration, feature access period, etc.)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userRedemptions = pgTable("user_redemptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rewardItemId: varchar("reward_item_id").notNull().references(() => rewardItems.id, { onDelete: "cascade" }),
  tokenAmount: integer("token_amount").notNull(), // Tokens spent
  status: text("status").default('pending'), // 'pending', 'fulfilled', 'expired', 'cancelled'
  fulfillmentDate: timestamp("fulfillment_date"),
  expiryDate: timestamp("expiry_date"), // For time-limited rewards
  metadata: jsonb("metadata"), // Redemption-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

export const externalWallets = pgTable("external_wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  walletAddress: text("wallet_address").notNull().unique(), // Solana public key
  walletType: text("wallet_type"), // 'phantom', 'solflare', 'backpack', etc.
  isVerified: boolean("is_verified").default(false),
  lastConnected: timestamp("last_connected").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const processedDeposits = pgTable("processed_deposits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  transactionSignature: text("transaction_signature").notNull().unique(), // Solana transaction signature
  amount: text("amount").notNull(), // Amount deposited (in lamports as string)
  fromWallet: text("from_wallet").notNull(), // Source wallet address
  toWallet: text("to_wallet").notNull(), // Destination (platform) wallet address
  processedAt: timestamp("processed_at").defaultNow(),
});

// Insert schemas
export const insertTokenConfigSchema = createInsertSchema(tokenConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTokenBalanceSchema = createInsertSchema(tokenBalances).omit({
  id: true,
  lastUpdated: true,
});

export const insertTokenTransactionSchema = createInsertSchema(tokenTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertRewardConfigSchema = createInsertSchema(rewardConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRewardItemSchema = createInsertSchema(rewardItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserRedemptionSchema = createInsertSchema(userRedemptions).omit({
  id: true,
  createdAt: true,
});

export const insertExternalWalletSchema = createInsertSchema(externalWallets).omit({
  id: true,
  createdAt: true,
  lastConnected: true,
});

export const insertProcessedDepositSchema = createInsertSchema(processedDeposits).omit({
  id: true,
  processedAt: true,
});

// Coach-Client System
export const coaches = pgTable("coaches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  
  // Basic Information
  specialization: text("specialization").array(), // strength, nutrition, wellness, rehabilitation, etc.
  certifications: text("certifications").array(),
  bio: text("bio"),
  yearsExperience: integer("years_experience"),
  
  // Professional Profile
  coachingApproach: text("coaching_approach"), // 150-word max coaching philosophy
  videoIntroUrl: text("video_intro_url"), // URL to 60-second video introduction
  verificationDocuments: jsonb("verification_documents"), // [{type: string, url: string, verifiedAt: string, expiresAt: string}]
  
  // Methodologies & Frameworks
  methodologies: text("methodologies").array(), // e.g., "Cycle-Aware Training", "N-of-1 Experiments", "Periodization"
  safetyProtocols: jsonb("safety_protocols"), // {supplementInteractions: [...], medicationWarnings: [...], screeningQuestions: [...]}
  
  // Availability
  availabilityCalendar: jsonb("availability_calendar"), // {schedule: {monday: [...], tuesday: [...]}, timezone: string, bookingBuffer: number}
  
  // Matching Preferences
  preferredClientTypes: text("preferred_client_types").array(), // beginner, intermediate, advanced, injury_recovery, etc.
  maxClients: integer("max_clients").default(10),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachClientRelationships = pgTable("coach_client_relationships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  coachId: varchar("coach_id").notNull().references(() => coaches.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").default('active'), // active, inactive, pending
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientCheckIns = pgTable("client_check_ins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  coachId: varchar("coach_id").notNull().references(() => coaches.id, { onDelete: "cascade" }),
  relationshipId: varchar("relationship_id").references(() => coachClientRelationships.id, { onDelete: "cascade" }),
  
  // Check-in metadata
  weekNumber: integer("week_number").notNull(),
  dueDate: date("due_date").notNull(),
  submittedAt: timestamp("submitted_at"),
  status: text("status").default('pending'), // pending, submitted, reviewed
  
  // Progress metrics
  weight: real("weight"), // current weight in lbs or kg
  bodyFatPercentage: real("body_fat_percentage"),
  
  // Body measurements (inches or cm)
  chest: real("chest"),
  waist: real("waist"),
  hips: real("hips"),
  leftBicep: real("left_bicep"),
  rightBicep: real("right_bicep"),
  leftThigh: real("left_thigh"),
  rightThigh: real("right_thigh"),
  
  // Progress photos
  progressPhotos: jsonb("progress_photos"), // {front: url, side: url, back: url}
  
  // Wellness metrics (1-10 scale)
  feelingScore: integer("feeling_score"), // how are you feeling overall
  energyLevel: integer("energy_level"),
  sleepQuality: integer("sleep_quality"),
  stressLevel: integer("stress_level"),
  
  // Adherence (percentage 0-100)
  trainingAdherence: integer("training_adherence"), // % of workouts completed
  nutritionAdherence: integer("nutrition_adherence"), // % followed meal plan
  
  // Auto-populated from WHOOP if connected
  avgRecoveryScore: real("avg_recovery_score"),
  avgHRV: real("avg_hrv"),
  avgRestingHeartRate: real("avg_resting_heart_rate"),
  avgSleepHours: real("avg_sleep_hours"),
  
  // Subjective feedback
  wins: text("wins"), // what went well this week
  challenges: text("challenges"), // what was difficult
  questionsForCoach: text("questions_for_coach"),
  notes: text("notes"), // any additional notes
  
  // Coach response
  coachFeedback: text("coach_feedback"),
  coachNotesPrivate: text("coach_notes_private"), // private notes only coach sees
  reviewedAt: timestamp("reviewed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientProfiles = pgTable("client_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  
  // Goals & Preferences
  primaryGoal: text("primary_goal"), // weight_loss, muscle_gain, endurance, rehabilitation, general_fitness
  secondaryGoals: text("secondary_goals").array(),
  trainingExperience: text("training_experience"), // beginner, intermediate, advanced
  availableEquipment: text("available_equipment").array(),
  workoutFrequency: integer("workout_frequency"), // times per week
  sessionDuration: integer("session_duration"), // minutes
  
  // Health Information
  medicalConditions: text("medical_conditions").array(),
  previousInjuries: jsonb("previous_injuries"), // [{injury: string, date: string, status: string, notes: string}]
  currentInjuries: text("current_injuries").array(),
  medications: text("medications").array(),
  surgeries: jsonb("surgeries"), // [{type: string, date: string, notes: string}]
  
  // Diet & Nutrition
  dietType: text("diet_type"), // omnivore, vegetarian, vegan, pescatarian, keto, paleo
  mealPreferences: text("meal_preferences").array(),
  supplementsUsed: text("supplements_used").array(),
  waterIntakeGoal: integer("water_intake_goal"), // ml per day
  
  // Lifestyle
  sleepHoursAverage: real("sleep_hours_average"),
  stressLevel: text("stress_level"), // low, moderate, high
  occupation: text("occupation"),
  activityLevel: text("activity_level"), // sedentary, lightly_active, moderately_active, very_active
  
  // Emergency Contact
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  emergencyContactRelation: text("emergency_contact_relation"),
  
  // Metadata
  onboardingCompleted: boolean("onboarding_completed").default(false),
  lastAssessmentDate: date("last_assessment_date"),
  nextAssessmentDate: date("next_assessment_date"),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bodyMetricsHistory = pgTable("body_metrics_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workoutPlanId: varchar("workout_plan_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  
  // Body Composition
  weight: real("weight"), // lbs or kg
  bodyFatPercentage: real("body_fat_percentage"),
  muscleMass: real("muscle_mass"),
  bmi: real("bmi"),
  
  // Measurements (in inches or cm)
  chest: real("chest"),
  waist: real("waist"),
  hips: real("hips"),
  leftBicep: real("left_bicep"),
  rightBicep: real("right_bicep"),
  leftThigh: real("left_thigh"),
  rightThigh: real("right_thigh"),
  leftCalf: real("left_calf"),
  rightCalf: real("right_calf"),
  neck: real("neck"),
  shoulders: real("shoulders"),
  
  // Performance Metrics
  restingHeartRate: integer("resting_heart_rate"),
  bloodPressureSystolic: integer("blood_pressure_systolic"),
  bloodPressureDiastolic: integer("blood_pressure_diastolic"),
  vo2Max: real("vo2_max"),
  
  // Notes
  notes: text("notes"),
  photoUrls: text("photo_urls").array(), // progress photos
  
  // Metadata
  recordedDate: date("recorded_date").notNull(),
  recordedBy: varchar("recorded_by").references(() => users.id), // coach or self
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientExperienceLogs = pgTable("client_experience_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  workoutPlanId: varchar("workout_plan_id").references(() => workoutPlans.id, { onDelete: "set null" }),
  
  // Experience Details
  logDate: date("log_date").notNull(),
  sessionType: text("session_type"), // workout, nutrition_check, assessment, consultation
  duration: integer("duration"), // minutes
  
  // Subjective Feedback
  energyLevel: integer("energy_level"), // 1-10
  motivationLevel: integer("motivation_level"), // 1-10
  difficultyRating: integer("difficulty_rating"), // 1-10
  enjoymentRating: integer("enjoyment_rating"), // 1-10
  
  // Physical Feedback
  painLevel: integer("pain_level"), // 0-10
  painLocation: text("pain_location").array(),
  soreness: text("soreness"), // none, mild, moderate, severe
  sorenessAreas: text("soreness_areas").array(),
  
  // Performance
  performanceRating: integer("performance_rating"), // 1-10 (how well they performed)
  completionRate: integer("completion_rate"), // percentage of workout completed
  personalRecords: jsonb("personal_records"), // [{exercise: string, metric: string, value: number}]
  
  // Qualitative Feedback
  notes: text("notes"),
  challengesFaced: text("challenges_faced"),
  wins: text("wins"),
  questionsForCoach: text("questions_for_coach"),
  
  // Coach Response
  coachFeedback: text("coach_feedback"),
  coachReviewedAt: timestamp("coach_reviewed_at"),
  coachReviewedBy: varchar("coach_reviewed_by").references(() => coaches.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// N-of-1 Experiments (Personalized Client Testing)
export const nOfOneExperiments = pgTable("n_of_one_experiments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  coachId: varchar("coach_id").references(() => coaches.id, { onDelete: "set null" }),
  
  // Experiment Design
  title: text("title").notNull(),
  hypothesis: text("hypothesis").notNull(), // What are we testing?
  intervention: text("intervention").notNull(), // What's being changed?
  controlCondition: text("control_condition"), // Baseline or control state
  
  // Measurement
  primaryOutcome: text("primary_outcome").notNull(), // e.g., "sleep quality", "energy levels", "strength gains"
  secondaryOutcomes: text("secondary_outcomes").array(),
  measurementFrequency: text("measurement_frequency"), // daily, weekly, per_session
  dataPoints: jsonb("data_points"), // [{date: string, value: number, notes: string, confounders: string[]}]
  
  // Timeline
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  plannedDuration: integer("planned_duration"), // days
  
  // Analysis
  status: text("status").default('active'), // active, completed, abandoned
  results: text("results"), // Findings and conclusions
  statisticalSignificance: boolean("statistical_significance"),
  effectSize: real("effect_size"), // Quantified impact
  recommendations: text("recommendations"), // Next steps based on results
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Client Matching System
export const clientMatchingPreferences = pgTable("client_matching_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  
  // Matching Criteria
  preferredCoachGender: text("preferred_coach_gender"), // any, male, female, non-binary
  preferredSpecializations: text("preferred_specializations").array(),
  preferredMethodologies: text("preferred_methodologies").array(), // Cycle-Aware Training, N-of-1, etc.
  communicationStyle: text("communication_style"), // motivational, technical, supportive, direct
  sessionFrequency: text("session_frequency"), // daily, 2-3x_week, weekly, bi_weekly
  
  // Availability
  preferredSessionTimes: jsonb("preferred_session_times"), // {monday: [...], tuesday: [...]}
  timezone: text("timezone").default('America/New_York'),
  
  // Budget & Commitment
  budgetRange: text("budget_range"), // Under $50, $50-100, $100-200, $200+
  commitmentLevel: text("commitment_level"), // casual, moderate, serious, elite
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Body Composition Scanning System
export const bodyCompositionScans = pgTable("body_composition_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  
  // Scan Metadata
  scanDate: timestamp("scan_date").notNull().defaultNow(),
  scanMode: text("scan_mode").notNull(), // weight, height, body_composition, smart_scale, professional_upload
  deviceType: text("device_type"), // gpt4o_vision, inbody, tanita, dexa, withings, renpho, manual
  
  // Photos (multi-angle for body composition scans)
  photos: jsonb("photos"), // {front: url, side: url, back: url}
  photoMetadata: jsonb("photo_metadata"), // {lighting: 'good'|'fair'|'poor', clothing: 'tight'|'loose', background: 'clean'|'cluttered'}
  
  // Basic Metrics
  weight: real("weight"),
  weightUnit: text("weight_unit"), // kg, lbs
  height: real("height"),
  heightUnit: text("height_unit"), // cm, inches, feet
  bmi: real("bmi"),
  
  // Body Composition (from AI analysis or smart scale)
  bodyFatPercentage: real("body_fat_percentage"),
  bodyFatMass: real("body_fat_mass"), // kg or lbs
  leanBodyMass: real("lean_body_mass"), // kg or lbs
  skeletalMuscleMass: real("skeletal_muscle_mass"), // kg or lbs
  muscleMassPercentage: real("muscle_mass_percentage"),
  
  // Advanced Composition (professional scanners)
  visceralFatLevel: real("visceral_fat_level"), // 1-59 scale or area in cm²
  subcutaneousFat: real("subcutaneous_fat"),
  boneMineralDensity: real("bone_mineral_density"),
  boneMass: real("bone_mass"),
  proteinMass: real("protein_mass"),
  
  // Water Analysis
  totalBodyWater: real("total_body_water"), // liters or kg
  intracellularWater: real("intracellular_water"),
  extracellularWater: real("extracellular_water"),
  hydrationLevel: text("hydration_level"), // dehydrated, normal, over_hydrated
  waterIntakeLast24h: integer("water_intake_last_24h"), // ml from water logs
  
  // Metabolic Metrics
  basalMetabolicRate: integer("basal_metabolic_rate"), // kcal/day
  metabolicAge: integer("metabolic_age"), // years
  dailyCalorieNeed: integer("daily_calorie_need"),
  
  // Body Measurements (80+ measurements for comprehensive tracking)
  measurements: jsonb("measurements"), // {waist: {value: 32, unit: 'inches', confidence: 0.95}, hips: {...}, ...}
  
  // Common measurements expanded for quick access
  waist: real("waist"),
  hips: real("hips"),
  chest: real("chest"),
  neck: real("neck"),
  shoulders: real("shoulders"),
  leftBicep: real("left_bicep"),
  rightBicep: real("right_bicep"),
  leftForearm: real("left_forearm"),
  rightForearm: real("right_forearm"),
  leftThigh: real("left_thigh"),
  rightThigh: real("right_thigh"),
  leftCalf: real("left_calf"),
  rightCalf: real("right_calf"),
  measurementUnit: text("measurement_unit"), // inches, cm
  
  // Segmental Analysis (left vs right, upper vs lower)
  segmentalAnalysis: jsonb("segmental_analysis"), // {leftArm: {muscle: 3.2kg, fat: 0.8kg}, rightArm: {...}}
  muscleImbalance: real("muscle_imbalance_percentage"), // percentage difference left vs right
  
  // Fat Distribution (android/gynoid ratio)
  androidFat: real("android_fat"), // abdominal fat
  gynoidFat: real("gynoid_fat"), // hip/thigh fat
  androidGynoidRatio: real("android_gynoid_ratio"), // health risk indicator
  
  // AI Confidence Scores
  overallConfidence: real("overall_confidence"), // 0-1 scale
  bodyFatConfidence: real("body_fat_confidence"),
  measurementConfidence: real("measurement_confidence"),
  
  // 3D Visualization Data
  pose3DModel: jsonb("pose_3d_model"), // MediaPipe pose landmarks
  bodyModel3D: text("body_model_3d"), // base64 GLB model or URL
  heatmapOverlay: text("heatmap_overlay"), // base64 image or URL showing fat distribution
  
  // Professional Scan Upload
  professionalScanType: text("professional_scan_type"), // dexa, inbody, tanita
  professionalScanFile: text("professional_scan_file"), // PDF or image URL
  professionalScanData: jsonb("professional_scan_data"), // parsed data from uploaded scan
  
  // Quality & Validation
  scanQuality: text("scan_quality"), // excellent, good, fair, poor
  validationNotes: text("validation_notes"),
  flaggedForReview: boolean("flagged_for_review").default(false),
  reviewNotes: text("review_notes"),
  
  // Integration Links
  linkedCheckInId: varchar("linked_check_in_id").references(() => clientCheckIns.id, { onDelete: "set null" }),
  linkedBiomarkers: jsonb("linked_biomarkers"), // array of biomarker IDs measured same day
  
  // Context & Notes
  scanContext: text("scan_context"), // fasted, post_meal, morning, evening, post_workout
  userNotes: text("user_notes"),
  goals: text("goals"), // weight_loss, muscle_gain, maintenance, competition_prep
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert Schemas
export const insertCoachSchema = createInsertSchema(coaches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCoachClientRelationshipSchema = createInsertSchema(coachClientRelationships).omit({
  id: true,
  createdAt: true,
});

export const insertClientCheckInSchema = createInsertSchema(clientCheckIns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientProfileSchema = createInsertSchema(clientProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBodyMetricsHistorySchema = createInsertSchema(bodyMetricsHistory).omit({
  id: true,
  createdAt: true,
});

export const insertClientExperienceLogSchema = createInsertSchema(clientExperienceLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNOfOneExperimentSchema = createInsertSchema(nOfOneExperiments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientMatchingPreferencesSchema = createInsertSchema(clientMatchingPreferences).omit({
  id: true,
  updatedAt: true,
});

export const insertBodyCompositionScanSchema = createInsertSchema(bodyCompositionScans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Bug Reports
export const bugReports = pgTable("bug_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  email: text("email"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  stepsToReproduce: text("steps_to_reproduce"),
  expectedBehavior: text("expected_behavior"),
  actualBehavior: text("actual_behavior"),
  severity: text("severity").notNull(), // critical, high, medium, low
  category: text("category"), // bug, feature_request, general_feedback
  
  // Auto-captured environment details
  browserInfo: text("browser_info"),
  deviceInfo: text("device_info"),
  osInfo: text("os_info"),
  screenResolution: text("screen_resolution"),
  url: text("url"), // page where bug occurred
  
  // Status tracking
  status: text("status").default('pending'), // pending, reviewing, resolved, dismissed
  
  // Admin notes
  adminNotes: text("admin_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBugReportSchema = createInsertSchema(bugReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// AI-Powered Summaries
export const weeklySummaries = pgTable("weekly_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  
  // Time period
  weekStart: date("week_start").notNull(),
  weekEnd: date("week_end").notNull(),
  
  // Summary type
  summaryType: text("summary_type").notNull(), // weekly_progress, health_insights, monthly_review
  
  // AI-generated content
  content: text("content").notNull(), // Main summary text
  insights: jsonb("insights"), // Structured insights (trends, achievements, recommendations)
  
  // Metrics analyzed
  workoutsCompleted: integer("workouts_completed"),
  totalCaloriesBurned: integer("total_calories_burned"),
  averageRecoveryScore: real("average_recovery_score"),
  averageHRV: real("average_hrv"),
  averageRestingHR: real("average_resting_hr"),
  mealLogsCount: integer("meal_logs_count"),
  averageDailyCalories: integer("average_daily_calories"),
  
  // Highlights
  achievements: text("achievements").array(),
  areasForImprovement: text("areas_for_improvement").array(),
  recommendations: text("recommendations").array(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertWeeklySummarySchema = createInsertSchema(weeklySummaries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// PDF Annotations
export const pdfAnnotations = pgTable("pdf_annotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  
  // Reference to source document
  documentType: text("document_type").notNull(), // workout_plan, meal_plan, custom
  documentId: varchar("document_id"), // ID of workout plan or meal plan
  documentTitle: text("document_title"),
  
  // Annotation data
  annotations: jsonb("annotations").notNull(), // Array of annotation objects with type, coordinates, color, text
  
  // Metadata
  pageNumber: integer("page_number"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPdfAnnotationSchema = createInsertSchema(pdfAnnotations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type InsertCoach = z.infer<typeof insertCoachSchema>;
export type Coach = typeof coaches.$inferSelect;

export type InsertCoachClientRelationship = z.infer<typeof insertCoachClientRelationshipSchema>;
export type CoachClientRelationship = typeof coachClientRelationships.$inferSelect;

export type InsertClientCheckIn = z.infer<typeof insertClientCheckInSchema>;
export type ClientCheckIn = typeof clientCheckIns.$inferSelect;

export type InsertClientProfile = z.infer<typeof insertClientProfileSchema>;
export type ClientProfile = typeof clientProfiles.$inferSelect;

export type InsertBodyMetricsHistory = z.infer<typeof insertBodyMetricsHistorySchema>;
export type BodyMetricsHistory = typeof bodyMetricsHistory.$inferSelect;

export type InsertClientExperienceLog = z.infer<typeof insertClientExperienceLogSchema>;
export type ClientExperienceLog = typeof clientExperienceLogs.$inferSelect;

export type InsertNOfOneExperiment = z.infer<typeof insertNOfOneExperimentSchema>;
export type NOfOneExperiment = typeof nOfOneExperiments.$inferSelect;

export type InsertClientMatchingPreferences = z.infer<typeof insertClientMatchingPreferencesSchema>;
export type ClientMatchingPreferences = typeof clientMatchingPreferences.$inferSelect;

// Types
export type InsertTokenConfig = z.infer<typeof insertTokenConfigSchema>;
export type TokenConfig = typeof tokenConfig.$inferSelect;

export type InsertTokenBalance = z.infer<typeof insertTokenBalanceSchema>;
export type TokenBalance = typeof tokenBalances.$inferSelect;

export type InsertTokenTransaction = z.infer<typeof insertTokenTransactionSchema>;
export type TokenTransaction = typeof tokenTransactions.$inferSelect;

export type InsertRewardConfig = z.infer<typeof insertRewardConfigSchema>;
export type RewardConfig = typeof rewardConfig.$inferSelect;

export type InsertRewardItem = z.infer<typeof insertRewardItemSchema>;
export type RewardItem = typeof rewardItems.$inferSelect;

export type InsertUserRedemption = z.infer<typeof insertUserRedemptionSchema>;
export type UserRedemption = typeof userRedemptions.$inferSelect;

export type InsertExternalWallet = z.infer<typeof insertExternalWalletSchema>;
export type ExternalWallet = typeof externalWallets.$inferSelect;

export type InsertProcessedDeposit = z.infer<typeof insertProcessedDepositSchema>;
export type ProcessedDeposit = typeof processedDeposits.$inferSelect;

export type InsertBodyCompositionScan = z.infer<typeof insertBodyCompositionScanSchema>;
export type BodyCompositionScan = typeof bodyCompositionScans.$inferSelect;

export type InsertBugReport = z.infer<typeof insertBugReportSchema>;
export type BugReport = typeof bugReports.$inferSelect;

export type InsertWeeklySummary = z.infer<typeof insertWeeklySummarySchema>;
export type WeeklySummary = typeof weeklySummaries.$inferSelect;

export type InsertPdfAnnotation = z.infer<typeof insertPdfAnnotationSchema>;
export type PdfAnnotation = typeof pdfAnnotations.$inferSelect;
