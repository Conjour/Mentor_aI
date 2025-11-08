import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { users, workoutSessions, whoopRecovery, workoutPlans, calendarEvents, foodLogs, healthMetrics, moodLogs, weeklySummaries } from "@shared/schema";
import { eq, and, sql, desc } from "drizzle-orm";
import { insertUserSchema, insertHealthMetricsSchema, insertNutritionPlanSchema, insertFoodLogSchema, insertSupplementLogSchema, insertChallengeSchema, insertTaskSchema, insertReflectionSchema, insertWaterLogSchema, insertStepsLogSchema, insertNutritionistConversationSchema, insertNutritionistMessageSchema, insertWorkoutPlanSchema, insertExercisePerformanceSchema, insertWorkoutSessionSchema, insertNonNegotiableSchema, insertNonNegotiableCompletionSchema, insertNoteSchema, insertTemplateSchema, insertHabitSchema, insertHabitLogSchema, insertReminderSchema, insertMoodEnergyLogSchema, insertMenstrualCycleSchema, insertCalendarEventSchema, insertPantryItemSchema, insertFridgeItemSchema, insertGroceryListItemSchema, insertWellnessTipSchema, insertPersonalExperimentSchema, insertExperimentLogSchema, insertRecipeSchema, insertRecipeIngredientSchema, insertRecipeInstructionSchema, insertRunningCircuitSchema, insertRunningCircuitLogSchema, insertSavedTrailSchema, insertMoodLogSchema, insertCoachSchema, insertCoachClientRelationshipSchema, insertClientCheckInSchema, insertClientProfileSchema, insertBodyMetricsHistorySchema, insertClientExperienceLogSchema, insertContentReportSchema, insertBugReportSchema } from "@shared/schema";
import { aiWorkoutProgramSchema, aiMealPlanSchema, aiProgressSummarySchema } from "@shared/ai-schemas";
import { z } from "zod";
import OpenAI from "openai";
import Stripe from "stripe";
import { requireAuth, validateUserAccess, type AuthRequest } from "./auth";
import rateLimit from "express-rate-limit";
import multer from "multer";
import { checkAndUpdateChallenges } from "./challenge-service";
import { setupPushNotificationRoutes } from "./push-notifications";
import { format } from "date-fns";
import { setupAuth } from "./replitAuth";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const stripeSecretKey = process.env.TESTING_STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: "2024-12-18.acacia",
}) : null;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Too many authentication attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: { error: "Too many password reset attempts. Please try again in 1 hour." },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests. Please slow down." },
  standardHeaders: true,
  legacyHeaders: false,
});

function validatePassword(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long" };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: "Password must contain at least one uppercase letter" };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: "Password must contain at least one lowercase letter" };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: "Password must contain at least one number" };
  }
  return { valid: true };
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Setup OAuth authentication (Replit Auth)
  await setupAuth(app);
  
  // Get current user endpoint (for OAuth and cookie-based auth)
  app.get("/api/me", async (req, res) => {
    try {
      const userId = req.cookies?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });
  
  // Check username availability
  app.get("/api/check-username/:username", async (req, res) => {
    try {
      const { username } = req.params;
      
      if (!username || username.length < 3) {
        return res.json({ available: false, error: "Username must be at least 3 characters" });
      }
      
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.json({ available: false, error: "Username can only contain letters, numbers, and underscores" });
      }
      
      const existing = await storage.getUserByUsername(username);
      res.json({ available: !existing });
    } catch (error) {
      console.error('Check username error:', error);
      res.status(500).json({ error: "Failed to check username" });
    }
  });
  
  // Set username for OAuth users
  app.post("/api/users/:userId/username", async (req, res) => {
    try {
      const userId = req.cookies?.userId;
      const { userId: paramUserId } = req.params;
      const { username } = setUsernameSchema.parse(req.body);
      
      if (!userId || userId !== paramUserId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ error: "Username already taken" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (user.username) {
        return res.status(400).json({ error: "Username already set" });
      }
      
      await storage.updateUserUsername(userId, username);
      
      res.json({ success: true, username });
    } catch (error) {
      console.error('Set username error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to set username" });
    }
  });
  
  // Auth validation schemas
  const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    email: z.string().email("Invalid email address"),
  });

  const loginSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
  });

  const resetPasswordSchema = z.object({
    username: z.string().min(1, "Username is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
  });

  const setUsernameSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  });

  const verifyEmailSchema = z.object({
    token: z.string().min(1, "Verification token is required"),
  });
  
  // Auth routes
  app.post("/api/register", authLimiter, async (req, res) => {
    try {
      const { username, password, email } = registerSchema.parse(req.body);
      
      const passwordCheck = validatePassword(password);
      if (!passwordCheck.valid) {
        return res.status(400).json({ error: passwordCheck.error });
      }
      
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ error: "Username already exists" });
      }
      
      const user = await storage.createUser({ username, password });
      
      await storage.updateUserEmail(user.id, email);
      
      const verificationToken = await storage.createVerificationToken(user.id);
      
      const { sendVerificationEmail } = await import('./emailService');
      await sendVerificationEmail(email, username, verificationToken, req.hostname);
      
      res.cookie('userId', user.id, { 
        httpOnly: true, 
        secure: true,
        sameSite: 'none',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });
      
      res.json({ 
        id: user.id, 
        username: user.username,
        email: email,
        emailVerified: false,
        message: "Registration successful. Please check your email to verify your account."
      });
    } catch (error) {
      console.error('Registration error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/login", authLimiter, async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const isValid = await storage.verifyPassword(user, password);
      
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      res.cookie('userId', user.id, { 
        httpOnly: true, 
        secure: true,
        sameSite: 'none',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });
      
      res.json({ 
        id: user.id, 
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified
      });
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/logout", (req, res) => {
    res.clearCookie('userId', { 
      httpOnly: true, 
      secure: true,
      sameSite: 'none'
    });
    res.json({ success: true });
  });

  app.post("/api/auth/reset-password", passwordResetLimiter, async (req, res) => {
    try {
      const { username, newPassword } = resetPasswordSchema.parse(req.body);

      const passwordCheck = validatePassword(newPassword);
      if (!passwordCheck.valid) {
        return res.status(400).json({ error: passwordCheck.error });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Hash the new password
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update the password in the database
      await db.update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, user.id));

      res.json({ success: true, message: "Password reset successfully" });
    } catch (error) {
      console.error("Password reset error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  app.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = verifyEmailSchema.parse(req.query);
      
      const user = await storage.verifyEmailToken(token);
      
      if (!user) {
        return res.status(400).json({ error: "Invalid or expired verification token" });
      }
      
      res.json({ 
        success: true, 
        message: "Email verified successfully",
        user: { id: user.id, username: user.username, emailVerified: user.emailVerified }
      });
    } catch (error) {
      console.error("Email verification error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to verify email" });
    }
  });

  app.post("/api/auth/resend-verification", authLimiter, async (req: AuthRequest, res) => {
    try {
      const userId = req.cookies?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (user.emailVerified) {
        return res.status(400).json({ error: "Email already verified" });
      }
      
      if (!user.email) {
        return res.status(400).json({ error: "No email address on file" });
      }
      
      const verificationToken = await storage.createVerificationToken(user.id);
      
      const { sendVerificationEmail } = await import('./emailService');
      await sendVerificationEmail(user.email, user.username || 'User', verificationToken, req.hostname);
      
      res.json({ success: true, message: "Verification email sent" });
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ error: "Failed to resend verification email" });
    }
  });

  // Stripe Subscription Routes
  app.post("/api/subscribe", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      const userId = req.userId!;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if user already has active subscription
      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        if (subscription.status === 'active') {
          return res.json({
            clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
            subscriptionId: subscription.id,
            alreadySubscribed: true
          });
        }
      }

      // Create or get Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          metadata: { userId: user.id, username: user.username }
        });
        customerId = customer.id;
      }

      // Create subscription (Premium tier - $9.99/month)
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'MentoraI Premium',
              description: 'Unlock advanced AI coaching, unlimited analytics, and exclusive features'
            },
            recurring: {
              interval: 'month'
            },
            unit_amount: 999, // $9.99
          }
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with Stripe IDs
      await storage.updateUserStripeInfo(userId, customerId, subscription.id);

      res.json({
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
        subscriptionId: subscription.id,
      });
    } catch (error: any) {
      console.error("Stripe subscription error:", error);
      res.status(500).json({ error: error.message || "Failed to create subscription" });
    }
  });

  app.get("/api/subscription", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.stripeSubscriptionId || !stripe) {
        return res.json({
          subscribed: false,
          tier: user.subscriptionTier || 'free',
          status: null
        });
      }

      const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);

      return res.json({
        subscribed: subscription.status === 'active',
        tier: subscription.status === 'active' ? 'premium' : 'free',
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end
      });
    } catch (error: any) {
      console.error("Stripe subscription fetch error:", error);
      res.status(500).json({ error: "Failed to fetch subscription" });
    }
  });

  app.post("/api/subscription/cancel", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      const userId = req.userId!;
      const user = await storage.getUser(userId);
      if (!user || !user.stripeSubscriptionId) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      // Cancel at period end (user retains access until current period expires)
      const subscription = await stripe.subscriptions.update(user.stripeSubscriptionId, {
        cancel_at_period_end: true
      });

      await storage.updateUserSubscription(userId, 'free', subscription.status);

      res.json({
        success: true,
        message: "Subscription will cancel at period end",
        currentPeriodEnd: subscription.current_period_end
      });
    } catch (error: any) {
      console.error("Stripe cancel subscription error:", error);
      res.status(500).json({ error: "Failed to cancel subscription" });
    }
  });

  app.post("/api/subscription/portal", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      const userId = req.userId!;
      const user = await storage.getUser(userId);
      if (!user || !user.stripeCustomerId) {
        return res.status(404).json({ error: "No Stripe customer found" });
      }

      // Create portal session for managing subscription
      const session = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${req.headers.origin || 'http://localhost:5000'}/subscription`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe portal error:", error);
      res.status(500).json({ error: "Failed to create portal session" });
    }
  });

  // WebAuthn Registration
  app.post("/api/webauthn/register-options", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const existingCredentials = await storage.getUserWebAuthnCredentials(userId);
      
      const { generateRegistrationOptions, rpName, rpID } = await import('./webauthn');
      
      const options = await generateRegistrationOptions({
        rpName,
        rpID,
        userID: userId,
        userName: user.username,
        attestationType: 'none',
        excludeCredentials: existingCredentials.map(cred => ({
          id: Buffer.from(cred.credentialId, 'base64'),
          type: 'public-key',
          transports: ['internal', 'hybrid'],
        })),
        authenticatorSelection: {
          residentKey: 'preferred',
          userVerification: 'preferred',
        },
      });

      req.session = req.session || {};
      req.session.challenge = options.challenge;
      
      res.json(options);
    } catch (error) {
      console.error("WebAuthn registration options error:", error);
      res.status(500).json({ error: "Failed to generate registration options" });
    }
  });

  app.post("/api/webauthn/register-verify", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const { credential, deviceName } = req.body;
      const expectedChallenge = req.session?.challenge;

      if (!expectedChallenge) {
        return res.status(400).json({ error: "No challenge found in session" });
      }

      const { verifyRegistrationResponse, rpID, origin } = await import('./webauthn');
      
      const verification = await verifyRegistrationResponse({
        response: credential,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
      });

      if (!verification.verified || !verification.registrationInfo) {
        return res.status(400).json({ error: "Verification failed" });
      }

      const { credentialPublicKey, credentialID, counter } = verification.registrationInfo;

      await storage.createWebAuthnCredential({
        userId,
        credentialId: Buffer.from(credentialID).toString('base64'),
        publicKey: Buffer.from(credentialPublicKey).toString('base64'),
        counter,
        deviceName: deviceName || 'Unknown Device',
      });

      if (req.session) {
        delete req.session.challenge;
      }
      
      res.json({ verified: true });
    } catch (error) {
      console.error("WebAuthn registration verify error:", error);
      res.status(500).json({ error: "Failed to verify registration" });
    }
  });

  // WebAuthn Authentication
  app.post("/api/webauthn/auth-options", async (req, res) => {
    try {
      const { username } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const credentials = await storage.getUserWebAuthnCredentials(user.id);
      
      if (credentials.length === 0) {
        return res.status(400).json({ error: "No biometric credentials found. Please set up biometric login first." });
      }

      const { generateAuthenticationOptions, rpID } = await import('./webauthn');
      
      const options = await generateAuthenticationOptions({
        rpID,
        allowCredentials: credentials.map(cred => ({
          id: Buffer.from(cred.credentialId, 'base64'),
          type: 'public-key',
          transports: ['internal', 'hybrid'],
        })),
        userVerification: 'preferred',
      });

      req.session = req.session || {};
      req.session.challenge = options.challenge;
      req.session.userId = user.id;
      
      res.json(options);
    } catch (error) {
      console.error("WebAuthn auth options error:", error);
      res.status(500).json({ error: "Failed to generate authentication options" });
    }
  });

  app.post("/api/webauthn/auth-verify", async (req, res) => {
    try {
      const { credential } = req.body;
      const expectedChallenge = req.session?.challenge;
      const userId = req.session?.userId;

      if (!expectedChallenge || !userId) {
        return res.status(400).json({ error: "No challenge or user found in session" });
      }

      const credentialId = Buffer.from(credential.rawId, 'base64').toString('base64');
      const storedCredential = await storage.getWebAuthnCredential(credentialId);

      if (!storedCredential || storedCredential.userId !== userId) {
        return res.status(400).json({ error: "Invalid credential" });
      }

      const { verifyAuthenticationResponse, rpID, origin } = await import('./webauthn');
      
      const verification = await verifyAuthenticationResponse({
        response: credential,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        authenticator: {
          credentialID: Buffer.from(storedCredential.credentialId, 'base64'),
          credentialPublicKey: Buffer.from(storedCredential.publicKey, 'base64'),
          counter: storedCredential.counter || 0,
        },
      });

      if (!verification.verified) {
        return res.status(400).json({ error: "Verification failed" });
      }

      await storage.updateWebAuthnCounter(storedCredential.credentialId, verification.authenticationInfo.newCounter);

      const user = await storage.getUser(userId);
      
      res.cookie('userId', userId, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });

      delete req.session.challenge;
      delete req.session.userId;
      
      res.json({ id: user?.id, username: user?.username });
    } catch (error) {
      console.error("WebAuthn auth verify error:", error);
      res.status(500).json({ error: "Failed to verify authentication" });
    }
  });

  // Get user's WebAuthn credentials
  app.get("/api/users/:userId/webauthn-credentials", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const credentials = await storage.getUserWebAuthnCredentials(req.params.userId);
    res.json(credentials.map(c => ({ id: c.id, deviceName: c.deviceName, createdAt: c.createdAt })));
  });

  // Delete WebAuthn credential
  app.delete("/api/users/:userId/webauthn-credentials/:credentialId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteWebAuthnCredential(req.params.credentialId);
    res.json({ success: true });
  });

  // Health Metrics routes
  app.get("/api/users/:userId/health-metrics", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const metrics = await storage.getHealthMetrics(req.params.userId);
    res.json(metrics || null);
  });

  app.put("/api/users/:userId/health-metrics", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertHealthMetricsSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const metrics = await storage.upsertHealthMetrics(data);
      res.json(metrics);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // User Preferences routes
  app.get("/api/users/:userId/preferences", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const preferences = await storage.getUserPreferences(req.params.userId);
    res.json(preferences || null);
  });

  app.put("/api/users/:userId/preferences", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { insertUserPreferencesSchema } = await import("@shared/schema");
      const data = insertUserPreferencesSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const preferences = await storage.upsertUserPreferences(data);
      res.json(preferences);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/preferences", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const currentPreferences = await storage.getUserPreferences(req.params.userId);
      const { insertUserPreferencesSchema } = await import("@shared/schema");
      const data = insertUserPreferencesSchema.parse({
        ...currentPreferences,
        ...req.body,
        userId: req.params.userId
      });
      const preferences = await storage.upsertUserPreferences(data);
      res.json(preferences);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Calendar Event routes
  app.get("/api/users/:userId/calendar-events", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate || typeof startDate !== 'string' || typeof endDate !== 'string') {
      return res.status(400).json({ error: "startDate and endDate query parameters are required" });
    }
    const events = await storage.getCalendarEvents(req.params.userId, startDate, endDate);
    res.json(events);
  });

  app.post("/api/users/:userId/calendar-events/seed-holidays", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const holidays = [
      { title: "New Year's Day", date: "2025-01-01", description: "Federal Holiday" },
      { title: "Martin Luther King Jr. Day", date: "2025-01-20", description: "Federal Holiday" },
      { title: "Presidents' Day", date: "2025-02-17", description: "Federal Holiday" },
      { title: "Memorial Day", date: "2025-05-26", description: "Federal Holiday" },
      { title: "Juneteenth", date: "2025-06-19", description: "Federal Holiday" },
      { title: "Independence Day", date: "2025-07-04", description: "Federal Holiday" },
      { title: "Labor Day", date: "2025-09-01", description: "Federal Holiday" },
      { title: "Columbus Day", date: "2025-10-13", description: "Federal Holiday" },
      { title: "Veterans Day", date: "2025-11-11", description: "Federal Holiday" },
      { title: "Thanksgiving Day", date: "2025-11-27", description: "Federal Holiday" },
      { title: "Christmas Day", date: "2025-12-25", description: "Federal Holiday" },
    ];

    const createdEvents = [];
    for (const holiday of holidays) {
      const event = await storage.createCalendarEvent({
        userId: req.params.userId,
        title: holiday.title,
        description: holiday.description,
        date: holiday.date,
        eventType: "other",
        color: "#EF4444",
        notes: "US Federal Holiday",
      });
      createdEvents.push(event);
    }

    res.json({ success: true, count: createdEvents.length, events: createdEvents });
  });

  app.get("/api/users/:userId/calendar-events/:eventId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const event = await storage.getCalendarEvent(req.params.eventId, req.params.userId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json(event);
  });

  app.post("/api/users/:userId/calendar-events", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertCalendarEventSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const event = await storage.createCalendarEvent(data);
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.put("/api/users/:userId/calendar-events/:eventId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertCalendarEventSchema.partial().parse(req.body);
      const event = await storage.updateCalendarEvent(req.params.eventId, req.params.userId, data);
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/calendar-events/:eventId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteCalendarEvent(req.params.eventId, req.params.userId);
    res.json({ success: true });
  });

  app.post("/api/users/:userId/workout-plans/schedule-program", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const { programName, startDate, restDays = [] } = req.body;

      if (!programName || !startDate) {
        return res.status(400).json({ error: "Program name and start date are required" });
      }

      // Fetch all workout plans for the user
      const allPlans = await storage.getWorkoutPlans(userId);
      
      // Filter plans that belong to this program
      const programPlans = allPlans.filter(plan => {
        const title = (plan as any).title || plan.focus || '';
        const dayMatch = title.match(/^(.+)\s+-\s+Day\s+\d+/i);
        const otherMatch = title.match(/^(.+)\s+-\s+([A-Z][A-Za-z\s]+(?:Protocol|Session|Cardio))/i);
        const planProgramName = (dayMatch ? dayMatch[1] : (otherMatch ? otherMatch[1] : title)).trim();
        return planProgramName === programName;
      });

      if (programPlans.length === 0) {
        return res.status(404).json({ error: "No workout plans found for this program" });
      }

      // Sort plans by day number
      const sortedPlans = [...programPlans].sort((a, b) => {
        const titleA = (a as any).title || a.focus || '';
        const titleB = (b as any).title || b.focus || '';
        const dayMatchA = titleA.match(/Day\s*(\d+)(?!\d)/i);
        const dayMatchB = titleB.match(/Day\s*(\d+)(?!\d)/i);
        const dayA = dayMatchA ? parseInt(dayMatchA[1]) : 0;
        const dayB = dayMatchB ? parseInt(dayMatchB[1]) : 0;
        return dayA - dayB;
      });

      // Validate restDays array
      if (!Array.isArray(restDays) || restDays.some(day => typeof day !== 'number' || day < 0 || day > 6)) {
        return res.status(400).json({ error: "Rest days must be an array of integers 0-6" });
      }

      // Helper function to find next available workout day (skipping rest days)
      const findNextWorkoutDate = (lastDate: Date): string => {
        const newDate = new Date(lastDate);
        
        // Move to next day and keep moving until we find a non-rest day
        do {
          newDate.setDate(newDate.getDate() + 1);
        } while (restDays.includes(newDate.getDay()));
        
        return newDate.toISOString().split('T')[0];
      };

      // Schedule each workout, skipping rest days
      const createdEvents = [];
      let currentDate = new Date(startDate);
      
      for (let i = 0; i < sortedPlans.length; i++) {
        const plan = sortedPlans[i];
        const title = (plan as any).title || plan.focus || '';
        
        // Calculate the date for this workout, accounting for rest days
        let workoutDate: string;
        if (i === 0) {
          // First workout on start date
          workoutDate = startDate;
        } else {
          // Find next available workout day after previous workout
          workoutDate = findNextWorkoutDate(currentDate);
          currentDate = new Date(workoutDate);
        }

        // Create calendar event
        const eventData = {
          userId,
          title: title,
          description: `${plan.focus || ''} - ${plan.difficulty || ''} difficulty`,
          eventType: 'workout' as const,
          date: workoutDate,
          startTime: null,
          endTime: null,
          color: '#10b981', // Green for workouts
          completed: false,
          notes: `Duration: ${plan.totalDuration || 0} mins`,
          workoutPlanId: plan.id
        };

        const event = await storage.createCalendarEvent(eventData);
        createdEvents.push(event);
      }

      res.json({ 
        success: true, 
        count: createdEvents.length, 
        events: createdEvents 
      });
    } catch (error) {
      console.error('Error scheduling workout program:', error);
      res.status(500).json({ error: "Failed to schedule workout program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/:planId/schedule", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { planId, userId } = req.params;
      const { startDate, startTime, endTime } = req.body;

      if (!startDate) {
        return res.status(400).json({ error: "Start date is required" });
      }

      // Fetch the workout plan
      const workoutPlan = await storage.getWorkoutPlan(planId, userId);
      if (!workoutPlan) {
        return res.status(404).json({ error: "Workout plan not found" });
      }

      // Determine if this is part of a multi-day program by checking for day numbers in title
      const title = workoutPlan.title || '';
      const dayMatch = title.match(/Day\s*(\d+)(?!\d)/i);
      
      let eventDate = startDate;
      
      if (dayMatch) {
        // Multi-day program - offset date based on day number
        const dayNumber = parseInt(dayMatch[1]);
        const dateObj = new Date(startDate);
        dateObj.setDate(dateObj.getDate() + (dayNumber - 1));
        eventDate = dateObj.toISOString().split('T')[0];
      }

      // Create calendar event
      const eventData = {
        userId,
        title: title,
        description: `${workoutPlan.focus || ''} - ${workoutPlan.difficulty || ''} difficulty`,
        eventType: 'workout' as const,
        date: eventDate,
        startTime: startTime || '09:00',
        endTime: endTime || '10:30',
        color: '#10b981', // Green for workouts
        completed: false,
        notes: `Duration: ${workoutPlan.totalDuration || 0} mins`,
        workoutPlanId: planId
      };

      const event = await storage.createCalendarEvent(eventData);

      res.json({ 
        success: true, 
        count: 1, 
        events: [event] 
      });
    } catch (error) {
      console.error('Error scheduling workout:', error);
      res.status(500).json({ error: "Failed to schedule workout" });
    }
  });

  // Pantry Item routes
  app.get("/api/users/:userId/pantry-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const items = await storage.getPantryItems(req.params.userId);
    res.json(items);
  });

  app.post("/api/users/:userId/pantry-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertPantryItemSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const item = await storage.createPantryItem(data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.put("/api/users/:userId/pantry-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertPantryItemSchema.partial().parse(req.body);
      const item = await storage.updatePantryItem(req.params.itemId, req.params.userId, data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/pantry-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deletePantryItem(req.params.itemId, req.params.userId);
    res.json({ success: true });
  });

  // Fridge Item routes
  app.get("/api/users/:userId/fridge-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const items = await storage.getFridgeItems(req.params.userId);
    res.json(items);
  });

  app.post("/api/users/:userId/fridge-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFridgeItemSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const item = await storage.createFridgeItem(data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.put("/api/users/:userId/fridge-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFridgeItemSchema.partial().parse(req.body);
      const item = await storage.updateFridgeItem(req.params.itemId, req.params.userId, data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/fridge-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteFridgeItem(req.params.itemId, req.params.userId);
    res.json({ success: true });
  });

  // Grocery List Item routes
  app.get("/api/users/:userId/grocery-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const items = await storage.getGroceryListItems(req.params.userId);
    res.json(items);
  });

  app.post("/api/users/:userId/grocery-items", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertGroceryListItemSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const item = await storage.createGroceryListItem(data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.put("/api/users/:userId/grocery-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertGroceryListItemSchema.partial().parse(req.body);
      const item = await storage.updateGroceryListItem(req.params.itemId, req.params.userId, data);
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/grocery-items/:itemId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteGroceryListItem(req.params.itemId, req.params.userId);
    res.json({ success: true });
  });

  // AI Pantry/Fridge Scanner Route
  const upload = multer({ storage: multer.memoryStorage() });
  
  app.post("/api/users/:userId/scan-pantry", requireAuth, validateUserAccess, upload.single('image'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const targetType = req.body.targetType || 'pantry';
      const base64Image = req.file.buffer.toString('base64');
      const imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this ${targetType} image and identify all food items visible. For each item, provide:
- name: The item name
- quantity: Estimated quantity (number)
- unit: Unit of measurement (pieces, bottles, cans, boxes, lbs, oz, etc.)
- category: Food category (Dairy, Grains, Canned Goods, Condiments, Beverages, Produce, Snacks, etc.)
- confidence: Your confidence level (high, medium, low)

Return ONLY a valid JSON array with no additional text. Example format:
[
  {"name": "Milk", "quantity": 1, "unit": "gallon", "category": "Dairy", "confidence": "high"},
  {"name": "Bread", "quantity": 2, "unit": "loaves", "category": "Grains", "confidence": "high"}
]`
              },
              {
                type: "image_url",
                image_url: { url: imageUrl }
              }
            ]
          }
        ],
        max_tokens: 1000,
      });

      const responseText = completion.choices[0].message.content?.trim() || '[]';
      
      // Extract JSON from response (in case AI adds extra text)
      let items = [];
      try {
        // Try to parse as direct JSON
        items = JSON.parse(responseText);
      } catch {
        // Try to extract JSON array from response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          items = JSON.parse(jsonMatch[0]);
        }
      }

      res.json({ items });
    } catch (error) {
      console.error('AI pantry scan error:', error);
      res.status(500).json({ error: "Failed to process image" });
    }
  });

  // BMI Scanner Route (Legacy - supports single measurement)
  app.post("/api/users/:userId/scan-bmi", requireAuth, validateUserAccess, upload.single('image'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const scanType = req.body.scanType || 'weight';
      const base64Image = req.file.buffer.toString('base64');
      const imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image and extract the ${scanType} measurement shown.
                
This is a ${scanType === 'weight' ? 'digital scale display or weight measurement' : 'height measurement from a measuring tape or ruler'}.

Read the number carefully and return ONLY a JSON object with the following format:
{
  "value": <number>,
  "unit": "<unit>",
  "confidence": "high|medium|low"
}

For weight, units could be: kg, lbs, pounds
For height, units could be: cm, inches, in, feet

Return ONLY the JSON object, no additional text.`
              },
              {
                type: "image_url",
                image_url: { url: imageUrl }
              }
            ]
          }
        ],
        max_tokens: 500,
      });

      const responseText = completion.choices[0].message.content?.trim() || '{}';
      
      let result: any = {};
      try {
        result = JSON.parse(responseText);
      } catch {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          result = JSON.parse(jsonMatch[0]);
        }
      }

      res.json(result);
    } catch (error) {
      console.error('BMI scan error:', error);
      res.status(500).json({ error: "Failed to process measurement image" });
    }
  });

  // Enhanced Body Composition Scanner - Multi-photo AI analysis
  app.post("/api/users/:userId/body-composition-scan", requireAuth, validateUserAccess, upload.fields([
    { name: 'front', maxCount: 1 },
    { name: 'side', maxCount: 1 },
    { name: 'back', maxCount: 1 }
  ]), async (req: AuthRequest, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      if (!files || (!files.front && !files.side && !files.back)) {
        return res.status(400).json({ error: "At least one photo is required" });
      }

      const scanMode = req.body.scanMode || 'body_composition';
      const gender = req.body.gender || 'unknown';
      const age = req.body.age ? parseInt(req.body.age) : null;
      const height = req.body.height ? parseFloat(req.body.height) : null;
      const weight = req.body.weight ? parseFloat(req.body.weight) : null;
      const weightUnit = req.body.weightUnit || 'kg';
      const heightUnit = req.body.heightUnit || 'cm';

      // Convert images to base64
      const images: any = {};
      if (files.front) {
        images.front = `data:${files.front[0].mimetype};base64,${files.front[0].buffer.toString('base64')}`;
      }
      if (files.side) {
        images.side = `data:${files.side[0].mimetype};base64,${files.side[0].buffer.toString('base64')}`;
      }
      if (files.back) {
        images.back = `data:${files.back[0].mimetype};base64,${files.back[0].buffer.toString('base64')}`;
      }

      // Build comprehensive body composition analysis prompt
      const analysisPrompt = `You are a professional body composition analyzer. Analyze the provided body photos and estimate comprehensive body composition metrics.

CONTEXT:
- Gender: ${gender}
- Age: ${age || 'unknown'}
- Height: ${height ? height + ' cm' : 'unknown'}
- Weight: ${weight ? weight + ' kg' : 'unknown'}
- Photos provided: ${Object.keys(images).join(', ')}

TASK: Provide detailed body composition estimates based on visual analysis.

Return ONLY a JSON object with this exact structure:
{
  "bodyFatPercentage": <number between 5-50>,
  "leanMassKg": <number>,
  "fatMassKg": <number>,
  "muscleMassKg": <number>,
  "visceralFatLevel": <number 1-20>,
  "bmi": <number>,
  "measurements": {
    "chest": <number in cm>,
    "waist": <number in cm>,
    "hips": <number in cm>,
    "leftArm": <number in cm>,
    "rightArm": <number in cm>,
    "leftThigh": <number in cm>,
    "rightThigh": <number in cm>,
    "leftCalf": <number in cm>,
    "rightCalf": <number in cm>,
    "shoulders": <number in cm>,
    "neck": <number in cm>
  },
  "confidence": "high|medium|low",
  "notes": "Brief analysis notes about body composition, posture, muscle definition, visible fat distribution",
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"]
}

Use professional knowledge of body composition, muscle definition visibility, and fat distribution patterns to make accurate estimates. Be conservative with estimates when confidence is lower.`;

      // Prepare messages with all available images
      const content: any[] = [{ type: "text", text: analysisPrompt }];
      
      if (images.front) {
        content.push({ type: "image_url", image_url: { url: images.front } });
      }
      if (images.side) {
        content.push({ type: "image_url", image_url: { url: images.side } });
      }
      if (images.back) {
        content.push({ type: "image_url", image_url: { url: images.back } });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: content
          }
        ],
        max_tokens: 2000,
      });

      const responseText = completion.choices[0].message.content?.trim() || '{}';
      
      let analysis: any = {};
      try {
        analysis = JSON.parse(responseText);
      } catch {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          analysis = JSON.parse(jsonMatch[0]);
        }
      }

      // Store photos as base64 in database
      const photoUrls: any = {};
      if (files.front) {
        photoUrls.front = images.front;
      }
      if (files.side) {
        photoUrls.side = images.side;
      }
      if (files.back) {
        photoUrls.back = images.back;
      }

      // Create body composition scan record
      const scanData = {
        userId: req.params.userId,
        scanMode: scanMode,
        scanDate: new Date(),
        photos: photoUrls,
        weight: weight,
        weightUnit: weightUnit,
        height: height,
        heightUnit: heightUnit,
        bodyFatPercentage: analysis.bodyFatPercentage || null,
        leanMassKg: analysis.leanMassKg || null,
        fatMassKg: analysis.fatMassKg || null,
        muscleMassKg: analysis.muscleMassKg || null,
        visceralFatLevel: analysis.visceralFatLevel || null,
        bmi: analysis.bmi || (weight && height ? weight / ((height / 100) ** 2) : null),
        measurements: analysis.measurements || {},
        confidence: analysis.confidence || 'medium',
        analysisNotes: analysis.notes || '',
        metadata: {
          gender: gender,
          age: age,
          recommendations: analysis.recommendations || []
        }
      };

      const scan = await storage.createBodyCompositionScan(scanData);

      res.json({
        scan: scan,
        analysis: analysis
      });
    } catch (error) {
      console.error('Body composition scan error:', error);
      res.status(500).json({ error: "Failed to process body composition scan" });
    }
  });

  // Get body composition scans for a user
  app.get("/api/users/:userId/body-composition-scans", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const scanMode = req.query.scanMode as string | undefined;

      let scans;
      if (scanMode) {
        scans = await storage.getBodyCompositionScansByMode(req.params.userId, scanMode, limit);
      } else {
        scans = await storage.getBodyCompositionScans(req.params.userId, limit);
      }

      res.json(scans);
    } catch (error) {
      console.error('Get body composition scans error:', error);
      res.status(500).json({ error: "Failed to retrieve scans" });
    }
  });

  // Get a single body composition scan
  app.get("/api/users/:userId/body-composition-scans/:scanId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const scan = await storage.getBodyCompositionScan(req.params.scanId, req.params.userId);
      
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }

      res.json(scan);
    } catch (error) {
      console.error('Get body composition scan error:', error);
      res.status(500).json({ error: "Failed to retrieve scan" });
    }
  });

  // Get latest body composition scan
  app.get("/api/users/:userId/body-composition-scans/latest", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const scan = await storage.getLatestBodyCompositionScan(req.params.userId);
      
      if (!scan) {
        return res.status(404).json({ error: "No scans found" });
      }

      res.json(scan);
    } catch (error) {
      console.error('Get latest scan error:', error);
      res.status(500).json({ error: "Failed to retrieve latest scan" });
    }
  });

  // Get body composition progress
  app.get("/api/users/:userId/body-composition-progress", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      const scans = await storage.getBodyCompositionProgress(req.params.userId, startDate, endDate);

      res.json(scans);
    } catch (error) {
      console.error('Get body composition progress error:', error);
      res.status(500).json({ error: "Failed to retrieve progress" });
    }
  });

  // Update body composition scan
  app.patch("/api/users/:userId/body-composition-scans/:scanId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const allowedFields = [
        'weight', 'height', 'bodyFatPercentage', 'leanMassKg', 'fatMassKg', 
        'muscleMassKg', 'visceralFatLevel', 'bmi', 'measurements', 
        'confidence', 'analysisNotes', 'metadata'
      ];

      const updateData: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updateData[field] = req.body[field];
        }
      }

      const updated = await storage.updateBodyCompositionScan(
        req.params.scanId, 
        req.params.userId, 
        updateData
      );

      res.json(updated);
    } catch (error) {
      console.error('Update body composition scan error:', error);
      res.status(500).json({ error: "Failed to update scan" });
    }
  });

  // Delete body composition scan
  app.delete("/api/users/:userId/body-composition-scans/:scanId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteBodyCompositionScan(req.params.scanId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete body composition scan error:', error);
      res.status(500).json({ error: "Failed to delete scan" });
    }
  });

  // Recipe Search Route (Spoonacular API)
  app.get("/api/users/:userId/recipes/search", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const ingredients = req.query.ingredients as string;
      if (!ingredients) {
        return res.status(400).json({ error: "ingredients query parameter is required" });
      }

      const apiKey = process.env.SPOONACULAR_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Recipe API not configured" });
      }

      const response = await fetch(
        `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${encodeURIComponent(ingredients)}&number=10&ranking=1&apiKey=${apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Spoonacular API error: ${response.statusText}`);
      }

      const recipes = await response.json();
      res.json(recipes);
    } catch (error) {
      console.error("Recipe search error:", error);
      res.status(500).json({ error: "Failed to search recipes" });
    }
  });

  app.get("/api/users/:userId/recipes/:recipeId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const apiKey = process.env.SPOONACULAR_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Recipe API not configured" });
      }

      const response = await fetch(
        `https://api.spoonacular.com/recipes/${req.params.recipeId}/information?apiKey=${apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Spoonacular API error: ${response.statusText}`);
      }

      const recipe = await response.json();
      res.json(recipe);
    } catch (error) {
      console.error("Recipe details error:", error);
      res.status(500).json({ error: "Failed to get recipe details" });
    }
  });

  // Drug Library routes (read-only educational resource)
  app.get("/api/drug-library", async (req, res) => {
    const drugs = await storage.getAllDrugs();
    res.json(drugs);
  });

  app.get("/api/drug-library/type/:drugType", async (req, res) => {
    const drugs = await storage.getDrugsByType(req.params.drugType);
    res.json(drugs);
  });

  app.get("/api/drug-library/:id", async (req, res) => {
    const drug = await storage.getDrugById(req.params.id);
    if (!drug) {
      return res.status(404).json({ error: "Drug not found" });
    }
    res.json(drug);
  });

  // Skin Conditions Library routes (read-only educational resource)
  app.get("/api/skin-conditions", async (req, res) => {
    const { category, search } = req.query;
    
    if (search) {
      const conditions = await storage.searchSkinConditions(search as string);
      return res.json(conditions);
    }
    
    if (category) {
      const conditions = await storage.getSkinConditionsByCategory(category as string);
      return res.json(conditions);
    }
    
    const conditions = await storage.getAllSkinConditions();
    res.json(conditions);
  });

  app.get("/api/skin-conditions/:id", async (req, res) => {
    const condition = await storage.getSkinConditionById(req.params.id);
    if (!condition) {
      return res.status(404).json({ error: "Skin condition not found" });
    }
    res.json(condition);
  });

  // Special seed endpoint for production deployment (call once to populate educational libraries)
  // Requires SEED_SECRET environment variable for security
  app.post("/api/seed-educational-libraries", async (req, res) => {
    try {
      // Security: Require secret token
      const seedSecret = process.env.SEED_SECRET || "development-only-seed-secret";
      const providedSecret = req.headers["x-seed-secret"] || req.body.seedSecret;
      
      if (providedSecret !== seedSecret) {
        console.warn("Unauthorized seed attempt from", req.ip);
        return res.status(403).json({ 
          error: "Unauthorized: Invalid or missing seed secret" 
        });
      }

      console.log("Authorized seed request from", req.ip);

      // Check if data already exists
      const existingDrugs = await storage.getAllDrugs();
      const existingConditions = await storage.getAllSkinConditions();
      
      if (existingDrugs.length > 0 || existingConditions.length > 0) {
        console.log("Educational library data already exists:", {
          drugs: existingDrugs.length,
          skinConditions: existingConditions.length
        });
        return res.json({
          success: true,
          message: "Educational library data already exists",
          counts: {
            drugs: existingDrugs.length,
            skinConditions: existingConditions.length
          }
        });
      }

      // Import and run the seed function
      console.log("Starting educational library seed...");
      const { seedEducationalLibraries } = await import("./seed-educational-libraries");
      await seedEducationalLibraries();

      const newDrugs = await storage.getAllDrugs();
      const newConditions = await storage.getAllSkinConditions();

      console.log("Educational library seed complete:", {
        drugs: newDrugs.length,
        skinConditions: newConditions.length
      });

      res.json({
        success: true,
        message: "Educational library data has been successfully populated",
        counts: {
          drugs: newDrugs.length,
          skinConditions: newConditions.length
        }
      });
    } catch (error: any) {
      console.error("Seed error:", error);
      res.status(500).json({ 
        error: "Failed to seed educational libraries",
        details: error.message 
      });
    }
  });

  // Wellness Tips Library routes
  app.get("/api/wellness-tips", async (req, res) => {
    const { category, search, tags } = req.query;
    const filters: any = {};
    
    if (category) filters.category = category as string;
    if (search) filters.search = search as string;
    if (tags) filters.tags = Array.isArray(tags) ? tags as string[] : [tags as string];
    
    const tips = await storage.getWellnessTips(filters);
    res.json(tips);
  });

  app.get("/api/wellness-tips/:id", async (req, res) => {
    const tip = await storage.getWellnessTip(req.params.id);
    if (!tip) {
      return res.status(404).json({ error: "Wellness tip not found" });
    }
    await storage.incrementTipViews(req.params.id);
    res.json(tip);
  });

  app.post("/api/wellness-tips", requireAuth, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertWellnessTipSchema.parse(req.body);
      const tip = await storage.createWellnessTip(validatedData);
      res.json(tip);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/wellness-tips/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertWellnessTipSchema.partial().parse(req.body);
      const tip = await storage.updateWellnessTip(req.params.id, validatedData);
      res.json(tip);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/wellness-tips/:id", requireAuth, async (req: AuthRequest, res) => {
    await storage.deleteWellnessTip(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/wellness-tips/:id/like", requireAuth, async (req: AuthRequest, res) => {
    const result = await storage.toggleTipLike(req.user!.id, req.params.id);
    res.json(result);
  });

  app.get("/api/wellness-tips/:id/likes", async (req, res) => {
    const likes = await storage.getTipLikes(req.params.id);
    res.json(likes);
  });

  // Text-to-Speech route with OpenAI
  app.post("/api/text-to-speech", async (req, res) => {
    try {
      const { text, voice = "nova" } = req.body;

      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: "Text is required" });
      }

      if (text.length > 4096) {
        return res.status(400).json({ error: "Text is too long (max 4096 characters)" });
      }

      const validVoices = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"];
      if (!validVoices.includes(voice)) {
        return res.status(400).json({ error: "Invalid voice. Must be one of: " + validVoices.join(", ") });
      }

      if (!openai) {
        return res.status(500).json({ error: "OpenAI API not configured" });
      }

      const mp3Response = await openai.audio.speech.create({
        model: "tts-1",
        voice: voice as any,
        input: text,
      });

      const buffer = Buffer.from(await mp3Response.arrayBuffer());
      const base64Audio = buffer.toString('base64');

      res.json({
        success: true,
        audio: base64Audio,
        format: 'mp3',
        voice: voice
      });
    } catch (error: any) {
      console.error("TTS error:", error);
      res.status(500).json({ 
        error: "Failed to generate speech",
        details: error.message 
      });
    }
  });

  // Nutrition Plan routes
  app.get("/api/users/:userId/nutrition-plans", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const plans = await storage.getNutritionPlans(req.params.userId, 5);
    res.json(plans);
  });

  app.post("/api/users/:userId/nutrition-plans/generate", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const metrics = await storage.getHealthMetrics(req.params.userId);
      
      if (!metrics) {
        return res.status(400).json({ error: "Health metrics not found. Please complete your profile first." });
      }

      const prompt = `Generate a personalized daily nutrition plan for the following user:
      
Age: ${metrics.age || 'Not specified'}
Weight: ${metrics.weight || 'Not specified'} lbs
Height: ${metrics.height || 'Not specified'} inches
Goal: ${metrics.goal || 'general wellness'}
Daily Calorie Goal: ${metrics.dailyCalorieGoal || 2000} calories
Protein Target: ${metrics.proteinTarget || 150}g
Dietary Restrictions: ${metrics.dietaryRestrictions?.join(', ') || 'None'}
Allergens (MUST AVOID): ${metrics.allergens?.join(', ') || 'None'}
Dietary Preferences: ${metrics.dietaryPreferences?.join(', ') || 'None'}
Health Conditions: ${metrics.healthConditions?.join(', ') || 'None'}
Budget: $${metrics.budget || 50}/day
Location: ${metrics.location || 'United States'}
Education Level: ${metrics.educationLevel || 'Not specified'}

CRITICAL ALLERGEN RULES:
- NEVER include any ingredients containing the listed allergens
- Check for cross-contamination risks
- Provide safe alternatives when avoiding allergens
- If dietary preferences include vegan, halal, kosher, FODMAP, or similar, strictly adhere to those requirements

Please provide:
1. 3-4 meals for the day (breakfast, lunch, dinner, and optionally snacks)
2. For each meal include: name, description, calories, protein, carbs, fat, and estimated cost
3. Consider the user's location for local food availability
4. Stay within the budget while meeting nutritional goals
5. Adapt complexity based on education level (use visuals/simple language if needed)
6. Ensure all meals are safe and compliant with allergen restrictions and dietary preferences

Return the response as a JSON object with this structure:
{
  "meals": [
    {
      "type": "breakfast",
      "name": "Meal name",
      "description": "Brief description",
      "calories": 350,
      "protein": 20,
      "carbs": 45,
      "fat": 10,
      "cost": 3.50
    }
  ],
  "totalCalories": 2000,
  "totalCost": 15.00
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const planData = JSON.parse(completion.choices[0].message.content || "{}");
      
      const plan = await storage.createNutritionPlan({
        userId: req.params.userId,
        meals: planData.meals,
        totalCalories: planData.totalCalories,
        totalCost: Math.round(planData.totalCost * 100)
      });

      res.json(plan);
    } catch (error) {
      console.error("AI generation error:", error);
      res.status(500).json({ error: "Failed to generate nutrition plan" });
    }
  });

  // Workout Plan routes
  app.get("/api/users/:userId/workout-plans", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const plans = await storage.getWorkoutPlans(req.params.userId, 20);
    res.json(plans);
  });

  app.get("/api/users/:userId/workout-plans/:planId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const plan = await storage.getWorkoutPlan(req.params.planId, req.params.userId);
      if (!plan) {
        return res.status(404).json({ error: "Workout plan not found" });
      }
      res.json(plan);
    } catch (error) {
      console.error("Get workout plan error:", error);
      res.status(500).json({ error: "Failed to fetch workout plan" });
    }
  });

  app.post("/api/users/:userId/workout-plans/seed-rock-hard", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const rockHardWorkouts = [
        {
          title: "Rock Hard - Day 1: Legs & Abs",
          exercises: [
            { name: "Leg Extension", description: "Warm up the quadriceps with controlled movements", sets: 4, reps: "20, 20, 15, 15", muscleGroups: ["legs"], muscleSubcategories: ["quads"], movementPattern: "isolation", difficulty: "beginner", restTime: "60 seconds", equipment: "leg extension machine" },
            { name: "Lying Leg Curl", description: "Target the hamstrings with strict form", sets: 4, reps: "15", muscleGroups: ["legs"], muscleSubcategories: ["hamstrings"], movementPattern: "isolation", difficulty: "beginner", restTime: "60 seconds", equipment: "leg curl machine" },
            { name: "Back Squat", description: "The king of leg exercises - compound movement for overall leg development", sets: 4, reps: "15, 12, 10, 8", muscleGroups: ["legs", "core"], muscleSubcategories: ["quads", "glutes", "hamstrings"], movementPattern: "squat", difficulty: "intermediate", restTime: "90 seconds", equipment: "barbell, squat rack" },
            { name: "Leg Press", description: "Heavy compound pressing movement for leg mass", sets: 3, reps: "15, 12, 10", muscleGroups: ["legs"], muscleSubcategories: ["quads", "glutes"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "leg press machine" },
            { name: "Walking Dumbbell Lunge", description: "Functional unilateral leg movement", sets: 3, reps: "20 steps per leg", muscleGroups: ["legs", "core"], muscleSubcategories: ["quads", "glutes", "hamstrings"], movementPattern: "lunge", difficulty: "intermediate", restTime: "60 seconds", equipment: "dumbbells" },
            { name: "Stiff-Legged Deadlift", description: "Hip hinge movement targeting hamstrings and glutes", sets: 3, reps: "12", muscleGroups: ["legs", "back"], muscleSubcategories: ["hamstrings", "glutes", "lower back"], movementPattern: "hinge", difficulty: "intermediate", restTime: "90 seconds", equipment: "barbell" },
            { name: "Leg Extension (Intensity Set)", description: "High rep burnout set", sets: 1, reps: "30", muscleGroups: ["legs"], muscleSubcategories: ["quads"], movementPattern: "isolation", difficulty: "advanced", restTime: "30 seconds", equipment: "leg extension machine" },
            { name: "Lying Leg Curl (Intensity Set)", description: "High rep burnout set", sets: 1, reps: "30", muscleGroups: ["legs"], muscleSubcategories: ["hamstrings"], movementPattern: "isolation", difficulty: "advanced", restTime: "30 seconds", equipment: "leg curl machine" },
            { name: "Kneeling Cable Crunch", description: "Weighted ab exercise for core strength", sets: 3, reps: "30", muscleGroups: ["core"], muscleSubcategories: ["abs"], movementPattern: "rotation", difficulty: "intermediate", restTime: "45 seconds", equipment: "cable machine, rope attachment" },
            { name: "Reverse Crunch", description: "Lower ab focused movement", sets: 3, reps: "20", muscleGroups: ["core"], muscleSubcategories: ["lower abs"], movementPattern: "rotation", difficulty: "beginner", restTime: "45 seconds", equipment: "bodyweight" }
          ],
          totalDuration: 60,
          difficulty: "intermediate",
          focus: "legs and abs"
        },
        {
          title: "Rock Hard - Day 2: Chest & Triceps",
          exercises: [
            { name: "Dumbbell Bench Press", description: "Primary chest builder with greater range of motion than barbell", sets: 4, reps: "15, 12, 10, 8", muscleGroups: ["chest", "shoulders", "triceps"], muscleSubcategories: ["middle chest", "front delts", "triceps"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "dumbbells, bench" },
            { name: "Incline Barbell Bench Press", description: "Target the upper chest with barbell strength", sets: 4, reps: "15, 12, 10, 8", muscleGroups: ["chest", "shoulders", "triceps"], muscleSubcategories: ["upper chest", "front delts", "triceps"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "barbell, incline bench" },
            { name: "Incline Pushup", description: "Bodyweight chest activation", sets: 4, reps: "20", muscleGroups: ["chest", "triceps", "core"], muscleSubcategories: ["lower chest", "triceps"], movementPattern: "push", difficulty: "beginner", restTime: "45 seconds", equipment: "box or bench" },
            { name: "Step-Up", description: "Leg activation between chest sets for intensity", sets: 4, reps: "20 per leg", muscleGroups: ["legs"], muscleSubcategories: ["quads", "glutes"], movementPattern: "combination", difficulty: "beginner", restTime: "45 seconds", equipment: "box or bench" },
            { name: "Dumbbell Flye", description: "Chest isolation for stretch and contraction", sets: 4, reps: "15, 15, 10, 10", muscleGroups: ["chest"], muscleSubcategories: ["middle chest", "upper chest"], movementPattern: "isolation", difficulty: "intermediate", restTime: "60 seconds", equipment: "dumbbells, bench" },
            { name: "Cable Crossover (Intensity Set)", description: "Constant tension chest burnout", sets: 1, reps: "30", muscleGroups: ["chest"], muscleSubcategories: ["middle chest", "lower chest"], movementPattern: "isolation", difficulty: "advanced", restTime: "30 seconds", equipment: "cable machine" },
            { name: "Bodyweight Dip", description: "Compound triceps and chest movement", sets: 4, reps: "max reps", muscleGroups: ["chest", "triceps", "shoulders"], muscleSubcategories: ["lower chest", "triceps", "front delts"], movementPattern: "push", difficulty: "intermediate", restTime: "60 seconds", equipment: "dip station" },
            { name: "Close-Grip Bench Press", description: "Heavy triceps builder", sets: 4, reps: "30", muscleGroups: ["triceps", "chest"], muscleSubcategories: ["triceps long head", "inner chest"], movementPattern: "push", difficulty: "intermediate", restTime: "60 seconds", equipment: "barbell, bench" },
            { name: "Tricep Pushdown", description: "Isolation triceps work", sets: 3, reps: "15, 12, 10", muscleGroups: ["triceps"], muscleSubcategories: ["triceps lateral head"], movementPattern: "isolation", difficulty: "beginner", restTime: "45 seconds", equipment: "cable machine" },
            { name: "Tricep Pushdown (Intensity Set)", description: "High rep triceps burnout", sets: 1, reps: "30", muscleGroups: ["triceps"], muscleSubcategories: ["triceps lateral head"], movementPattern: "isolation", difficulty: "advanced", restTime: "30 seconds", equipment: "cable machine" }
          ],
          totalDuration: 60,
          difficulty: "intermediate",
          focus: "chest and triceps"
        },
        {
          title: "Rock Hard - Day 4: Back & Biceps",
          exercises: [
            { name: "Pull-Up", description: "King of back exercises - full body tension", sets: 4, reps: "to failure", muscleGroups: ["back", "biceps"], muscleSubcategories: ["lats", "biceps"], movementPattern: "pull", difficulty: "intermediate", restTime: "90 seconds", equipment: "pull-up bar" },
            { name: "Reverse-Grip Pulldown", description: "Lat development with biceps engagement", sets: 4, reps: "15, 12, 10, 8", muscleGroups: ["back", "biceps"], muscleSubcategories: ["lats", "biceps"], movementPattern: "pull", difficulty: "beginner", restTime: "60 seconds", equipment: "cable machine, straight bar" },
            { name: "Barbell Upright Row", description: "Trap and shoulder development", sets: 4, reps: "15, 12, 10, 8", muscleGroups: ["back", "shoulders"], muscleSubcategories: ["traps", "side delts"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds", equipment: "barbell" },
            { name: "Seated Cable Row", description: "Mid-back thickness builder", sets: 4, reps: "20", muscleGroups: ["back"], muscleSubcategories: ["rhomboids", "lats", "traps"], movementPattern: "pull", difficulty: "beginner", restTime: "60 seconds", equipment: "cable machine, v-handle" },
            { name: "Step-Up", description: "Active recovery between back sets", sets: 4, reps: "20 per leg", muscleGroups: ["legs"], muscleSubcategories: ["quads", "glutes"], movementPattern: "combination", difficulty: "beginner", restTime: "45 seconds", equipment: "box" },
            { name: "Lat Pulldown (Intensity Set)", description: "Wide grip lat burnout", sets: 1, reps: "30", muscleGroups: ["back"], muscleSubcategories: ["lats"], movementPattern: "pull", difficulty: "advanced", restTime: "30 seconds", equipment: "cable machine, lat bar" },
            { name: "Standing Dumbbell Curl", description: "Classic biceps builder", sets: 3, reps: "15, 12, 10", muscleGroups: ["biceps"], muscleSubcategories: ["biceps long head", "biceps short head"], movementPattern: "isolation", difficulty: "beginner", restTime: "45 seconds", equipment: "dumbbells" },
            { name: "EZ-Bar Curl", description: "Biceps mass builder with wrist-friendly grip", sets: 3, reps: "15, 12, 10", muscleGroups: ["biceps"], muscleSubcategories: ["biceps"], movementPattern: "isolation", difficulty: "beginner", restTime: "45 seconds", equipment: "ez-bar" },
            { name: "EZ-Bar Curl (Intensity Set)", description: "High rep biceps burnout", sets: 1, reps: "30", muscleGroups: ["biceps"], muscleSubcategories: ["biceps"], movementPattern: "isolation", difficulty: "advanced", restTime: "30 seconds", equipment: "ez-bar" },
            { name: "Kneeling Cable Crunch", description: "Weighted ab work", sets: 3, reps: "30", muscleGroups: ["core"], muscleSubcategories: ["abs"], movementPattern: "rotation", difficulty: "intermediate", restTime: "45 seconds", equipment: "cable machine, rope" },
            { name: "Reverse Crunch", description: "Lower ab focus", sets: 3, reps: "20", muscleGroups: ["core"], muscleSubcategories: ["lower abs"], movementPattern: "rotation", difficulty: "beginner", restTime: "45 seconds", equipment: "bodyweight" }
          ],
          totalDuration: 60,
          difficulty: "intermediate",
          focus: "back and biceps"
        }
      ];

      const createdPlans = [];
      for (const workout of rockHardWorkouts) {
        const plan = await storage.createWorkoutPlan({
          userId: req.params.userId,
          exercises: workout.exercises,
          totalDuration: workout.totalDuration,
          difficulty: workout.difficulty,
          focus: workout.focus
        });
        createdPlans.push(plan);
      }

      res.json({ success: true, plans: createdPlans, count: createdPlans.length });
    } catch (error) {
      console.error("Seed workout error:", error);
      res.status(500).json({ error: "Failed to seed workout plans" });
    }
  });

  app.post("/api/users/:userId/workout-plans/seed-homework", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const homeworkWorkout = {
        title: "Homework Program - Full Body",
        exercises: [
          { 
            name: "Elbow Against Knee Bicep Curls", 
            description: "Concentration curls with elbow braced against knee for strict isolation. Weight: 20lbs (9kg) per dumbbell", 
            sets: 6, 
            reps: "25", 
            muscleGroups: ["biceps"], 
            muscleSubcategories: ["biceps peak"], 
            movementPattern: "isolation", 
            difficulty: "beginner", 
            restTime: "45 seconds", 
            equipment: "20lbs (9kg) dumbbells" 
          },
          { 
            name: "Zottman Curls", 
            description: "Curl up with palms supinated, rotate to pronated at top, lower with reverse grip. Works both biceps and forearms. Weight: 20lbs (9kg) per dumbbell", 
            sets: 4, 
            reps: "8-12", 
            muscleGroups: ["biceps", "forearms"], 
            muscleSubcategories: ["biceps", "brachialis", "forearm flexors"], 
            movementPattern: "combination", 
            difficulty: "intermediate", 
            restTime: "60 seconds", 
            equipment: "20lbs (9kg) dumbbells" 
          },
          { 
            name: "Wide Grip Push-Ups", 
            description: "Hands placed slightly wider than shoulder width to emphasize chest. Focus on full range of motion and controlled tempo", 
            sets: 5, 
            reps: "30", 
            muscleGroups: ["chest", "triceps", "shoulders"], 
            muscleSubcategories: ["outer chest", "front delts", "triceps"], 
            movementPattern: "push", 
            difficulty: "beginner", 
            restTime: "60 seconds", 
            equipment: "bodyweight" 
          },
          { 
            name: "Australian Pull-Ups (Wide Grip)", 
            description: "Also called inverted rows. Wide grip targets upper back and rear delts. Keep body straight and pull chest to bar", 
            sets: 5, 
            reps: "20", 
            muscleGroups: ["back", "biceps"], 
            muscleSubcategories: ["lats", "rhomboids", "rear delts", "biceps"], 
            movementPattern: "pull", 
            difficulty: "intermediate", 
            restTime: "60 seconds", 
            equipment: "low bar or smith machine" 
          },
          { 
            name: "Pull-Ups", 
            description: "Classic pull-up for lat and bicep development. Full extension at bottom, chin over bar at top", 
            sets: 4, 
            reps: "10-12", 
            muscleGroups: ["back", "biceps"], 
            muscleSubcategories: ["lats", "biceps", "traps"], 
            movementPattern: "pull", 
            difficulty: "intermediate", 
            restTime: "90 seconds", 
            equipment: "pull-up bar" 
          },
          { 
            name: "Overhead Triceps Extension", 
            description: "Dumbbell overhead extension for triceps long head. Lower weight behind head with control. Weight: 40lbs (18kg) total", 
            sets: 5, 
            reps: "20", 
            muscleGroups: ["triceps"], 
            muscleSubcategories: ["triceps long head"], 
            movementPattern: "isolation", 
            difficulty: "intermediate", 
            restTime: "60 seconds", 
            equipment: "40lbs (18kg) dumbbell" 
          },
          { 
            name: "Bulgarian Split Squat", 
            description: "Rear foot elevated split squat. Excellent for quad and glute development with balance challenge. Weight: 40lbs (18kg) total (20lbs/9kg per hand)", 
            sets: 4, 
            reps: "15-20", 
            muscleGroups: ["legs", "core"], 
            muscleSubcategories: ["quads", "glutes", "hamstrings"], 
            movementPattern: "lunge", 
            difficulty: "intermediate", 
            restTime: "90 seconds", 
            equipment: "40lbs (18kg) total in dumbbells" 
          }
        ],
        totalDuration: 50,
        difficulty: "intermediate",
        focus: "full body"
      };

      const created = await storage.createWorkoutPlan({
        userId: req.params.userId,
        exercises: homeworkWorkout.exercises,
        totalDuration: homeworkWorkout.totalDuration,
        difficulty: homeworkWorkout.difficulty,
        focus: homeworkWorkout.focus
      });

      res.json({ success: true, workout: created, count: 1 });
    } catch (error) {
      console.error("Seed homework workout error:", error);
      res.status(500).json({ error: "Failed to seed homework workout" });
    }
  });

  app.post("/api/users/:userId/workout-plans/advanced-program", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      // Check if plans already exist
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const advancedPlans = existingPlans.filter(p => p.title?.startsWith('3-Day Advanced'));
      
      // If plans already exist, return them
      if (advancedPlans.length >= 3) {
        return res.json({ success: true, workouts: advancedPlans, count: advancedPlans.length });
      }

      const workouts = [
        // DAY 1: CHEST/TRICEPS/ABS
        {
          title: "3-Day Advanced - Day 1: Chest/Triceps/Abs",
          exercises: [
            { 
              name: "Warmup", 
              description: "Light cardio or dynamic stretching to prepare muscles", 
              sets: 1, 
              reps: "5-10 min", 
              muscleGroups: ["full body"], 
              muscleSubcategories: ["cardiovascular"], 
              movementPattern: "warm-up", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "bodyweight" 
            },
            { 
              name: "Incline DB Chest Press", 
              description: "Progressive overload: 15 reps (2 sets light), 12 reps (1 set moderate), 10 reps (2 sets heavy), 6-8 reps (1 set triple dropset)", 
              sets: 6, 
              reps: "6-15", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["upper chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "advanced", 
              restTime: "90-120 seconds", 
              equipment: "dumbbells, incline bench" 
            },
            { 
              name: "Iso-Horizontal Bench Press", 
              description: "10 reps for 2 sets, then 1 heavier set for 8 reps. Focus on controlled tempo", 
              sets: 3, 
              reps: "8-10", 
              muscleGroups: ["chest", "triceps"], 
              muscleSubcategories: ["middle chest", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "iso-horizontal bench press machine" 
            },
            { 
              name: "Pec Flys", 
              description: "Focus on stretch and squeeze. 15 reps for 4 sets", 
              sets: 4, 
              reps: "15", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["middle chest", "inner chest"], 
              movementPattern: "fly", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "pec fly machine or dumbbells" 
            },
            { 
              name: "Low-High Cable Pec Flys SUPERSET Incline Pushups", 
              description: "Superset: Cable flys (3 sets) immediately into incline pushups (3 sets). No rest between exercises", 
              sets: 3, 
              reps: "12-15 each", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["upper chest", "lower chest"], 
              movementPattern: "push", 
              difficulty: "advanced", 
              restTime: "90 seconds between supersets", 
              equipment: "cable machine, bench" 
            },
            { 
              name: "CIRCUIT: Tricep Extension + Cable Crunch + Bicycle Crunch", 
              description: "Circuit (repeat 3x): High-low crossbody tricep extension 8-10 reps → Cable crunches 15 reps → Bicycle crunches 15 each knee", 
              sets: 3, 
              reps: "8-15", 
              muscleGroups: ["triceps", "core"], 
              muscleSubcategories: ["triceps long head", "abs", "obliques"], 
              movementPattern: "combination", 
              difficulty: "advanced", 
              restTime: "60 seconds between circuits", 
              equipment: "cable machine, mat" 
            },
            { 
              name: "CIRCUIT: Dips/Overhead Extensions + Around The Worlds", 
              description: "Circuit (repeat 3x): Dips or overhead cable extensions 12 reps → Kettlebell around the worlds 12 clockwise + 12 counterclockwise", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["triceps", "shoulders"], 
              muscleSubcategories: ["triceps", "front delts", "side delts"], 
              movementPattern: "push", 
              difficulty: "advanced", 
              restTime: "90 seconds between circuits", 
              equipment: "dip bars or cable machine, kettlebell" 
            }
          ],
          totalDuration: 35,
          difficulty: "advanced",
          focus: "chest, triceps, and core strength"
        },

        // DAY 2: BACK/BICEPS
        {
          title: "3-Day Advanced - Day 2: Back/Biceps",
          exercises: [
            { 
              name: "Pull-ups (Weighted or Assisted)", 
              description: "If beginner use bands for assistance. Advanced users add weight. 10 reps for 5 sets", 
              sets: 5, 
              reps: "10", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps", "rear delts"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "2-3 minutes", 
              equipment: "pull-up bar, weight belt or resistance bands" 
            },
            { 
              name: "T-Bar Rows", 
              description: "12 reps (2 sets), 10 reps (1 heavier set), then 8 reps (1 dropset)", 
              sets: 4, 
              reps: "8-12", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "rhomboids", "traps"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "T-bar row machine or landmine" 
            },
            { 
              name: "Single Arm Preacher Curls", 
              description: "Isolation bicep work. 3 sets per arm", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["biceps brachii"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "preacher bench, dumbbell" 
            },
            { 
              name: "CIRCUIT: Hip Rows + Barbell Curls + Crossbody Row", 
              description: "Circuit: Single arm hip supported rows (12 reps 1 set, 10 reps 2 sets heavier) → Barbell curls 10 reps 3 sets → High-low crossbody row (12 reps 1 set, 10 reps 2 sets)", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps", "rear delts"], 
              movementPattern: "pull", 
              difficulty: "advanced", 
              restTime: "90 seconds between circuits", 
              equipment: "cable machine, barbell" 
            },
            { 
              name: "CIRCUIT: Pulldowns + Plate Curls + Lateral Raises", 
              description: "Circuit: Close grip underarm pulldowns 10 reps 3 sets → Plate crossbody curls 12 each arm 3 sets → Side cable lateral raises 10 reps 3 sets", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["back", "biceps", "shoulders"], 
              muscleSubcategories: ["lats", "biceps", "side delts"], 
              movementPattern: "pull", 
              difficulty: "advanced", 
              restTime: "60 seconds between circuits", 
              equipment: "cable machine, weight plate" 
            },
            { 
              name: "Hammer Curls + Isolateral Holds", 
              description: "10 reps dropset for 3 sets, then finish with isolateral holds 15 seconds into 12 reps", 
              sets: 3, 
              reps: "10 + holds", 
              muscleGroups: ["biceps", "forearms"], 
              muscleSubcategories: ["brachialis", "forearms"], 
              movementPattern: "pull", 
              difficulty: "advanced", 
              restTime: "60 seconds", 
              equipment: "dumbbells" 
            }
          ],
          totalDuration: 30,
          difficulty: "advanced",
          focus: "back thickness and bicep development"
        },

        // DAY 3: LEGS/ABS
        {
          title: "3-Day Advanced - Day 3: Legs/Abs",
          exercises: [
            { 
              name: "Squats (Progressive Overload)", 
              description: "Increase weight every set. 10 reps for 4 sets", 
              sets: 4, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "intermediate", 
              restTime: "2-3 minutes", 
              equipment: "barbell, squat rack" 
            },
            { 
              name: "Leg Press (Close Stance)", 
              description: "15 reps (1 set), 12 reps (2 sets). Close stance targets quads", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "squat", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "leg press machine" 
            },
            { 
              name: "Leg Extension", 
              description: "Quad isolation. 10 reps for 3 sets", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads"], 
              movementPattern: "extension", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg extension machine" 
            },
            { 
              name: "CIRCUIT: Leg Curls + Walking Lunges", 
              description: "Circuit: Laying leg curls 12 reps 4 sets → Walking lunges 12 reps 4 sets", 
              sets: 4, 
              reps: "12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["hamstrings", "glutes", "quads"], 
              movementPattern: "combination", 
              difficulty: "intermediate", 
              restTime: "90 seconds between circuits", 
              equipment: "leg curl machine, dumbbells" 
            },
            { 
              name: "Decline Weighted Situps with Russian Twist", 
              description: "6 reps with twist + 6 reps without twist. Hold weight plate on chest", 
              sets: 3, 
              reps: "12 total", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "obliques"], 
              movementPattern: "rotation", 
              difficulty: "advanced", 
              restTime: "60 seconds", 
              equipment: "decline bench, weight plate" 
            },
            { 
              name: "Treadmill Incline Walk (Cardio Finisher)", 
              description: "20 minutes at max incline 15% and slow speed 3-4 km/h. Do 3 times per week", 
              sets: 1, 
              reps: "20 min", 
              muscleGroups: ["legs", "cardiovascular"], 
              muscleSubcategories: ["glutes", "hamstrings", "calves"], 
              movementPattern: "cardio", 
              difficulty: "intermediate", 
              restTime: "none", 
              equipment: "treadmill" 
            }
          ],
          totalDuration: 35,
          difficulty: "advanced",
          focus: "complete leg development and core strength"
        }
      ];

      const createdWorkouts = [];
      for (const workout of workouts) {
        const created = await storage.createWorkoutPlan({
          userId: req.params.userId,
          title: workout.title,
          exercises: workout.exercises,
          totalDuration: workout.totalDuration,
          difficulty: workout.difficulty,
          focus: workout.focus
        });
        createdWorkouts.push(created);
      }

      res.json({ success: true, workouts: createdWorkouts, count: workouts.length });
    } catch (error) {
      console.error("Seed advanced program error:", error);
      res.status(500).json({ error: "Failed to seed advanced program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/intense-shred", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      // Check if plans already exist
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const intenseShredPlans = existingPlans.filter(p => p.title?.startsWith('Intense Shred'));
      
      // If plans already exist, return them
      if (intenseShredPlans.length >= 6) {
        return res.json({ success: true, workouts: intenseShredPlans, count: intenseShredPlans.length });
      }

      const workouts = [
        // DAY 1: CHEST & ABS
        {
          title: "Intense Shred - Day 1: Chest & Abs",
          exercises: [
            { name: "Incline Barbell Bench Press", description: "Warm up: 2x8-10 | Work Sets: 3x10 | Intensity: 2-3 forced reps on last set", sets: 5, reps: "8-10", muscleGroups: ["chest", "shoulders", "triceps"], muscleSubcategories: ["upper chest", "front delts", "triceps"], movementPattern: "push", difficulty: "advanced", restTime: "90 seconds", equipment: "barbell, incline bench" },
            { name: "Dumbbell Fly", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: Drop sets", sets: 4, reps: "10-12", muscleGroups: ["chest"], muscleSubcategories: ["middle chest", "inner chest"], movementPattern: "fly", difficulty: "intermediate", restTime: "60 seconds", equipment: "dumbbells, bench" },
            { name: "Weighted Dip", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: Rest-pause technique", sets: 4, reps: "10-12", muscleGroups: ["chest", "triceps", "shoulders"], muscleSubcategories: ["lower chest", "triceps"], movementPattern: "push", difficulty: "advanced", restTime: "90 seconds", equipment: "dip bars, weight belt" },
            { name: "Pec-Deck", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: Holds on last rep of each set", sets: 4, reps: "12", muscleGroups: ["chest"], muscleSubcategories: ["middle chest", "inner chest"], movementPattern: "fly", difficulty: "beginner", restTime: "60 seconds", equipment: "pec deck machine" },
            { name: "Cable Crossover SUPERSET Pushup", description: "Superset: 3x12 Cable Crossover immediately into 3x12 Pushups", sets: 3, reps: "12 each", muscleGroups: ["chest"], muscleSubcategories: ["lower chest", "upper chest"], movementPattern: "push", difficulty: "advanced", restTime: "60 seconds between supersets", equipment: "cable machine, floor" },
            { name: "Hanging Leg Raise", description: "3x12 | Intensity: Holds on last rep", sets: 3, reps: "12", muscleGroups: ["core"], muscleSubcategories: ["lower abs", "hip flexors"], movementPattern: "rotation", difficulty: "intermediate", restTime: "45 seconds", equipment: "pull-up bar" },
            { name: "Decline Situp SUPERSET Side Bends", description: "Superset: 3x15 Decline Situps immediately into 3x15 Side Bends (each side)", sets: 3, reps: "15 each", muscleGroups: ["core"], muscleSubcategories: ["abs", "obliques"], movementPattern: "rotation", difficulty: "intermediate", restTime: "45 seconds between supersets", equipment: "decline bench, dumbbell" },
            { name: "Plank", description: "3 sets to failure | Maximum time under tension", sets: 3, reps: "max time", muscleGroups: ["core"], muscleSubcategories: ["abs", "lower back"], movementPattern: "isometric", difficulty: "beginner", restTime: "60 seconds", equipment: "bodyweight" },
            { name: "Rope Crunch", description: "3x15 | Intensity: Drop sets", sets: 3, reps: "15", muscleGroups: ["core"], muscleSubcategories: ["abs"], movementPattern: "rotation", difficulty: "intermediate", restTime: "45 seconds", equipment: "cable machine, rope attachment" }
          ],
          totalDuration: 60,
          difficulty: "advanced",
          focus: "chest hypertrophy and core strength"
        },
        // DAY 2: BACK
        {
          title: "Intense Shred - Day 2: Back",
          exercises: [
            { name: "Neutral Grip Pullups", description: "Warm up: 2x8-10 | Work Sets: 3x to failure | Intensity: Rest-pause technique", sets: 5, reps: "max", muscleGroups: ["back", "biceps"], muscleSubcategories: ["lats", "middle back", "biceps"], movementPattern: "pull", difficulty: "advanced", restTime: "90 seconds", equipment: "pull-up bar" },
            { name: "Bent Over Barbell Row", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: Holds on last rep of each set", sets: 4, reps: "10-12", muscleGroups: ["back"], muscleSubcategories: ["lats", "middle back", "rhomboids"], movementPattern: "pull", difficulty: "intermediate", restTime: "90 seconds", equipment: "barbell" },
            { name: "Reverse Grip Pulldown SUPERSET Straight Arm Pulldown", description: "Warm up: 1x10 each | Superset: 3x8-10 Reverse Grip Pulldown immediately into 3x8-10 Straight Arm Pulldown", sets: 3, reps: "8-10 each", muscleGroups: ["back"], muscleSubcategories: ["lats", "lower lats"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds between supersets", equipment: "cable machine" },
            { name: "Wide Grip Seated Row", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: 2-3 forced reps on last set", sets: 4, reps: "12", muscleGroups: ["back"], muscleSubcategories: ["middle back", "rhomboids", "traps"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds", equipment: "cable row machine" },
            { name: "Rack Deadlift", description: "Warm up: 1x10 | Work Sets: 3x15 | Intensity: Drop sets", sets: 4, reps: "15", muscleGroups: ["back", "legs"], muscleSubcategories: ["lower back", "traps", "hamstrings", "glutes"], movementPattern: "hinge", difficulty: "advanced", restTime: "2 minutes", equipment: "barbell, power rack" }
          ],
          totalDuration: 55,
          difficulty: "advanced",
          focus: "back thickness and width"
        },
        // DAY 3: SHOULDERS
        {
          title: "Intense Shred - Day 3: Shoulders",
          exercises: [
            { name: "Upright Row SUPERSET Seated Lateral Raise", description: "Warm up: 1x10 each | Superset: 3x10 Upright Row immediately into 3x10 Seated Lateral Raise", sets: 3, reps: "10 each", muscleGroups: ["shoulders"], muscleSubcategories: ["side delts", "front delts", "traps"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds between supersets", equipment: "barbell, dumbbells, bench" },
            { name: "Seated Smith Machine Shoulder Press", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: Drop sets", sets: 4, reps: "10-12", muscleGroups: ["shoulders", "triceps"], muscleSubcategories: ["front delts", "side delts", "triceps"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "smith machine, bench" },
            { name: "Front Plate Raise", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: 2-3 forced reps on last set", sets: 4, reps: "12", muscleGroups: ["shoulders"], muscleSubcategories: ["front delts"], movementPattern: "raise", difficulty: "beginner", restTime: "45 seconds", equipment: "weight plate" },
            { name: "High Rope Face Pull", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: Rest-pause technique", sets: 4, reps: "12", muscleGroups: ["shoulders", "back"], muscleSubcategories: ["rear delts", "rhomboids"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds", equipment: "cable machine, rope attachment" }
          ],
          totalDuration: 45,
          difficulty: "intermediate",
          focus: "complete shoulder development"
        },
        // DAY 4: ARMS
        {
          title: "Intense Shred - Day 4: Arms",
          exercises: [
            { name: "EZ Bar Preacher Curl", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: 2-3 forced reps on last set", sets: 4, reps: "10-12", muscleGroups: ["biceps"], muscleSubcategories: ["biceps"], movementPattern: "pull", difficulty: "intermediate", restTime: "60 seconds", equipment: "EZ bar, preacher bench" },
            { name: "Close Grip Bench Press", description: "Warm up: 1x10 | Work Sets: 3x10-12 | Intensity: Rest-pause technique", sets: 4, reps: "10-12", muscleGroups: ["triceps", "chest"], muscleSubcategories: ["triceps", "inner chest"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "barbell, bench" },
            { name: "Hammer Curl", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: Drop sets", sets: 4, reps: "12", muscleGroups: ["biceps", "forearms"], muscleSubcategories: ["brachialis", "forearms"], movementPattern: "pull", difficulty: "beginner", restTime: "60 seconds", equipment: "dumbbells" },
            { name: "Overhead Rope Extension", description: "Warm up: 1x10 | Work Sets: 3x12 | Intensity: Holds on last rep of each set", sets: 4, reps: "12", muscleGroups: ["triceps"], muscleSubcategories: ["triceps long head"], movementPattern: "push", difficulty: "intermediate", restTime: "60 seconds", equipment: "cable machine, rope attachment" },
            { name: "Standing Cable Curl SUPERSET Reverse Grip Pushdown", description: "Warm up: 1x10 each | Superset: 3x15 Standing Cable Curl immediately into 3x15 Reverse Grip Pushdown", sets: 3, reps: "15 each", muscleGroups: ["biceps", "triceps", "forearms"], muscleSubcategories: ["biceps", "triceps", "forearms"], movementPattern: "combination", difficulty: "intermediate", restTime: "60 seconds between supersets", equipment: "cable machine" }
          ],
          totalDuration: 50,
          difficulty: "intermediate",
          focus: "arms - biceps and triceps"
        },
        // DAY 5: LEGS
        {
          title: "Intense Shred - Day 5: Legs",
          exercises: [
            { name: "Squat", description: "Warm up: 1x10 | Work Sets: 3x8-10 | Intensity: Rest-pause technique", sets: 4, reps: "8-10", muscleGroups: ["legs", "core"], muscleSubcategories: ["quads", "glutes", "hamstrings"], movementPattern: "squat", difficulty: "advanced", restTime: "2-3 minutes", equipment: "barbell, squat rack" },
            { name: "Leg Press", description: "Warm up: 1x15 | Work Sets: 3x15 | Intensity: Drop sets", sets: 4, reps: "15", muscleGroups: ["legs"], muscleSubcategories: ["quads", "glutes"], movementPattern: "push", difficulty: "intermediate", restTime: "90 seconds", equipment: "leg press machine" },
            { name: "Single Leg Extension", description: "Warm up: 1x15 | Work Sets: 3x15 | Intensity: Holds on last rep of each set", sets: 4, reps: "15", muscleGroups: ["legs"], muscleSubcategories: ["quads"], movementPattern: "extension", difficulty: "beginner", restTime: "45 seconds", equipment: "leg extension machine" },
            { name: "Stiff-Legged Deadlift SUPERSET Seated Leg Curl", description: "Warm up: 1x15 each | Superset: 3x15 Stiff-Legged Deadlift immediately into 3x15 Seated Leg Curl", sets: 3, reps: "15 each", muscleGroups: ["legs"], muscleSubcategories: ["hamstrings", "glutes"], movementPattern: "hinge", difficulty: "intermediate", restTime: "90 seconds between supersets", equipment: "barbell, leg curl machine" },
            { name: "Lying Leg Curl", description: "Warm up: 1x15 | Work Sets: 3x15 | Intensity: Forced reps", sets: 4, reps: "15", muscleGroups: ["legs"], muscleSubcategories: ["hamstrings"], movementPattern: "curl", difficulty: "beginner", restTime: "60 seconds", equipment: "lying leg curl machine" },
            { name: "Standing Calf Raise SUPERSET Seated Calf Raise", description: "Warm up: 1x20 each | Superset: 3x20 Standing Calf Raise immediately into 3x20 Seated Calf Raise", sets: 3, reps: "20 each", muscleGroups: ["legs"], muscleSubcategories: ["calves"], movementPattern: "raise", difficulty: "beginner", restTime: "60 seconds between supersets", equipment: "calf raise machine" }
          ],
          totalDuration: 65,
          difficulty: "advanced",
          focus: "complete leg development"
        },
        // CARDIO INSTRUCTIONS
        {
          title: "Intense Shred - HIIT Cardio Protocol",
          exercises: [
            { name: "HIIT Cardio Session", description: "High Intensity Interval Training (HIIT Style) - Total 20 minutes:\n\n• 2 minute warm-up\n• 30 seconds all-out effort followed by 90 seconds low-moderate effort\n• Repeat for a total of 8 rounds\n• 2 minute cool down\n\nRecommended cardio options: elliptical, walking/sprinting, boxing/kickboxing with heavy bag. Alternate forms of cardio to keep the program interesting and challenge yourself in different ways.\n\nPerform 3-4 times per week or as you see fit based on your individual goals. If possible, perform cardio separate from weight training. If you must do it when training, do it post-weight training when glycogen stores are depleted.", sets: 8, reps: "30s effort / 90s recovery", muscleGroups: ["cardiovascular", "full body"], muscleSubcategories: ["cardiovascular"], movementPattern: "cardio", difficulty: "advanced", restTime: "90 seconds active recovery", equipment: "elliptical, treadmill, or heavy bag" }
          ],
          totalDuration: 20,
          difficulty: "advanced",
          focus: "fat burning and cardiovascular conditioning"
        }
      ];

      const createdWorkouts = [];
      for (const workout of workouts) {
        const created = await storage.createWorkoutPlan({
          userId: req.params.userId,
          title: workout.title,
          exercises: workout.exercises,
          totalDuration: workout.totalDuration,
          difficulty: workout.difficulty,
          focus: workout.focus
        });
        createdWorkouts.push(created);
      }

      res.json({ success: true, workouts: createdWorkouts, count: workouts.length });
    } catch (error) {
      console.error("Seed Intense Shred program error:", error);
      res.status(500).json({ error: "Failed to seed Intense Shred program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/push-pull-legs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      // Check if plans already exist
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const existingPPLPlans = existingPlans.filter(p => p.title?.startsWith('Push/Pull/Legs'));
      
      const expectedTitles = [
        'Push/Pull/Legs - Day 1: Pull',
        'Push/Pull/Legs - Day 2: Push',
        'Push/Pull/Legs - Day 3: Legs',
        'Push/Pull/Legs - Cardio Protocol'
      ];
      
      // Check which plans already exist by title
      const existingTitles = new Set(existingPPLPlans.map(p => p.title));
      const allPlansExist = expectedTitles.every(title => existingTitles.has(title));
      
      // If all 4 plans already exist, return them
      if (allPlansExist && existingPPLPlans.length === 4) {
        return res.json({ success: true, workouts: existingPPLPlans, count: existingPPLPlans.length });
      }

      const workouts = [
        // PULL DAY
        {
          title: "Push/Pull/Legs - Day 1: Pull",
          exercises: [
            { 
              name: "Pullups", 
              description: "Wide grip pullups for back width. Use assistance band if needed or add weight for advanced.", 
              sets: 4, 
              reps: "6-8", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps", "middle back"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "2 minutes", 
              equipment: "pull-up bar" 
            },
            { 
              name: "Dumbbell Rows", 
              description: "Single arm dumbbell rows for back thickness. Pull elbow back and squeeze at top.", 
              sets: 4, 
              reps: "10-12", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "rhomboids", "traps"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells, bench" 
            },
            { 
              name: "Cable Rows", 
              description: "Seated cable rows with neutral grip. Focus on squeezing shoulder blades together.", 
              sets: 4, 
              reps: "8-10", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["middle back", "lats", "rhomboids"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "cable machine" 
            },
            { 
              name: "Seated Machine Rows (Wide)", 
              description: "Wide grip machine rows for upper back development. Pull elbows wide.", 
              sets: 4, 
              reps: "8-10", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["upper back", "rear delts", "traps"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "90 seconds", 
              equipment: "row machine" 
            },
            { 
              name: "Lat Pulldown (Wide)", 
              description: "Wide grip lat pulldowns. Pull bar to upper chest with controlled motion.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "upper back"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "lat pulldown machine" 
            },
            { 
              name: "Dumbbell Curls (Preacher)", 
              description: "Preacher bench dumbbell curls for bicep isolation. Full range of motion.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["biceps brachii"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "preacher bench, dumbbells" 
            },
            { 
              name: "Hammer Curls", 
              description: "Neutral grip hammer curls for brachialis and forearm development.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["biceps", "forearms"], 
              muscleSubcategories: ["brachialis", "forearms"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells" 
            }
          ],
          totalDuration: 60,
          difficulty: "intermediate",
          focus: "back and bicep development"
        },

        // PUSH DAY
        {
          title: "Push/Pull/Legs - Day 2: Push",
          exercises: [
            { 
              name: "Decline Bench", 
              description: "Decline barbell bench press for lower chest development. Control the descent.", 
              sets: 5, 
              reps: "6-8", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["lower chest", "triceps", "front delts"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "2 minutes", 
              equipment: "barbell, decline bench" 
            },
            { 
              name: "Normal Bench", 
              description: "Flat barbell bench press for overall chest mass. Keep feet planted.", 
              sets: 4, 
              reps: "8-10", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["middle chest", "triceps", "front delts"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell, flat bench" 
            },
            { 
              name: "Pec Fly", 
              description: "Machine or cable pec flys for chest isolation. Focus on the squeeze.", 
              sets: 4, 
              reps: "10-12", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["middle chest", "inner chest"], 
              movementPattern: "fly", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "pec fly machine or cables" 
            },
            { 
              name: "Shoulder Press", 
              description: "Seated dumbbell or barbell shoulder press. Press straight up overhead.", 
              sets: 5, 
              reps: "6-8", 
              muscleGroups: ["shoulders", "triceps"], 
              muscleSubcategories: ["front delts", "side delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells or barbell, bench" 
            },
            { 
              name: "Lateral Raises", 
              description: "Dumbbell lateral raises for shoulder width. Raise to shoulder height.", 
              sets: 4, 
              reps: "10", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["side delts"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Tricep Rope Pulldown", 
              description: "Cable rope tricep pulldowns. Pull rope apart at bottom for full contraction.", 
              sets: 4, 
              reps: "10-12", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["triceps long head", "triceps lateral head"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cable machine, rope attachment" 
            },
            { 
              name: "Dips", 
              description: "Bodyweight or weighted dips. Lean forward slightly for chest emphasis.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["lower chest", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dip bars" 
            }
          ],
          totalDuration: 65,
          difficulty: "intermediate",
          focus: "chest, shoulders, and tricep strength"
        },

        // LEGS DAY
        {
          title: "Push/Pull/Legs - Day 3: Legs",
          exercises: [
            { 
              name: "Squats (Pendulum)", 
              description: "Pendulum squats for quad-focused leg development. Controlled descent and explosive drive.", 
              sets: 4, 
              reps: "8", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "intermediate", 
              restTime: "2 minutes", 
              equipment: "pendulum squat machine" 
            },
            { 
              name: "RDL", 
              description: "Romanian deadlifts for hamstring and glute development. Keep back straight, hinge at hips.", 
              sets: 4, 
              reps: "10", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell or dumbbells" 
            },
            { 
              name: "BSL", 
              description: "Bulgarian split squats (rear foot elevated). Excellent for quad and glute unilateral development.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells, bench" 
            },
            { 
              name: "Hip Thrusts", 
              description: "Barbell hip thrusts for maximum glute activation. Squeeze at the top.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell, bench" 
            },
            { 
              name: "Machine Leg Extension", 
              description: "Leg extensions for quad isolation. Full extension with controlled negative.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads"], 
              movementPattern: "extension", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg extension machine" 
            },
            { 
              name: "Machine Leg Curl", 
              description: "Leg curls for hamstring isolation. Control the weight on both phases.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["hamstrings"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg curl machine" 
            },
            { 
              name: "Calf Raises", 
              description: "Standing or seated calf raises. Full range of motion with peak contraction.", 
              sets: 5, 
              reps: "15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["calves"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "calf raise machine or dumbbells" 
            }
          ],
          totalDuration: 60,
          difficulty: "intermediate",
          focus: "complete leg development"
        },

        // CARDIO PROTOCOL
        {
          title: "Push/Pull/Legs - Cardio Protocol",
          exercises: [
            { 
              name: "Moderate Pace Cardio", 
              description: "Run or jog at moderate pace, 2-3 times per week. Max distance 5km. Target time: 15-20 minutes. Maintain consistent breathing and sustainable pace throughout.", 
              sets: 1, 
              reps: "15-20 min", 
              muscleGroups: ["cardiovascular", "legs"], 
              muscleSubcategories: ["heart", "lungs", "calves", "quads"], 
              movementPattern: "cardio", 
              difficulty: "intermediate", 
              restTime: "none", 
              equipment: "treadmill or outdoor track" 
            }
          ],
          totalDuration: 20,
          difficulty: "intermediate",
          focus: "cardiovascular conditioning"
        }
      ];

      const allWorkouts = [];
      
      // Only create plans that don't already exist
      for (const workout of workouts) {
        if (!existingTitles.has(workout.title)) {
          const created = await storage.createWorkoutPlan({
            userId: req.params.userId,
            title: workout.title,
            exercises: workout.exercises,
            totalDuration: workout.totalDuration,
            difficulty: workout.difficulty,
            focus: workout.focus
          });
          allWorkouts.push(created);
        } else {
          // Add existing workout to the result
          const existing = existingPPLPlans.find(p => p.title === workout.title);
          if (existing) {
            allWorkouts.push(existing);
          }
        }
      }

      res.json({ success: true, workouts: allWorkouts, count: allWorkouts.length });
    } catch (error) {
      console.error("Seed Push/Pull/Legs program error:", error);
      res.status(500).json({ error: "Failed to seed Push/Pull/Legs program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/for-the-ladies", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      // Check if plans already exist
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const existingLadiesPlans = existingPlans.filter(p => p.title?.startsWith('For The Ladies'));
      
      const expectedTitles = [
        'For The Ladies - Day 1: Glute Muscle Monday',
        'For The Ladies - Day 2: Back and Biceps Tuesday',
        'For The Ladies - Day 3: Leg Day Wednesday',
        'For The Ladies - Day 4: Chest and Triceps Thursday',
        'For The Ladies - Day 5: Glute Muscle Friday'
      ];
      
      // Check which plans already exist by title
      const existingTitles = new Set(existingLadiesPlans.map(p => p.title));
      const allPlansExist = expectedTitles.every(title => existingTitles.has(title));
      
      // If all 5 plans already exist, return them
      if (allPlansExist && existingLadiesPlans.length === 5) {
        return res.json({ success: true, workouts: existingLadiesPlans, count: existingLadiesPlans.length });
      }

      const workouts = [
        // DAY 1: GLUTE MUSCLE MONDAY
        {
          title: "For The Ladies - Day 1: Glute Muscle Monday",
          exercises: [
            { 
              name: "Hip Thrust on Smith Machine", 
              description: "3-4 sets of 8-12 reps. Last set: 8-8-8 Method (lighter weight). Progressive weight scheme across weeks.", 
              sets: 4, 
              reps: "8-12", 
              muscleGroups: ["legs", "glutes"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "smith machine, bench" 
            },
            { 
              name: "Romanian Deadlifts (RDLs)", 
              description: "3 sets of 10-12 reps. Focus on hip hinge pattern and hamstring stretch.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell or dumbbells" 
            },
            { 
              name: "Bulgarian Split Squats", 
              description: "3 sets of 10 reps per leg. Unilateral leg development for balance and glute activation.", 
              sets: 3, 
              reps: "10 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "dumbbells, bench" 
            },
            { 
              name: "Hip Abductions (Seated or Standing)", 
              description: "3 sets of 20 reps. Short rest (30-45 seconds). Targets outer glutes for hip stability.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["glutes"], 
              muscleSubcategories: ["gluteus medius", "outer glutes"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "30-45 seconds", 
              equipment: "hip abduction machine" 
            },
            { 
              name: "Hyperextensions", 
              description: "3 sets of 20 reps. Strengthens posterior chain - glutes, hamstrings, and lower back.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["back", "legs"], 
              muscleSubcategories: ["glutes", "hamstrings", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "hyperextension bench" 
            },
            { 
              name: "Stairmaster Finisher", 
              description: "15 minutes of steady-state cardio to finish with extra glute activation.", 
              sets: 1, 
              reps: "15 min", 
              muscleGroups: ["legs", "cardio"], 
              muscleSubcategories: ["glutes", "quads", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "stairmaster machine" 
            }
          ],
          totalDuration: 75,
          difficulty: "intermediate",
          focus: "glutes & lower body"
        },

        // DAY 2: BACK AND BICEPS TUESDAY
        {
          title: "For The Ladies - Day 2: Back and Biceps Tuesday",
          exercises: [
            { 
              name: "Pull-ups", 
              description: "3 sets of 10 reps. Use assisted machine if needed or add weight for progression.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps", "middle back"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "pull-up bar or assisted pull-up machine" 
            },
            { 
              name: "Bent Over Rows", 
              description: "3 sets of 12 reps. Hip hinge position, pull bar to lower chest/upper abs.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "rhomboids", "traps"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell" 
            },
            { 
              name: "Lat Pulldown", 
              description: "3 sets of 10-12 reps. Wide grip to emphasize lat width and back development.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "middle back"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "lat pulldown machine" 
            },
            { 
              name: "Rear Delt Flyes", 
              description: "3 sets of 12 reps. Cable or dumbbell flyes to target posterior deltoids.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["shoulders", "back"], 
              muscleSubcategories: ["rear delts", "upper back"], 
              movementPattern: "fly", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "cables or dumbbells" 
            },
            { 
              name: "Incline Dumbbell Curls", 
              description: "3 sets of 10-12 reps. Incline position provides greater bicep stretch and peak contraction.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["biceps long head"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "dumbbells, incline bench" 
            },
            { 
              name: "Hammer Curls", 
              description: "3 sets of 10-12 reps. Neutral grip targets brachialis and biceps thickness.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["biceps", "forearms"], 
              muscleSubcategories: ["brachialis", "biceps", "forearms"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Weighted Decline Sit-Ups", 
              description: "3 sets of 12 reps. Hold weight plate on chest for added resistance.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "upper abs"], 
              movementPattern: "rotation", 
              difficulty: "intermediate", 
              restTime: "45 seconds", 
              equipment: "decline bench, weight plate" 
            },
            { 
              name: "Lying Leg Raises", 
              description: "3 sets of 20 reps. Keep lower back pressed to floor, controlled movement.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["lower abs", "hip flexors"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "mat or bench" 
            },
            { 
              name: "Plank Hold", 
              description: "1 minute hold. Maintain straight body line from head to heels.", 
              sets: 1, 
              reps: "60 sec", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "obliques", "lower back"], 
              movementPattern: "isometric", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "mat" 
            }
          ],
          totalDuration: 70,
          difficulty: "intermediate",
          focus: "back & biceps"
        },

        // DAY 3: LEG DAY WEDNESDAY
        {
          title: "For The Ladies - Day 3: Leg Day Wednesday",
          exercises: [
            { 
              name: "Assisted Single Leg Press", 
              description: "2 sets of 15 reps per leg. Unilateral work to address muscle imbalances.", 
              sets: 2, 
              reps: "15 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "leg press machine" 
            },
            { 
              name: "Leg Press", 
              description: "4 sets of 10-12 reps. Progressive loading - start lighter, increase weight each set.", 
              sets: 4, 
              reps: "10-12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "leg press machine" 
            },
            { 
              name: "Seated Leg Extensions", 
              description: "3 sets of 12-15 reps. Isolation exercise for quadriceps development.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg extension machine" 
            },
            { 
              name: "Seated Leg Curls", 
              description: "3 sets of 10-12 reps. Targets hamstrings from a seated position for peak contraction.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["hamstrings"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg curl machine" 
            },
            { 
              name: "Seated Calf Raises", 
              description: "3-4 sets of 15-20 reps. Focuses on soleus muscle for calf thickness.", 
              sets: 4, 
              reps: "15-20", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["calves", "soleus"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "seated calf raise machine" 
            },
            { 
              name: "Weighted Decline Sit-Ups", 
              description: "3 sets of 12 reps. Ab finisher with weight plate for resistance.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs"], 
              movementPattern: "rotation", 
              difficulty: "intermediate", 
              restTime: "45 seconds", 
              equipment: "decline bench, weight plate" 
            },
            { 
              name: "Lying Leg Raises", 
              description: "3 sets of 12 reps. Lower ab focus with controlled tempo.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["lower abs"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "mat" 
            },
            { 
              name: "Plank Hold", 
              description: "1 minute hold for core stability.", 
              sets: 1, 
              reps: "60 sec", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "obliques"], 
              movementPattern: "isometric", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "mat" 
            }
          ],
          totalDuration: 70,
          difficulty: "intermediate",
          focus: "legs & quads"
        },

        // DAY 4: CHEST AND TRICEPS THURSDAY
        {
          title: "For The Ladies - Day 4: Chest and Triceps Thursday",
          exercises: [
            { 
              name: "Push-ups", 
              description: "2 sets of 15 reps. Bodyweight warm-up to activate chest and triceps.", 
              sets: 2, 
              reps: "15", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["middle chest", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "bodyweight" 
            },
            { 
              name: "Incline Dumbbell Press", 
              description: "4 sets of 10 reps. Progressive weight - gradually increase each set. Targets upper chest.", 
              sets: 4, 
              reps: "10", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["upper chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells, incline bench" 
            },
            { 
              name: "Flat Machine Press", 
              description: "3 sets of 10 reps. Controlled machine press for middle chest development.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["chest", "triceps"], 
              muscleSubcategories: ["middle chest", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "90 seconds", 
              equipment: "chest press machine" 
            },
            { 
              name: "Chest Flys (Cable or Machine)", 
              description: "3 sets of 12 reps. Isolation movement for chest stretch and contraction.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["middle chest", "inner chest"], 
              movementPattern: "fly", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cables or pec deck machine" 
            },
            { 
              name: "Dumbbell Lateral Raises", 
              description: "3 sets of 12 reps. Side delt focus for shoulder width and definition.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["side delts"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "dumbbells or cables" 
            },
            { 
              name: "Tricep Pushdowns (Rope or Bar)", 
              description: "3 sets of 12 reps. Cable pushdowns for tricep isolation.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["triceps lateral head"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "cable machine, rope or bar attachment" 
            },
            { 
              name: "Overhead Tricep Extensions", 
              description: "3 sets of 12-15 reps. Cable or dumbbell overhead extensions for long head emphasis.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["triceps long head"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "cable or dumbbells" 
            },
            { 
              name: "Weighted Decline Sit-Ups", 
              description: "3 sets of 12 reps. Core finisher with added resistance.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs"], 
              movementPattern: "rotation", 
              difficulty: "intermediate", 
              restTime: "45 seconds", 
              equipment: "decline bench, weight plate" 
            },
            { 
              name: "Lying Leg Raises", 
              description: "3 sets of 12 reps. Lower ab targeting.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["lower abs"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "mat" 
            },
            { 
              name: "Plank Hold", 
              description: "1 minute plank for core stability.", 
              sets: 1, 
              reps: "60 sec", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "obliques"], 
              movementPattern: "isometric", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "mat" 
            }
          ],
          totalDuration: 75,
          difficulty: "intermediate",
          focus: "chest & triceps"
        },

        // DAY 5: GLUTE MUSCLE FRIDAY
        {
          title: "For The Ladies - Day 5: Glute Muscle Friday",
          exercises: [
            { 
              name: "Hip Thrust on Smith Machine", 
              description: "3-4 sets of 8-12 reps. End-of-week glute session with progressive loading.", 
              sets: 4, 
              reps: "8-12", 
              muscleGroups: ["legs", "glutes"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "smith machine, bench" 
            },
            { 
              name: "Romanian Deadlifts (RDLs)", 
              description: "3 sets of 10-12 reps. Posterior chain focus - hamstrings and glutes.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell or dumbbells" 
            },
            { 
              name: "Bulgarian Split Squats", 
              description: "3 sets of 10 reps per leg. Unilateral glute and quad work.", 
              sets: 3, 
              reps: "10 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "dumbbells or kettlebells, bench" 
            },
            { 
              name: "Hyperextensions", 
              description: "3 sets of 20 reps. Glute and lower back strengthening.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["back", "legs"], 
              muscleSubcategories: ["glutes", "hamstrings", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "hyperextension bench" 
            },
            { 
              name: "Cable Kickbacks", 
              description: "3 sets of 12 reps per leg. Isolation exercise for glute activation and definition.", 
              sets: 3, 
              reps: "12 per leg", 
              muscleGroups: ["glutes"], 
              muscleSubcategories: ["glutes"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "cable machine with ankle strap" 
            },
            { 
              name: "Stairmaster Finisher", 
              description: "15 minutes to finish the week strong with glute-focused cardio.", 
              sets: 1, 
              reps: "15 min", 
              muscleGroups: ["legs", "cardio"], 
              muscleSubcategories: ["glutes", "quads", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "stairmaster machine" 
            }
          ],
          totalDuration: 75,
          difficulty: "intermediate",
          focus: "glutes & lower body"
        }
      ];

      const allWorkouts = [];
      
      // Only create plans that don't already exist
      for (const workout of workouts) {
        if (!existingTitles.has(workout.title)) {
          const created = await storage.createWorkoutPlan({
            userId: req.params.userId,
            title: workout.title,
            exercises: workout.exercises,
            totalDuration: workout.totalDuration,
            difficulty: workout.difficulty,
            focus: workout.focus
          });
          allWorkouts.push(created);
        } else {
          // Add existing workout to the result
          const existing = existingLadiesPlans.find(p => p.title === workout.title);
          if (existing) {
            allWorkouts.push(existing);
          }
        }
      }

      res.json({ success: true, workouts: allWorkouts, count: allWorkouts.length });
    } catch (error) {
      console.error("Seed For The Ladies program error:", error);
      res.status(500).json({ error: "Failed to seed For The Ladies program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/for-the-ladies-advanced", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const existingAdvancedPlans = existingPlans.filter(p => p.title?.startsWith('For The Ladies - Advanced'));
      
      const expectedTitles = [
        'For The Ladies - Advanced - Day 1: Glute Muscle Monday',
        'For The Ladies - Advanced - Day 2: Back and Biceps Tuesday',
        'For The Ladies - Advanced - Day 3: Leg Day Wednesday',
        'For The Ladies - Advanced - Day 4: Chest and Triceps Thursday',
        'For The Ladies - Advanced - Day 5: Glute Muscle Friday'
      ];
      
      const existingTitles = new Set(existingAdvancedPlans.map(p => p.title));
      const allPlansExist = expectedTitles.every(title => existingTitles.has(title));
      
      if (allPlansExist && existingAdvancedPlans.length === 5) {
        return res.json({ success: true, workouts: existingAdvancedPlans, count: existingAdvancedPlans.length });
      }

      const workouts = [
        // DAY 1: GLUTE MUSCLE MONDAY
        {
          title: "For The Ladies - Advanced - Day 1: Glute Muscle Monday",
          exercises: [
            { 
              name: "Hip Thrust on Smith Machine", 
              description: "3-4 sets of 8-12 reps. Progressive loading scheme: Week 4: 50-80kg | Week 6: 60-100kg | Week 10-14: 60-110kg. Focus on glute squeeze at top.",
              sets: 4, 
              reps: "8-12", 
              muscleGroups: ["legs", "glutes"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "advanced", 
              restTime: "90 seconds", 
              equipment: "smith machine, bench, barbell pad" 
            },
            { 
              name: "B-Stance Romanian Deadlifts (RDLs)", 
              description: "3 sets per leg with 12 reps. One foot slightly behind (B-stance) for increased glute/hamstring activation. Progressive: Week 4: 7-10kg | Week 10-14: 10-20kg dumbbells.",
              sets: 3, 
              reps: "12 per leg", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Squats", 
              description: "3 sets of 10 reps. Progressive loading: Week 12: 20-30kg | Week 14: 0-20kg (deload or technique focus).",
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell, squat rack" 
            },
            { 
              name: "Hyperextensions", 
              description: "3 sets of 20 reps. Hold weight plate at chest. Progressive: Week 4-14: 10-25kg. Focus on glute squeeze, not lower back.",
              sets: 3, 
              reps: "20", 
              muscleGroups: ["back", "legs"], 
              muscleSubcategories: ["glutes", "hamstrings", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "hyperextension bench, weight plate" 
            },
            { 
              name: "Step Ups", 
              description: "3 sets per leg with 12 reps. SLOW and controlled tempo (3-1-3). Progressive: 5-7.5kg dumbbells. Focus on glute activation.",
              sets: 3, 
              reps: "12 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "dumbbells, box or bench" 
            },
            { 
              name: "Stairmaster Finisher", 
              description: "15 minutes steady state cardio. Glute-focused - lean forward slightly, push through heels.",
              sets: 1, 
              reps: "15 min", 
              muscleGroups: ["legs", "cardio"], 
              muscleSubcategories: ["glutes", "quads", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "stairmaster machine" 
            }
          ],
          totalDuration: 75,
          difficulty: "advanced",
          focus: "glute development & lower body strength"
        },

        // DAY 2: BACK AND BICEPS TUESDAY
        {
          title: "For The Ladies - Advanced - Day 2: Back and Biceps Tuesday",
          exercises: [
            { 
              name: "Assisted Pull-ups", 
              description: "3 sets of 10 reps. Progressive assistance reduction: Week 2: 27.5-40kg assist | Week 10-12: 33-40kg assist. Focus on lat squeeze.",
              sets: 3, 
              reps: "10", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps", "rear delts"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "2 minutes", 
              equipment: "assisted pull-up machine or bands" 
            },
            { 
              name: "Seated Cable Rows", 
              description: "3 sets of 12 reps. Progressive: Week 6: 13.75-17.50kg | Week 10-12: 27.5-42.5kg. Pull to lower chest, squeeze shoulder blades.",
              sets: 3, 
              reps: "12", 
              muscleGroups: ["back"], 
              muscleSubcategories: ["lats", "rhomboids", "middle back"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "cable machine with close grip handle" 
            },
            { 
              name: "Face Pulls", 
              description: "3 sets of 10-12 reps. Progressive: Week 6: 10-17.50kg | Week 12: 10-21kg. Pull to face level, external rotation at end.",
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["shoulders", "back"], 
              muscleSubcategories: ["rear delts", "upper back", "rotator cuff"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "cable machine with rope attachment" 
            },
            { 
              name: "Rear Delt Flyes", 
              description: "3 sets of 12 reps. Progressive: Week 6-12: 12-14.5kg dumbbells or 1.25kg cable stack per side. Chest supported or cables.",
              sets: 3, 
              reps: "12", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["rear delts"], 
              movementPattern: "fly", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "dumbbells or cables" 
            },
            { 
              name: "Cable Curls", 
              description: "3 sets of 10-12 reps. Progressive: Week 6: 7.50-10kg | Week 12: 6.25-11.25kg. Strict form, control eccentric.",
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["biceps brachii"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cable machine with straight bar" 
            },
            { 
              name: "Hammer Curls", 
              description: "3 sets of 10-12 reps. Progressive: Week 6-12: 4-7kg dumbbells. Neutral grip, targets brachialis and forearms.",
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["brachialis", "forearms"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Weighted Plank Hold", 
              description: "2-3 sets of 30-60 seconds. Add plate on back for progression. Core finisher.",
              sets: 3, 
              reps: "45 sec", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "obliques"], 
              movementPattern: "isometric", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "mat, weight plate" 
            }
          ],
          totalDuration: 70,
          difficulty: "advanced",
          focus: "back thickness & bicep development"
        },

        // DAY 3: LEG DAY WEDNESDAY
        {
          title: "For The Ladies - Advanced - Day 3: Leg Day Wednesday",
          exercises: [
            { 
              name: "Single Leg Press", 
              description: "2 sets of 15 reps per leg. Progressive: Week 4-6: 10-15kg per leg | Week 12-14: bodyweight/no weight focus. Unilateral leg development.",
              sets: 2, 
              reps: "15 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "leg press machine" 
            },
            { 
              name: "Leg Press", 
              description: "4 sets of 10-12 reps. Progressive loading: Week 4: 120-140kg | Week 10-12: 140-180kg | Week 14: deload 45-65kg. Feet high and wide for glutes.",
              sets: 4, 
              reps: "10-12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "push", 
              difficulty: "advanced", 
              restTime: "2 minutes", 
              equipment: "leg press machine" 
            },
            { 
              name: "Seated Leg Extensions", 
              description: "3 sets of 12-15 reps. Progressive: Week 4: 33-40kg | Week 12: 54-75kg. Quad isolation, control the negative.",
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads"], 
              movementPattern: "isolation", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "leg extension machine" 
            },
            { 
              name: "Lying Leg Curls", 
              description: "3 sets of 10-12 reps. Progressive: Week 4: 25-42kg | Week 12: 32-53kg. Hamstring isolation, squeeze at top.",
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["hamstrings"], 
              movementPattern: "isolation", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "lying leg curl machine" 
            },
            { 
              name: "Standing Calf Raises", 
              description: "3-4 sets of 15-20 reps. Progressive: Week 4-12: 35-95kg. Full range of motion, stretch at bottom, squeeze at top.",
              sets: 4, 
              reps: "15-20", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["calves", "gastrocnemius"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "standing calf raise machine" 
            },
            { 
              name: "Cable Crunches", 
              description: "3 sets of 15 reps. Ab finisher with cable for constant tension. Focus on core contraction.",
              sets: 3, 
              reps: "15", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs"], 
              movementPattern: "rotation", 
              difficulty: "intermediate", 
              restTime: "45 seconds", 
              equipment: "cable machine with rope" 
            }
          ],
          totalDuration: 70,
          difficulty: "advanced",
          focus: "quad & hamstring development"
        },

        // DAY 4: CHEST AND TRICEPS THURSDAY
        {
          title: "For The Ladies - Advanced - Day 4: Chest and Triceps Thursday",
          exercises: [
            { 
              name: "Light Incline Machine Press", 
              description: "2 sets of 15 reps. Warm-up sets: Week 10-14: 20-30kg. Activate chest with lighter weight, higher reps.",
              sets: 2, 
              reps: "15", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["upper chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "incline chest press machine" 
            },
            { 
              name: "Incline Dumbbell Press", 
              description: "4 sets of 10 reps. Progressive loading per set: Week 10: 7-12.5kg | Week 14: 7-12.5kg. Increase weight each set.",
              sets: 4, 
              reps: "10", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["upper chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells, incline bench" 
            },
            { 
              name: "Smith Machine Press or Barbell Bench Press", 
              description: "3 sets of 10 reps. Progressive: Week 4-10: 0-5kg per side | Week 14: 0-5kg. Focus on form and chest activation.",
              sets: 3, 
              reps: "10", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["middle chest", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "2 minutes", 
              equipment: "smith machine or barbell, bench" 
            },
            { 
              name: "Chest Flys (Cable or Dumbbell)", 
              description: "3 sets of 12 reps. Progressive: Week 4-10: 2.50-3.75kg per cable | Week 14: 12.5-26kg machine. Stretch and squeeze.",
              sets: 3, 
              reps: "12", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["middle chest", "inner chest"], 
              movementPattern: "fly", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "cables or dumbbells" 
            },
            { 
              name: "Tricep Pushdowns (Rope or Bar)", 
              description: "3 sets of 12 reps. Progressive: Week 4: 12-17.5kg | Week 10-14: 7.50-15kg. Lock elbows, extend fully.",
              sets: 3, 
              reps: "12", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cable machine with rope or bar" 
            },
            { 
              name: "Overhead Tricep Extensions (Cable or Dumbbell)", 
              description: "3 sets of 12-15 reps. Progressive: Week 4-14: 2.50-5kg cable. Stretch triceps at bottom, full extension at top.",
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["long head triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "cable machine or dumbbell" 
            },
            { 
              name: "Hanging Knee Raises", 
              description: "3 sets of 12 reps. Ab finisher - focus on lower abs. Control the swing.",
              sets: 3, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["lower abs", "hip flexors"], 
              movementPattern: "rotation", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "pull-up bar or captain's chair" 
            }
          ],
          totalDuration: 75,
          difficulty: "advanced",
          focus: "upper chest & tricep definition"
        },

        // DAY 5: GLUTE MUSCLE FRIDAY
        {
          title: "For The Ladies - Advanced - Day 5: Glute Muscle Friday",
          exercises: [
            { 
              name: "Hip Thrust on Smith Machine", 
              description: "3-4 sets of 8-12 reps. Progressive: Week 4: 60-100kg | Week 12-14: 70-100kg. End week strong with heavy glute work.",
              sets: 4, 
              reps: "8-12", 
              muscleGroups: ["legs", "glutes"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "advanced", 
              restTime: "2 minutes", 
              equipment: "smith machine, bench, barbell pad" 
            },
            { 
              name: "B-Stance RDLs", 
              description: "3 sets of 10-12 reps per leg. Week 10-12: 10-20kg dumbbells. B-stance for maximum glute/hamstring stretch.",
              sets: 3, 
              reps: "10-12 per leg", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Squats", 
              description: "3 sets of 10 reps. Progressive: Week 12: 10-40kg. Focus on depth and glute activation.",
              sets: 3, 
              reps: "10", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "barbell, squat rack" 
            },
            { 
              name: "Hyperextensions", 
              description: "3 sets of 20 reps. Week 12: 10-25kg weight plate. Glute squeeze, not lower back arch.",
              sets: 3, 
              reps: "20", 
              muscleGroups: ["back", "legs"], 
              muscleSubcategories: ["glutes", "hamstrings", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "hyperextension bench, weight plate" 
            },
            { 
              name: "Cable Step Ups - 8-8-8 Method", 
              description: "3 sets of 12 per leg. Last set: 8-8-8 Method (8 reps, drop weight, 8 reps, drop weight, 8 reps). Week 12: 5-7.5kg attachment.",
              sets: 3, 
              reps: "12 per leg (last set 8-8-8)", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes"], 
              movementPattern: "lunge", 
              difficulty: "advanced", 
              restTime: "90 seconds", 
              equipment: "cable machine with ankle strap, box or bench" 
            },
            { 
              name: "Stairmaster Finisher", 
              description: "15 minutes. End the week with glute-focused cardio. Lean forward, push through heels.",
              sets: 1, 
              reps: "15 min", 
              muscleGroups: ["legs", "cardio"], 
              muscleSubcategories: ["glutes", "quads", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "stairmaster machine" 
            }
          ],
          totalDuration: 75,
          difficulty: "advanced",
          focus: "glute activation & lower body finisher"
        }
      ];

      const allWorkouts = [];
      
      for (const workout of workouts) {
        if (!existingTitles.has(workout.title)) {
          const created = await storage.createWorkoutPlan({
            userId: req.params.userId,
            title: workout.title,
            exercises: workout.exercises,
            totalDuration: workout.totalDuration,
            difficulty: workout.difficulty,
            focus: workout.focus
          });
          allWorkouts.push(created);
        } else {
          const existing = existingAdvancedPlans.find(p => p.title === workout.title);
          if (existing) {
            allWorkouts.push(existing);
          }
        }
      }

      res.json({ success: true, workouts: allWorkouts, count: allWorkouts.length });
    } catch (error) {
      console.error("Seed For The Ladies Advanced program error:", error);
      res.status(500).json({ error: "Failed to seed For The Ladies Advanced program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/shoulder-rehab", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const existingShoulderRehabPlans = existingPlans.filter(p => p.title?.startsWith('Shoulder Rehab'));
      
      const expectedTitles = [
        'Shoulder Rehab - Day 1: Shoulder Activation',
        'Shoulder Rehab - Day 2: Lower Body & Shoulder Rotations',
        'Shoulder Rehab - Day 3: LISS Cardio',
        'Shoulder Rehab - Day 4: Upper Body Push/Pull',
        'Shoulder Rehab - Day 5: Lower Body Power'
      ];
      
      const existingTitles = new Set(existingShoulderRehabPlans.map(p => p.title));
      const allPlansExist = expectedTitles.every(title => existingTitles.has(title));
      
      if (allPlansExist && existingShoulderRehabPlans.length === 5) {
        return res.json({ success: true, workouts: existingShoulderRehabPlans, count: existingShoulderRehabPlans.length });
      }

      const workouts = [
        // DAY 1: Shoulder Activation
        {
          title: "Shoulder Rehab - Day 1: Shoulder Activation",
          exercises: [
            { 
              name: "Bent Over Lateral Raises", 
              description: "Bent over lateral raises for rear deltoid activation. Lean forward at 45 degrees and raise dumbbells to the side with controlled motion.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["rear delts", "middle delts"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells" 
            },
            { 
              name: "Overhead Stick Press", 
              description: "Overhead press using a stick or light bar. Focus on shoulder mobility and range of motion. Great for warming up the shoulders.", 
              sets: 4, 
              reps: "15", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["front delts", "middle delts", "rotator cuff"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "stick or light bar" 
            },
            { 
              name: "Plate Holds", 
              description: "Isometric hold with weight plate. Hold plate with arms extended in front. Builds shoulder endurance and stability.", 
              sets: 3, 
              reps: "15 seconds", 
              muscleGroups: ["shoulders", "core"], 
              muscleSubcategories: ["front delts", "middle delts", "core"], 
              movementPattern: "isometric hold", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "weight plate" 
            },
            { 
              name: "Reverse Flys", 
              description: "Reverse flys for rear deltoid development. Use cables or dumbbells. Focus on squeezing shoulder blades together.", 
              sets: 3, 
              reps: "15", 
              muscleGroups: ["shoulders", "back"], 
              muscleSubcategories: ["rear delts", "upper back"], 
              movementPattern: "fly", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells or cables" 
            },
            { 
              name: "Scapular Raises", 
              description: "Scapular elevation exercise for upper trap and scapular stability. Raise shoulders up toward ears in controlled motion.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["shoulders", "back"], 
              muscleSubcategories: ["upper traps", "scapular stabilizers"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "dumbbells or bodyweight" 
            },
            { 
              name: "Treadmill LISS", 
              description: "Low Intensity Steady State cardio on treadmill. Maintain steady pace at comfortable incline. Duration: 10-15 minutes.", 
              sets: 1, 
              reps: "10-15 min", 
              muscleGroups: ["cardiovascular", "legs"], 
              muscleSubcategories: ["heart", "lungs", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "treadmill" 
            }
          ],
          totalDuration: 40,
          difficulty: "beginner",
          focus: "shoulder activation and mobility"
        },

        // DAY 2: Lower Body & Shoulder Rotations
        {
          title: "Shoulder Rehab - Day 2: Lower Body & Shoulder Rotations",
          exercises: [
            { 
              name: "Hip Abductions", 
              description: "Hip abductions for glute medius activation. Control the movement on both concentric and eccentric phases.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["glutes", "hip abductors"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cable machine or resistance band" 
            },
            { 
              name: "Hyperextensions", 
              description: "Back extensions for lower back and glute strength. Controlled tempo with squeeze at top.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["back", "legs"], 
              muscleSubcategories: ["lower back", "glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "hyperextension bench" 
            },
            { 
              name: "Leg Extensions", 
              description: "Quad isolation exercise. Full extension with controlled negative.", 
              sets: 3, 
              reps: "15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads"], 
              movementPattern: "extension", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg extension machine" 
            },
            { 
              name: "Laying Leg Curls", 
              description: "Hamstring isolation. Control the weight on both phases, don't let momentum take over.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["hamstrings"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "leg curl machine" 
            },
            { 
              name: "Circular Motion Shoulder Rotations", 
              description: "Gentle shoulder mobility exercise with circular motions. 6 reps each direction per arm. Focus on full range of motion without pain.", 
              sets: 3, 
              reps: "6 each arm", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["rotator cuff", "deltoids"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "bodyweight or light dumbbells" 
            },
            { 
              name: "Plate Curls", 
              description: "Bicep curls using a weight plate. Controlled movement with full range of motion. 15 reps per arm.", 
              sets: 3, 
              reps: "15 each arm", 
              muscleGroups: ["arms"], 
              muscleSubcategories: ["biceps", "forearms"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "weight plate" 
            }
          ],
          totalDuration: 45,
          difficulty: "beginner",
          focus: "lower body strength with shoulder mobility"
        },

        // DAY 3: LISS Cardio
        {
          title: "Shoulder Rehab - Day 3: LISS Cardio",
          exercises: [
            { 
              name: "Stair Master / Treadmill Max Incline LISS", 
              description: "Low Intensity Steady State cardio. Use stair master or treadmill at maximum incline with slow, steady pace. Maintain heart rate at 60-70% max. Duration: 20-30 minutes.", 
              sets: 1, 
              reps: "20-30 min", 
              muscleGroups: ["cardiovascular", "legs"], 
              muscleSubcategories: ["heart", "lungs", "glutes", "hamstrings", "calves"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "stair master or treadmill" 
            }
          ],
          totalDuration: 30,
          difficulty: "beginner",
          focus: "cardiovascular conditioning and recovery"
        },

        // DAY 4: Upper Body Push/Pull
        {
          title: "Shoulder Rehab - Day 4: Upper Body Push/Pull",
          exercises: [
            { 
              name: "Wide Hand Wall Pushups", 
              description: "Wall pushups with wide hand placement. Modified pushup variation that's shoulder-friendly. Perform 15 reps.", 
              sets: 4, 
              reps: "15", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "wall" 
            },
            { 
              name: "Close Hand Wall Pushups", 
              description: "Wall pushups with close hand placement (hands together). Emphasizes triceps. Perform 15 reps.", 
              sets: 4, 
              reps: "15", 
              muscleGroups: ["chest", "triceps", "shoulders"], 
              muscleSubcategories: ["inner chest", "triceps", "front delts"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "wall" 
            },
            { 
              name: "Machine Pec Flys", 
              description: "Chest fly on machine for pec isolation. Controlled movement with focus on stretch and contraction.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["chest"], 
              muscleSubcategories: ["middle chest", "inner chest"], 
              movementPattern: "fly", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "pec deck machine" 
            },
            { 
              name: "Tricep Extension", 
              description: "Overhead or cable tricep extensions. Focus on full range of motion without shoulder discomfort.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["arms"], 
              muscleSubcategories: ["triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "cable machine or dumbbells" 
            },
            { 
              name: "Around the Worlds", 
              description: "Shoulder mobility exercise with light dumbbells. Controlled circular motion around the body. Great for shoulder health and mobility.", 
              sets: 3, 
              reps: "20", 
              muscleGroups: ["shoulders"], 
              muscleSubcategories: ["deltoids", "rotator cuff"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "light dumbbells" 
            },
            { 
              name: "Reverse Grip Pulldowns", 
              description: "Lat pulldowns with reverse (supinated) grip. Emphasizes biceps and lower lats. Control the weight, don't use momentum.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["back", "arms"], 
              muscleSubcategories: ["lats", "biceps"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "cable lat pulldown machine" 
            }
          ],
          totalDuration: 50,
          difficulty: "beginner",
          focus: "upper body push/pull with shoulder-friendly exercises"
        },

        // DAY 5: Lower Body Power
        {
          title: "Shoulder Rehab - Day 5: Lower Body Power",
          exercises: [
            { 
              name: "Goblet Squats", 
              description: "Hold a dumbbell or kettlebell at chest level and perform deep squats. Keep chest up and core tight. Great beginner-friendly squat variation.", 
              sets: 4, 
              reps: "12", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "core"], 
              movementPattern: "squat", 
              difficulty: "beginner", 
              restTime: "90 seconds", 
              equipment: "dumbbell or kettlebell" 
            },
            { 
              name: "Walking Lunges", 
              description: "Forward walking lunges alternating legs. Keep front knee behind toes and back knee close to ground. Builds single-leg strength and balance.", 
              sets: 3, 
              reps: "10 each leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "lunge", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells (optional)" 
            },
            { 
              name: "Leg Press", 
              description: "Machine leg press with feet shoulder-width apart. Push through heels and don't lock out knees at the top. Great for overall leg development.", 
              sets: 4, 
              reps: "15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "beginner", 
              restTime: "90 seconds", 
              equipment: "leg press machine" 
            },
            { 
              name: "Romanian Deadlifts", 
              description: "Hip hinge movement with slight knee bend. Lower weight by pushing hips back, feel stretch in hamstrings. Keep back neutral throughout.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "90 seconds", 
              equipment: "dumbbells or barbell" 
            },
            { 
              name: "Standing Calf Raises", 
              description: "Rise up on toes, hold briefly, then lower with control. Focus on full range of motion and muscle contraction.", 
              sets: 4, 
              reps: "15-20", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["calves"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "calf raise machine or dumbbells" 
            },
            { 
              name: "Glute Bridges", 
              description: "Lie on back with knees bent, feet flat. Lift hips by squeezing glutes, hold at top. Excellent for glute activation and hip mobility.", 
              sets: 3, 
              reps: "15", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["glutes", "hamstrings"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "bodyweight or barbell" 
            }
          ],
          totalDuration: 50,
          difficulty: "beginner",
          focus: "comprehensive lower body strength and power"
        }
      ];

      const allWorkouts = [];
      
      for (const workout of workouts) {
        if (!existingTitles.has(workout.title)) {
          const created = await storage.createWorkoutPlan({
            userId: req.params.userId,
            title: workout.title,
            exercises: workout.exercises,
            totalDuration: workout.totalDuration,
            difficulty: workout.difficulty,
            focus: workout.focus
          });
          allWorkouts.push(created);
        } else {
          const existing = existingShoulderRehabPlans.find(p => p.title === workout.title);
          if (existing) {
            allWorkouts.push(existing);
          }
        }
      }

      res.json({ success: true, workouts: allWorkouts, count: allWorkouts.length });
    } catch (error) {
      console.error("Seed Shoulder Rehab program error:", error);
      res.status(500).json({ error: "Failed to seed Shoulder Rehab program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/postpartum-recovery", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const existingPlans = await storage.getWorkoutPlans(req.params.userId);
      const existingPostpartumPlans = existingPlans.filter(p => p.title?.startsWith('Nurture & Rebuild: Core Restoration Program'));
      
      const expectedTitles = [
        'Nurture & Rebuild: Core Restoration Program - Week 1-2: Gentle Foundation',
        'Nurture & Rebuild: Core Restoration Program - Week 3-4: Core Rebuilding',
        'Nurture & Rebuild: Core Restoration Program - Week 5-6: Strength Building',
        'Nurture & Rebuild: Core Restoration Program - Week 7-8: Confidence Builder'
      ];
      
      const existingTitles = new Set(existingPostpartumPlans.map(p => p.title));
      const allPlansExist = expectedTitles.every(title => existingTitles.has(title));
      
      if (allPlansExist && existingPostpartumPlans.length === 4) {
        return res.json({ success: true, workouts: existingPostpartumPlans, count: existingPostpartumPlans.length });
      }

      const workouts = [
        // WEEK 1-2: Gentle Foundation (Days 1-14 postpartum, after medical clearance)
        {
          title: "Nurture & Rebuild: Core Restoration Program - Week 1-2: Gentle Foundation",
          exercises: [
            { 
              name: "Diaphragmatic Breathing", 
              description: "Lie on your back with knees bent. Place one hand on chest, one on belly. Breathe deeply through nose, allowing belly to rise. Exhale slowly. This reconnects you with your core and promotes healing.", 
              sets: 3, 
              reps: "10 breaths", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["diaphragm", "transverse abdominis"], 
              movementPattern: "breathing", 
              difficulty: "beginner", 
              restTime: "30 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Pelvic Floor Activation (Kegels)", 
              description: "Squeeze pelvic floor muscles as if stopping urination mid-flow. Hold for 5-10 seconds, then release. Essential for postpartum recovery and preventing incontinence.", 
              sets: 3, 
              reps: "10 holds", 
              muscleGroups: ["pelvic floor"], 
              muscleSubcategories: ["pelvic floor muscles"], 
              movementPattern: "isometric hold", 
              difficulty: "beginner", 
              restTime: "30 seconds", 
              equipment: "bodyweight" 
            },
            { 
              name: "Gentle Pelvic Tilts", 
              description: "Lie on back with knees bent. Gently tilt pelvis to flatten lower back against floor, engaging abs. Hold 3 seconds. This safely activates deep core muscles.", 
              sets: 2, 
              reps: "12", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["lower abs", "lower back"], 
              movementPattern: "rotation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Gentle Walking", 
              description: "Low-impact cardio to promote circulation and mood. Start with 10 minutes and gradually increase. Listen to your body and avoid overexertion.", 
              sets: 1, 
              reps: "10-15 min", 
              muscleGroups: ["legs", "cardiovascular"], 
              muscleSubcategories: ["calves", "quads", "heart"], 
              movementPattern: "cardio", 
              difficulty: "beginner", 
              restTime: "none", 
              equipment: "comfortable shoes" 
            },
            { 
              name: "Seated Marching", 
              description: "Sit tall in a chair. Lift one knee at a time in marching motion. Gentle core and hip flexor activation without strain.", 
              sets: 2, 
              reps: "20 total (10 per leg)", 
              muscleGroups: ["core", "legs"], 
              muscleSubcategories: ["hip flexors", "lower abs"], 
              movementPattern: "combination", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "chair" 
            },
            { 
              name: "Wall Push-Ups", 
              description: "Stand arm's length from wall. Place hands on wall at shoulder height. Bend elbows to bring chest toward wall, then push back. Safe upper body strengthening.", 
              sets: 2, 
              reps: "10-12", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["middle chest", "front delts"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "wall" 
            }
          ],
          totalDuration: 20,
          difficulty: "beginner",
          focus: "gentle postpartum recovery, pelvic floor activation, and breathing"
        },

        // WEEK 3-4: Core Rebuilding
        {
          title: "Nurture & Rebuild: Core Restoration Program - Week 3-4: Core Rebuilding",
          exercises: [
            { 
              name: "Dead Bug Exercise", 
              description: "Lie on back with arms extended toward ceiling and knees bent at 90 degrees. Slowly lower opposite arm and leg while keeping back flat. Safe core exercise that protects diastasis recti.", 
              sets: 3, 
              reps: "8 per side", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "transverse abdominis"], 
              movementPattern: "combination", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Modified Bird Dog", 
              description: "Start on hands and knees. Extend one arm forward and opposite leg back, keeping core stable. Hold 3 seconds. Excellent for core stability and balance.", 
              sets: 3, 
              reps: "10 per side", 
              muscleGroups: ["core", "back"], 
              muscleSubcategories: ["lower back", "abs", "glutes"], 
              movementPattern: "combination", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Glute Bridges", 
              description: "Lie on back with knees bent, feet flat. Lift hips toward ceiling, squeezing glutes. Hold at top for 2 seconds. Strengthens glutes and posterior chain safely.", 
              sets: 3, 
              reps: "15", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["glutes", "hamstrings", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Bodyweight Squats", 
              description: "Stand with feet shoulder-width apart. Lower down as if sitting in a chair, keeping chest up. Only go as low as comfortable. Rebuilds leg strength.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "squat", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "bodyweight" 
            },
            { 
              name: "Standing Side Leg Lifts", 
              description: "Hold onto a chair for support. Lift one leg out to the side, keeping body upright. Targets outer hips and glutes for stability.", 
              sets: 2, 
              reps: "12 per leg", 
              muscleGroups: ["legs"], 
              muscleSubcategories: ["glutes", "hip abductors"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "chair for support" 
            },
            { 
              name: "Incline Push-Ups", 
              description: "Hands on elevated surface (bench, counter). Perform push-ups with controlled movement. Easier than regular push-ups while building upper body strength.", 
              sets: 2, 
              reps: "10-12", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["lower chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "bench or counter" 
            },
            { 
              name: "Cat-Cow Stretches", 
              description: "On hands and knees, alternate between arching back (cow) and rounding back (cat). Gentle spinal mobility and core activation.", 
              sets: 2, 
              reps: "10 cycles", 
              muscleGroups: ["back", "core"], 
              muscleSubcategories: ["spinal erectors", "abs"], 
              movementPattern: "combination", 
              difficulty: "beginner", 
              restTime: "45 seconds", 
              equipment: "yoga mat" 
            }
          ],
          totalDuration: 30,
          difficulty: "beginner",
          focus: "core rebuilding, pelvic floor strength, and functional movement"
        },

        // WEEK 5-6: Strength Building
        {
          title: "Nurture & Rebuild: Core Restoration Program - Week 5-6: Strength Building",
          exercises: [
            { 
              name: "Goblet Squats", 
              description: "Hold a light dumbbell or kettlebell at chest. Squat down keeping chest up and core engaged. Builds leg strength with safe load.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["quads", "glutes", "core"], 
              movementPattern: "squat", 
              difficulty: "beginner", 
              restTime: "75 seconds", 
              equipment: "dumbbell (8-15 lbs) or kettlebell" 
            },
            { 
              name: "Dumbbell Romanian Deadlifts", 
              description: "Hold dumbbells in front of thighs. Hinge at hips, lowering weights along legs while keeping back straight. Feel stretch in hamstrings. Strengthens posterior chain.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["legs", "back"], 
              muscleSubcategories: ["hamstrings", "glutes", "lower back"], 
              movementPattern: "hinge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells (8-15 lbs each)" 
            },
            { 
              name: "Plank Hold", 
              description: "Forearm plank position with body in straight line from head to heels. Engage core and breathe. Build time gradually. Safe for postpartum core strengthening.", 
              sets: 3, 
              reps: "15-30 seconds", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["abs", "transverse abdominis", "lower back"], 
              movementPattern: "isometric hold", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Reverse Lunges", 
              description: "Step one foot back into lunge position. Lower until both knees at 90 degrees. Push through front heel to return. Easier on knees than forward lunges.", 
              sets: 3, 
              reps: "10 per leg", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "75 seconds", 
              equipment: "bodyweight or light dumbbells" 
            },
            { 
              name: "Dumbbell Shoulder Press", 
              description: "Seated or standing, press dumbbells overhead from shoulder height. Control on the way down. Builds upper body strength safely.", 
              sets: 3, 
              reps: "10-12", 
              muscleGroups: ["shoulders", "triceps"], 
              muscleSubcategories: ["front delts", "middle delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells (5-10 lbs each)" 
            },
            { 
              name: "Bent-Over Dumbbell Rows", 
              description: "Hinge at hips, hold dumbbells with arms extended. Pull weights to ribcage, squeezing shoulder blades. Strengthens back and improves posture.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "rhomboids", "biceps"], 
              movementPattern: "pull", 
              difficulty: "beginner", 
              restTime: "75 seconds", 
              equipment: "dumbbells (8-12 lbs each)" 
            },
            { 
              name: "Side Plank Hold", 
              description: "Lie on side propped on forearm. Lift hips to create straight line from head to feet. Hold. Strengthens obliques and core stability.", 
              sets: 2, 
              reps: "15-20 seconds per side", 
              muscleGroups: ["core"], 
              muscleSubcategories: ["obliques", "transverse abdominis"], 
              movementPattern: "isometric hold", 
              difficulty: "intermediate", 
              restTime: "45 seconds", 
              equipment: "yoga mat" 
            }
          ],
          totalDuration: 35,
          difficulty: "intermediate",
          focus: "building strength, improving posture, and increasing confidence"
        },

        // WEEK 7-8: Confidence Builder (Gym-Ready)
        {
          title: "Nurture & Rebuild: Core Restoration Program - Week 7-8: Confidence Builder",
          exercises: [
            { 
              name: "Dumbbell Chest Press", 
              description: "Lie on bench or floor with dumbbells. Press weights up from chest to full extension. Lower with control. Builds chest and tricep strength.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["chest", "shoulders", "triceps"], 
              muscleSubcategories: ["middle chest", "front delts", "triceps"], 
              movementPattern: "push", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells (10-15 lbs each), bench" 
            },
            { 
              name: "Bulgarian Split Squats", 
              description: "Rear foot elevated on bench behind you. Lower into single-leg squat. Challenging unilateral leg exercise that builds strength and balance.", 
              sets: 3, 
              reps: "10 per leg", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "bench, optional dumbbells (5-15 lbs each)" 
            },
            { 
              name: "Cable or Band Lat Pulldowns", 
              description: "Grip bar overhead, pull down to upper chest while squeezing shoulder blades. Builds back width and improves posture.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["back", "biceps"], 
              muscleSubcategories: ["lats", "biceps"], 
              movementPattern: "pull", 
              difficulty: "intermediate", 
              restTime: "75 seconds", 
              equipment: "cable machine or resistance band" 
            },
            { 
              name: "Walking Lunges with Dumbbells", 
              description: "Lunge forward alternating legs across room. Hold dumbbells at sides. Functional movement that builds leg strength and coordination.", 
              sets: 3, 
              reps: "20 steps total (10 per leg)", 
              muscleGroups: ["legs", "core"], 
              muscleSubcategories: ["quads", "glutes", "hamstrings"], 
              movementPattern: "lunge", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells (8-12 lbs each)" 
            },
            { 
              name: "Cable or Dumbbell Bicep Curls", 
              description: "Standing with dumbbells or cable. Curl weights up keeping elbows stationary. Control on the way down. Builds arm definition.", 
              sets: 3, 
              reps: "12-15", 
              muscleGroups: ["biceps"], 
              muscleSubcategories: ["biceps"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbells (8-12 lbs each) or cable" 
            },
            { 
              name: "Overhead Tricep Extension", 
              description: "Hold one dumbbell overhead with both hands. Lower behind head by bending elbows. Extend back up. Builds tricep strength.", 
              sets: 3, 
              reps: "12", 
              muscleGroups: ["triceps"], 
              muscleSubcategories: ["triceps long head"], 
              movementPattern: "isolation", 
              difficulty: "beginner", 
              restTime: "60 seconds", 
              equipment: "dumbbell (8-15 lbs)" 
            },
            { 
              name: "Plank to Downward Dog", 
              description: "Start in plank. Push hips up and back into downward dog position. Return to plank. Dynamic core and shoulder strengthening with mobility.", 
              sets: 3, 
              reps: "10", 
              muscleGroups: ["core", "shoulders"], 
              muscleSubcategories: ["abs", "shoulders", "hamstrings"], 
              movementPattern: "combination", 
              difficulty: "intermediate", 
              restTime: "60 seconds", 
              equipment: "yoga mat" 
            },
            { 
              name: "Farmer's Carry", 
              description: "Hold heavy dumbbells or kettlebells at sides. Walk 30-40 feet with good posture. Functional full-body strength and core stability.", 
              sets: 3, 
              reps: "30-40 feet", 
              muscleGroups: ["full body", "core"], 
              muscleSubcategories: ["forearms", "core", "traps"], 
              movementPattern: "carry", 
              difficulty: "intermediate", 
              restTime: "90 seconds", 
              equipment: "dumbbells or kettlebells (20-30 lbs each)" 
            }
          ],
          totalDuration: 40,
          difficulty: "intermediate",
          focus: "gym-ready strength, confidence building, and full-body conditioning"
        }
      ];

      const allWorkouts = [];
      
      for (const workout of workouts) {
        if (!existingTitles.has(workout.title)) {
          const created = await storage.createWorkoutPlan({
            userId: req.params.userId,
            title: workout.title,
            exercises: workout.exercises,
            totalDuration: workout.totalDuration,
            difficulty: workout.difficulty,
            focus: workout.focus
          });
          allWorkouts.push(created);
        } else {
          const existing = existingPostpartumPlans.find(p => p.title === workout.title);
          if (existing) {
            allWorkouts.push(existing);
          }
        }
      }

      res.json({ success: true, workouts: allWorkouts, count: allWorkouts.length });
    } catch (error) {
      console.error("Seed Nurture & Rebuild program error:", error);
      res.status(500).json({ error: "Failed to seed Nurture & Rebuild: Core Restoration Program" });
    }
  });

  app.post("/api/users/:userId/workout-plans/generate", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const metrics = await storage.getHealthMetrics(req.params.userId);
      
      if (!metrics) {
        return res.status(400).json({ error: "Health metrics not found. Please complete your profile first." });
      }

      const prompt = `Generate a personalized workout plan for the following user:

Age: ${metrics.age || 'Not specified'}
Weight: ${metrics.weight || 'Not specified'} lbs
Height: ${metrics.height || 'Not specified'} inches
Goal: ${metrics.goal || 'general wellness'}
Health Conditions: ${metrics.healthConditions?.join(', ') || 'None'}
Location: ${metrics.location || 'United States'} (consider equipment availability)

Please provide:
1. 5-7 exercises for a complete workout session
2. For each exercise include: name, description, sets, reps (or duration), muscle groups targeted, specific muscle subcategories, movement pattern, difficulty level, and rest time
3. Consider the user's goal (weight loss, muscle gain, maintenance)
4. Adapt based on any health conditions
5. Include warm-up and cool-down exercises
6. Provide modifications for beginners if needed

Movement patterns should be one of: push, pull, hinge, squat, lunge, rotation, carry, or combination
Muscle subcategories examples:
- Chest: upper chest, middle chest, lower chest
- Back: lats, traps, rhomboids, lower back
- Shoulders: front delts, side delts, rear delts
- Legs: quads, hamstrings, glutes, calves
- Arms: biceps, triceps, forearms
- Core: abs, obliques, lower abs

Return the response as a JSON object with this structure:
{
  "exercises": [
    {
      "name": "Exercise name",
      "description": "How to perform this exercise",
      "sets": 3,
      "reps": "10-12",
      "muscleGroups": ["chest", "triceps"],
      "muscleSubcategories": ["upper chest", "triceps long head"],
      "movementPattern": "push",
      "difficulty": "intermediate",
      "restTime": "60 seconds",
      "equipment": "dumbbells"
    }
  ],
  "totalDuration": 45,
  "difficulty": "intermediate",
  "focus": "full body"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const planData = JSON.parse(completion.choices[0].message.content || "{}");
      
      const plan = await storage.createWorkoutPlan({
        userId: req.params.userId,
        exercises: planData.exercises,
        totalDuration: planData.totalDuration,
        difficulty: planData.difficulty,
        focus: planData.focus
      });

      res.json(plan);
    } catch (error) {
      console.error("AI workout generation error:", error);
      res.status(500).json({ error: "Failed to generate workout plan" });
    }
  });

  app.post("/api/users/:userId/workout-plans", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const schema = insertWorkoutPlanSchema;
      const validated = schema.parse({ ...req.body, userId: req.params.userId });
      const plan = await storage.createWorkoutPlan(validated);
      res.json(plan);
    } catch (error) {
      console.error("Create workout plan error:", error);
      res.status(500).json({ error: "Failed to create workout plan" });
    }
  });

  // Exercise Completion routes
  app.get("/api/users/:userId/workout-plans/:workoutPlanId/completions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { workoutPlanId } = req.params;
      const date = req.query.date as string || new Date().toISOString().split('T')[0];
      const completions = await storage.getExerciseCompletions(req.params.userId, workoutPlanId, date);
      res.json(completions);
    } catch (error) {
      console.error("Get exercise completions error:", error);
      res.status(500).json({ error: "Failed to fetch exercise completions" });
    }
  });

  app.post("/api/users/:userId/workout-plans/:workoutPlanId/completions/toggle", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { workoutPlanId } = req.params;
      const { exerciseName, date } = req.body;
      
      if (!exerciseName || !date) {
        return res.status(400).json({ error: "exerciseName and date are required" });
      }

      const result = await storage.toggleExerciseCompletion(
        req.params.userId,
        workoutPlanId,
        exerciseName,
        date
      );
      
      res.json({ completed: result !== null, completion: result });
    } catch (error) {
      console.error("Toggle exercise completion error:", error);
      res.status(500).json({ error: "Failed to toggle exercise completion" });
    }
  });

  // Exercise Performance routes
  app.post("/api/users/:userId/exercise-performance", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertExercisePerformanceSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const performance = await storage.logExercisePerformance(data);
      res.json(performance);
    } catch (error) {
      console.error("Log exercise performance error:", error);
      res.status(400).json({ error: "Failed to log exercise performance" });
    }
  });

  app.get("/api/users/:userId/exercise-performance/:exerciseName", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { exerciseName } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const performance = await storage.getExercisePerformance(req.params.userId, exerciseName, limit);
      res.json(performance);
    } catch (error) {
      console.error("Get exercise performance error:", error);
      res.status(500).json({ error: "Failed to fetch exercise performance" });
    }
  });

  app.get("/api/users/:userId/workout-performance", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { workoutPlanId, date } = req.query;
      if (!workoutPlanId || !date) {
        return res.status(400).json({ error: "workoutPlanId and date are required" });
      }
      const performance = await storage.getWorkoutPerformance(
        req.params.userId,
        workoutPlanId as string,
        date as string
      );
      res.json(performance);
    } catch (error) {
      console.error("Get workout performance error:", error);
      res.status(500).json({ error: "Failed to fetch workout performance" });
    }
  });

  app.get("/api/users/:userId/exercise-history/:exerciseName", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { exerciseName } = req.params;
      const days = parseInt(req.query.days as string) || 30;
      const history = await storage.getExerciseHistory(req.params.userId, exerciseName, days);
      res.json(history);
    } catch (error) {
      console.error("Get exercise history error:", error);
      res.status(500).json({ error: "Failed to fetch exercise history" });
    }
  });

  app.get("/api/users/:userId/exercise-progression/:exerciseName", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { exerciseName } = req.params;
      const targetReps = parseInt(req.query.targetReps as string) || 12;
      const performance = await storage.getExercisePerformance(req.params.userId, exerciseName, 15);
      
      const { analyzeProgression } = await import("./progression-analysis");
      const recommendation = analyzeProgression(performance, targetReps);
      
      res.json(recommendation);
    } catch (error) {
      console.error("Get exercise progression error:", error);
      res.status(500).json({ error: "Failed to analyze exercise progression" });
    }
  });

  // Workout Session routes
  app.get("/api/users/:userId/workout-sessions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const status = req.query.status as 'in_progress' | 'completed' | 'abandoned' | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const sessions = await storage.getWorkoutSessions(req.params.userId, {
        status,
        limit,
        offset
      });
      res.json(sessions);
    } catch (error) {
      console.error("Get workout sessions error:", error);
      res.status(500).json({ error: "Failed to fetch workout sessions" });
    }
  });

  app.get("/api/users/:userId/workout-sessions/active", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const date = req.query.date as string || new Date().toISOString().split('T')[0];
      const session = await storage.getActiveWorkoutSession(req.params.userId, date);
      res.json(session || null);
    } catch (error) {
      console.error("Get active workout session error:", error);
      res.status(500).json({ error: "Failed to fetch active workout session" });
    }
  });

  app.get("/api/users/:userId/workout-sessions/:sessionId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getWorkoutSessionById(sessionId, req.params.userId);
      if (!session) {
        return res.status(404).json({ error: "Workout session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Get workout session error:", error);
      res.status(500).json({ error: "Failed to fetch workout session" });
    }
  });

  app.post("/api/users/:userId/workout-sessions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertWorkoutSessionSchema.parse({
        ...req.body,
        userId: req.params.userId,
        date: req.body.date || new Date().toISOString().split('T')[0]
      });
      const session = await storage.createWorkoutSession(data);
      res.json(session);
    } catch (error) {
      console.error("Create workout session error:", error);
      res.status(400).json({ error: "Failed to create workout session" });
    }
  });

  app.patch("/api/users/:userId/workout-sessions/:sessionId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.updateWorkoutSession(sessionId, req.params.userId, req.body);
      res.json(session);
    } catch (error) {
      console.error("Update workout session error:", error);
      res.status(400).json({ error: "Failed to update workout session" });
    }
  });

  app.post("/api/users/:userId/workout-sessions/:sessionId/complete", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { sessionId } = req.params;
      const { performanceData } = req.body;
      
      // First update session with latest performance data
      if (performanceData) {
        await storage.updateWorkoutSession(sessionId, req.params.userId, { performanceData });
      }
      
      // Get the updated session
      const sessions = await db.select().from(workoutSessions)
        .where(and(
          eq(workoutSessions.id, sessionId),
          eq(workoutSessions.userId, req.params.userId)
        ))
        .limit(1);
      
      if (!sessions[0]) {
        return res.status(404).json({ error: "Session not found" });
      }
      
      const session = sessions[0];
      
      // Save performance data to exercise_performance table
      if (session.performanceData?.exercises) {
        for (const exercise of session.performanceData.exercises) {
          for (const set of exercise.sets) {
            if (set.reps) {
              await storage.logExercisePerformance({
                userId: req.params.userId,
                workoutPlanId: session.workoutPlanId,
                exerciseName: exercise.exerciseName,
                date: session.date,
                setNumber: set.setNumber,
                repsCompleted: Number(set.reps),
                weightUsed: set.weight ? Number(set.weight) : null,
              });
            }
          }
        }
      }
      
      // Mark session as complete
      const completedSession = await storage.completeWorkoutSession(sessionId, req.params.userId);
      
      // Reward user with N+ICE tokens for completing workout
      try {
        const { rewardService } = await import('./reward-service');
        const exerciseCount = session.performanceData?.exercises?.length || 0;
        const multiplier = exerciseCount >= 8 ? 1.5 : exerciseCount >= 5 ? 1.2 : 1;
        
        await rewardService.rewardUser({
          userId: req.params.userId,
          activityType: 'workout_completed',
          metadata: {
            sessionId: session.id,
            workoutPlanId: session.workoutPlanId,
            exerciseCount,
          },
          multiplier,
        });
      } catch (error) {
        console.error('Failed to reward tokens for workout:', error);
        // Don't fail the request if token reward fails
      }
      
      // Check and update challenges
      await checkAndUpdateChallenges(req.params.userId, session.date);
      
      res.json(completedSession);
    } catch (error) {
      console.error("Complete workout session error:", error);
      res.status(500).json({ error: "Failed to complete workout session" });
    }
  });

  // Non-Negotiables routes
  app.get("/api/users/:userId/non-negotiables", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const nonNegotiables = await storage.getNonNegotiables(req.params.userId);
      res.json(nonNegotiables);
    } catch (error) {
      console.error("Get non-negotiables error:", error);
      res.status(500).json({ error: "Failed to fetch non-negotiables" });
    }
  });

  app.post("/api/users/:userId/non-negotiables", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertNonNegotiableSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const nonNegotiable = await storage.createNonNegotiable(data);
      res.json(nonNegotiable);
    } catch (error) {
      console.error("Create non-negotiable error:", error);
      res.status(400).json({ error: "Failed to create non-negotiable" });
    }
  });

  app.delete("/api/users/:userId/non-negotiables/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteNonNegotiable(req.params.id, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete non-negotiable error:", error);
      res.status(500).json({ error: "Failed to delete non-negotiable" });
    }
  });

  app.get("/api/users/:userId/non-negotiable-completions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const date = req.query.date as string;
      if (!date) {
        return res.status(400).json({ error: "date is required" });
      }
      const completions = await storage.getNonNegotiableCompletions(req.params.userId, date);
      res.json(completions);
    } catch (error) {
      console.error("Get non-negotiable completions error:", error);
      res.status(500).json({ error: "Failed to fetch non-negotiable completions" });
    }
  });

  app.post("/api/users/:userId/non-negotiable-completions/toggle", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { nonNegotiableId, date } = req.body;
      if (!nonNegotiableId || !date) {
        return res.status(400).json({ error: "nonNegotiableId and date are required" });
      }
      const result = await storage.toggleNonNegotiableCompletion(
        nonNegotiableId,
        req.params.userId,
        date
      );
      res.json({ completed: result !== null, completion: result });
    } catch (error) {
      console.error("Toggle non-negotiable completion error:", error);
      res.status(500).json({ error: "Failed to toggle non-negotiable completion" });
    }
  });

  // Exercise Library routes
  app.get("/api/exercise-library", requireAuth, async (req: AuthRequest, res) => {
    try {
      const category = req.query.category as string | undefined;
      const difficulty = req.query.difficulty as string | undefined;
      const exercises = await storage.getExerciseLibrary(category, difficulty);
      res.json(exercises);
    } catch (error) {
      console.error("Get exercise library error:", error);
      res.status(500).json({ error: "Failed to fetch exercise library" });
    }
  });

  app.get("/api/exercise-library/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const exercise = await storage.getExercise(req.params.id);
      if (!exercise) {
        return res.status(404).json({ error: "Exercise not found" });
      }
      res.json(exercise);
    } catch (error) {
      console.error("Get exercise error:", error);
      res.status(500).json({ error: "Failed to fetch exercise" });
    }
  });

  app.post("/api/exercise-library/seed", requireAuth, async (req: AuthRequest, res) => {
    try {
      const exercises = [
        {
          name: "Bench Press",
          category: "chest",
          muscleGroups: ["chest", "triceps", "shoulders"],
          muscleSubcategories: ["middle chest", "lower chest", "triceps"],
          movementPattern: "push",
          difficulty: "intermediate",
          equipment: "barbell, bench",
          formTips: [
            "Keep your feet flat on the ground",
            "Retract shoulder blades and keep them down",
            "Lower the bar to mid-chest with control",
            "Press explosively while maintaining control",
            "Don't bounce the bar off your chest"
          ],
          description: "Classic compound chest exercise. Lie flat on bench, grip bar slightly wider than shoulder width, lower to chest, and press up.",
          primaryMuscles: ["pectoralis major", "anterior deltoid"],
          secondaryMuscles: ["triceps brachii", "serratus anterior"],
          isCompound: true,
          videoUrl: "https://www.youtube.com/embed/dGqI0Z5ul4k"
        },
        {
          name: "Squat",
          category: "legs",
          muscleGroups: ["legs", "core"],
          muscleSubcategories: ["quads", "glutes", "hamstrings"],
          movementPattern: "squat",
          difficulty: "intermediate",
          equipment: "barbell, squat rack",
          formTips: [
            "Keep chest up and core engaged",
            "Drive through heels",
            "Break at hips and knees simultaneously",
            "Go to parallel or below if mobility allows",
            "Keep knees tracking over toes"
          ],
          description: "King of leg exercises. Bar on upper back, feet shoulder-width, squat down until thighs parallel to ground, drive back up.",
          primaryMuscles: ["quadriceps", "gluteus maximus"],
          secondaryMuscles: ["hamstrings", "erector spinae", "core"],
          isCompound: true
        },
        {
          name: "Deadlift",
          category: "back",
          muscleGroups: ["back", "legs", "core"],
          muscleSubcategories: ["lower back", "lats", "traps", "hamstrings", "glutes"],
          movementPattern: "hinge",
          difficulty: "advanced",
          equipment: "barbell",
          formTips: [
            "Maintain neutral spine throughout",
            "Grip bar just outside shins",
            "Push through floor with legs first",
            "Keep bar close to body",
            "Fully lock out at top with hips and shoulders aligned"
          ],
          description: "Ultimate full-body strength builder. Grip bar, hinge at hips, keep back straight, lift bar by extending hips and knees.",
          primaryMuscles: ["erector spinae", "gluteus maximus", "hamstrings"],
          secondaryMuscles: ["quadriceps", "trapezius", "latissimus dorsi", "core"],
          isCompound: true
        },
        {
          name: "Pull-ups",
          category: "back",
          muscleGroups: ["back", "biceps"],
          muscleSubcategories: ["lats", "biceps", "rear delts"],
          movementPattern: "pull",
          difficulty: "intermediate",
          equipment: "pull-up bar",
          formTips: [
            "Start from dead hang with arms fully extended",
            "Pull elbows down and back",
            "Lead with chest, not chin",
            "Control the descent",
            "Avoid swinging or kipping"
          ],
          description: "Classic bodyweight back builder. Hang from bar, pull body up until chin over bar, lower with control.",
          primaryMuscles: ["latissimus dorsi", "biceps brachii"],
          secondaryMuscles: ["rear deltoid", "rhomboids", "teres major"],
          isCompound: true
        },
        {
          name: "Overhead Press",
          category: "shoulders",
          muscleGroups: ["shoulders", "triceps", "core"],
          muscleSubcategories: ["front delts", "side delts", "triceps"],
          movementPattern: "push",
          difficulty: "intermediate",
          equipment: "barbell or dumbbells",
          formTips: [
            "Start with bar at shoulder height",
            "Keep core tight and glutes engaged",
            "Press straight up, not forward",
            "Shrug shoulders at top",
            "Lower with control to collarbone"
          ],
          description: "Primary shoulder mass builder. Press weight overhead from shoulder level, lock out at top, lower to shoulders.",
          primaryMuscles: ["anterior deltoid", "lateral deltoid"],
          secondaryMuscles: ["triceps brachii", "upper chest", "core"],
          isCompound: true,
          videoUrl: "https://www.youtube.com/embed/j7ULT6dznNc"
        },
        {
          name: "Bicep Curls",
          category: "arms",
          muscleGroups: ["biceps"],
          muscleSubcategories: ["biceps brachii", "brachialis"],
          movementPattern: "pull",
          difficulty: "beginner",
          equipment: "dumbbells or barbell",
          formTips: [
            "Keep elbows stationary at sides",
            "Don't swing or use momentum",
            "Fully contract biceps at top",
            "Control the negative",
            "Maintain wrist alignment"
          ],
          description: "Classic bicep isolation. Curl weight up with supinated grip, squeeze at top, lower slowly.",
          primaryMuscles: ["biceps brachii"],
          secondaryMuscles: ["brachialis", "brachioradialis"],
          isCompound: false
        },
        {
          name: "Plank",
          category: "core",
          muscleGroups: ["core"],
          muscleSubcategories: ["abs", "obliques", "lower back"],
          movementPattern: "hold",
          difficulty: "beginner",
          equipment: "none",
          formTips: [
            "Maintain straight line from head to heels",
            "Don't let hips sag",
            "Keep core and glutes engaged",
            "Breathe steadily",
            "Don't lift hips too high"
          ],
          description: "Core stability exercise. Hold position on forearms and toes with body in straight line.",
          primaryMuscles: ["rectus abdominis", "transverse abdominis"],
          secondaryMuscles: ["obliques", "erector spinae", "shoulders"],
          isCompound: false
        },
        {
          name: "Romanian Deadlift",
          category: "legs",
          muscleGroups: ["legs", "back"],
          muscleSubcategories: ["hamstrings", "glutes", "lower back"],
          movementPattern: "hinge",
          difficulty: "intermediate",
          equipment: "barbell or dumbbells",
          formTips: [
            "Start standing with slight knee bend",
            "Hinge at hips, push them back",
            "Keep bar/weights close to legs",
            "Feel stretch in hamstrings",
            "Return to standing by driving hips forward"
          ],
          description: "Hamstring and glute builder. Hinge at hips with slight knee bend, lower weight along legs, feel hamstring stretch.",
          primaryMuscles: ["hamstrings", "gluteus maximus"],
          secondaryMuscles: ["erector spinae", "latissimus dorsi"],
          isCompound: true
        }
      ];

      const created = [];
      for (const exercise of exercises) {
        const result = await storage.createExercise(exercise);
        created.push(result);
      }

      res.json({ success: true, count: created.length, exercises: created });
    } catch (error) {
      console.error("Seed exercise library error:", error);
      res.status(500).json({ error: "Failed to seed exercise library" });
    }
  });

  // Food Log routes
  app.get("/api/users/:userId/food-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const logs = await storage.getFoodLogs(req.params.userId, date);
    res.json(logs);
  });

  app.post("/api/users/:userId/food-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFoodLogSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const log = await storage.createFoodLog(data);
      
      await storage.updateStreak(req.params.userId, data.date);
      await checkAndUpdateChallenges(req.params.userId, data.date);
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/food-logs/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteFoodLog(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  // FatSecret API routes
  app.get("/api/fatsecret/search", requireAuth, async (req: AuthRequest, res) => {
    try {
      const query = req.query.q as string;
      const maxResults = parseInt(req.query.limit as string) || 20;
      
      if (!query) {
        return res.status(400).json({ error: "Search query required" });
      }

      const { fatSecretClient } = await import("./fatsecret");
      const results = await fatSecretClient.searchFoods(query, maxResults);
      res.json(results);
    } catch (error) {
      console.error("FatSecret search error:", error);
      res.status(500).json({ error: "Failed to search foods" });
    }
  });

  app.get("/api/fatsecret/food/:foodId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { fatSecretClient } = await import("./fatsecret");
      const food = await fatSecretClient.getFoodById(req.params.foodId);
      
      if (!food) {
        return res.status(404).json({ error: "Food not found" });
      }
      
      res.json(food);
    } catch (error) {
      console.error("FatSecret get food error:", error);
      res.status(500).json({ error: "Failed to get food details" });
    }
  });

  app.get("/api/fatsecret/barcode/:barcode", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { fatSecretClient } = await import("./fatsecret");
      const food = await fatSecretClient.searchByBarcode(req.params.barcode);
      
      if (!food) {
        return res.status(404).json({ error: "Food not found for barcode" });
      }
      
      res.json(food);
    } catch (error) {
      console.error("FatSecret barcode search error:", error);
      res.status(500).json({ error: "Failed to search by barcode" });
    }
  });

  app.get("/api/recipes/categories", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { mealDBClient } = await import("./mealdb");
      const categories = await mealDBClient.getCategories();
      res.json(categories);
    } catch (error: any) {
      console.error("MealDB get categories error:", error.message || error);
      res.status(500).json({ error: "Failed to get categories", details: error.message });
    }
  });

  app.get("/api/recipes/category/:category", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { mealDBClient } = await import("./mealdb");
      const recipes = await mealDBClient.getRecipesByCategory(req.params.category);
      console.log(`MealDB category "${req.params.category}" returned ${recipes.length} results`);
      res.json(recipes);
    } catch (error: any) {
      console.error("MealDB get category recipes error:", error.message || error);
      res.status(500).json({ error: "Failed to get category recipes", details: error.message });
    }
  });

  app.get("/api/recipes/search", requireAuth, async (req: AuthRequest, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query) {
        return res.status(400).json({ error: "Search query required" });
      }

      const { mealDBClient } = await import("./mealdb");
      const results = await mealDBClient.searchRecipes(query);
      console.log(`MealDB search for "${query}" returned ${results.length} results`);
      res.json(results);
    } catch (error: any) {
      console.error("MealDB recipe search error:", error.message || error);
      res.status(500).json({ error: "Failed to search recipes", details: error.message });
    }
  });

  app.get("/api/recipes/:recipeId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { mealDBClient } = await import("./mealdb");
      const recipe = await mealDBClient.getRecipeById(req.params.recipeId);
      
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      
      res.json(recipe);
    } catch (error: any) {
      console.error("MealDB get recipe error:", error.message || error);
      res.status(500).json({ error: "Failed to get recipe details" });
    }
  });

  // Supplement Log routes
  app.get("/api/users/:userId/supplement-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const logs = await storage.getSupplementLogs(req.params.userId, date);
    res.json(logs);
  });

  app.post("/api/users/:userId/supplement-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertSupplementLogSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const log = await storage.createSupplementLog(data);
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/supplement-logs/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { amount } = z.object({ amount: z.number() }).parse(req.body);
      const log = await storage.updateSupplementLog(req.params.id, req.params.userId, amount);
      
      if (!log) {
        return res.status(404).json({ error: "Supplement log not found" });
      }
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Predefined challenge pool
  const challengePool = [
    { title: "Hydration Hero", description: "Drink 2000 mL of water today", category: "Wellness", difficulty: "easy" },
    { title: "Step Master", description: "Walk 10,000 steps today", category: "Fitness", difficulty: "medium" },
    { title: "Mindful Eating", description: "Log all your meals with accurate portions", category: "Nutrition", difficulty: "easy" },
    { title: "Early Riser", description: "Wake up before 7 AM and complete a morning routine", category: "Habits", difficulty: "medium" },
    { title: "Stretch & Flex", description: "Do a 15-minute stretching routine", category: "Fitness", difficulty: "easy" },
    { title: "Protein Power", description: "Consume at least 100g of protein today", category: "Nutrition", difficulty: "medium" },
    { title: "No Sugar Rush", description: "Avoid added sugars for the entire day", category: "Nutrition", difficulty: "hard" },
    { title: "Meditation Master", description: "Practice 10 minutes of meditation or mindfulness", category: "Mental Health", difficulty: "easy" },
    { title: "Stair Climber", description: "Take the stairs instead of elevators all day", category: "Fitness", difficulty: "easy" },
    { title: "Veggie Victory", description: "Eat at least 5 servings of vegetables", category: "Nutrition", difficulty: "medium" },
    { title: "Digital Detox Hour", description: "Spend 1 hour without screens before bed", category: "Mental Health", difficulty: "medium" },
    { title: "Plank Champion", description: "Hold a plank for 2 minutes (can be split)", category: "Fitness", difficulty: "hard" },
    { title: "Gratitude Journal", description: "Write down 3 things you're grateful for", category: "Mental Health", difficulty: "easy" },
    { title: "Home Chef", description: "Cook a healthy meal from scratch", category: "Nutrition", difficulty: "medium" },
    { title: "Active Commute", description: "Walk or bike instead of driving for at least one trip", category: "Fitness", difficulty: "medium" },
  ];

  // Challenge routes
  app.get("/api/users/:userId/challenges", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    let challenges = await storage.getChallenges(req.params.userId, date);
    
    // Auto-generate challenges if none exist for today
    if (challenges.length === 0 && date === new Date().toISOString().split('T')[0]) {
      // Generate 3 random challenges for the day
      const shuffled = [...challengePool].sort(() => Math.random() - 0.5);
      const selectedChallenges = shuffled.slice(0, 3);
      
      for (const challenge of selectedChallenges) {
        await storage.createChallenge({
          userId: req.params.userId,
          title: challenge.title,
          description: challenge.description,
          category: challenge.category,
          difficulty: challenge.difficulty,
          date: date,
        });
      }
      
      challenges = await storage.getChallenges(req.params.userId, date);
    }
    
    res.json(challenges);
  });

  app.post("/api/users/:userId/challenges", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertChallengeSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const challenge = await storage.createChallenge(data);
      res.json(challenge);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/challenges/:id/complete", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const challenge = await storage.completeChallenge(req.params.id, req.params.userId);
    
    if (!challenge) {
      return res.status(404).json({ error: "Challenge not found" });
    }
    
    await storage.updateStreak(req.params.userId, new Date().toISOString().split('T')[0]);
    
    const stats = await storage.getUserStats(req.params.userId);
    if (stats.totalChallenges === 7) {
      await storage.unlockAchievement(req.params.userId, "Week Warrior");
    }
    if (stats.totalChallenges === 10) {
      await storage.unlockAchievement(req.params.userId, "Challenge Master");
    }
    
    // Reward user with N+ICE tokens for completing challenge
    try {
      console.log('🎯 Attempting to reward tokens for challenge completion...');
      const { rewardService } = await import('./reward-service');
      const multiplier = challenge.difficulty === 'hard' ? 2 : challenge.difficulty === 'medium' ? 1.5 : 1;
      const result = await rewardService.rewardUser({
        userId: req.params.userId,
        activityType: 'challenge_completed',
        metadata: {
          challengeId: challenge.id,
          title: challenge.title,
          difficulty: challenge.difficulty,
        },
        multiplier,
      });
      
      if (result.success) {
        console.log(`✅ Successfully rewarded ${result.tokensEarned} tokens for challenge completion`);
      } else {
        console.error(`❌ Failed to reward tokens: ${result.error}`);
      }
    } catch (error) {
      console.error('❌ Exception while rewarding tokens for challenge:', error);
      // Don't fail the request if token reward fails
    }
    
    res.json(challenge);
  });

  // Task routes
  app.get("/api/users/:userId/tasks", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const tasks = await storage.getTasks(req.params.userId, date);
    res.json(tasks);
  });

  app.post("/api/users/:userId/tasks", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertTaskSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const task = await storage.createTask(data);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/tasks/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { completed } = z.object({ completed: z.boolean() }).parse(req.body);
      const task = await storage.updateTask(req.params.id, req.params.userId, completed);
      
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      if (completed) {
        const stats = await storage.getUserStats(req.params.userId);
        await storage.updateUserStats(req.params.userId, { 
          currency: (stats.currency ?? 0) + 5 
        });
      }
      
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/tasks/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteTask(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  // Reflection routes
  app.get("/api/users/:userId/reflections", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const reflections = await storage.getReflections(req.params.userId);
    res.json(reflections);
  });

  app.get("/api/users/:userId/reflections/:weekOf", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const reflection = await storage.getReflection(req.params.userId, req.params.weekOf);
    res.json(reflection || null);
  });

  app.post("/api/users/:userId/reflections", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertReflectionSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const reflection = await storage.createReflection(data);
      res.json(reflection);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/reflections/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertReflectionSchema.partial().parse(req.body);
      const reflection = await storage.updateReflection(req.params.id, req.params.userId, data);
      
      if (!reflection) {
        return res.status(404).json({ error: "Reflection not found" });
      }
      
      res.json(reflection);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // User Stats routes
  app.get("/api/users/:userId/stats", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const stats = await storage.getUserStats(req.params.userId);
    res.json(stats);
  });

  // Advanced Analytics routes
  app.get("/api/analytics", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userId = req.user.id;
      const days = 30;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      const startDateStr = startDate.toISOString().split('T')[0];

      // Fetch real data from multiple sources
      const [
        whoopRecovery,
        whoopSleep,
        biomarkers,
        sleepData,
        trainingLoadData,
        moodData
      ] = await Promise.all([
        storage.getWhoopRecovery(userId, 30).catch(() => []),
        storage.getWhoopSleep(userId, 30).catch(() => []),
        storage.getBiomarkers(userId, undefined, startDateStr),
        storage.getTerraSleepByUser(userId, startDateStr),
        storage.getTrainingLoad(userId, startDateStr),
        storage.getMoodLogs(userId, startDateStr)
      ]);

      // Calculate recovery impact from WHOOP data
      let recoveryImpact = 0;
      if (whoopRecovery && whoopRecovery.length > 0) {
        const avgRecovery = whoopRecovery.reduce((sum: number, r: any) => 
          sum + (r.score?.recovery_score || 0), 0) / whoopRecovery.length;
        recoveryImpact = Math.round(avgRecovery);
      }

      // Calculate sleep quality
      let sleepQuality = 0;
      let avgHours = 0;
      let efficiency = 0;
      if (whoopSleep && whoopSleep.length > 0) {
        const sleepScores = whoopSleep
          .map((s: any) => s.score?.stage_summary?.total_in_bed_time_milli || 0)
          .filter((score: number) => score > 0);
        if (sleepScores.length > 0) {
          avgHours = sleepScores.reduce((a: number, b: number) => a + b, 0) / sleepScores.length / (1000 * 60 * 60);
          sleepQuality = Math.round((avgHours / 8) * 100);
          efficiency = Math.min(100, Math.round((avgHours / 7.5) * 100));
        }
      } else if (sleepData.length > 0) {
        const totalSleepHours = sleepData.reduce((sum: number, s: any) => sum + (s.sleepDuration || 0), 0) / sleepData.length / 60;
        avgHours = totalSleepHours;
        sleepQuality = Math.round((avgHours / 8) * 100);
        efficiency = Math.min(100, Math.round((avgHours / 7.5) * 100));
      }

      // Get latest training load
      let atl = 0, ctl = 0, tsb = 0;
      let status = 'optimal';
      if (trainingLoadData.length > 0) {
        const latest = trainingLoadData[trainingLoadData.length - 1];
        atl = latest.atl || 0;
        ctl = latest.ctl || 0;
        tsb = latest.tsb || 0;
        if (tsb < -10) status = 'overreaching';
        else if (tsb > 5) status = 'detraining';
        else status = 'optimal';
      }

      // Calculate HRV trend from biomarkers
      let hrvCurrent = 0;
      let hrvPrevious = 0;
      let changePercent = 0;
      let progressPercent = 0;
      const hrvBiomarkers = biomarkers.filter((b: any) => b.type === 'hrv').sort((a: any, b: any) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      if (hrvBiomarkers.length > 0) {
        hrvCurrent = Math.round(hrvBiomarkers[0].value);
        if (hrvBiomarkers.length > 1) {
          hrvPrevious = Math.round(hrvBiomarkers[Math.floor(hrvBiomarkers.length / 2)].value);
          changePercent = hrvPrevious > 0 ? Math.round(((hrvCurrent - hrvPrevious) / hrvPrevious) * 100) : 0;
          progressPercent = Math.min(100, Math.round((hrvCurrent / 80) * 100));
        }
      }

      // Calculate injury risk
      let injuryScore = 25;
      let injuryLevel = 'low';
      if (tsb < -15) {
        injuryScore = 75;
        injuryLevel = 'high';
      } else if (tsb < -5) {
        injuryScore = 50;
        injuryLevel = 'medium';
      }

      // Determine performance forecast
      let performanceLevel = 'medium';
      let optimalDays = ['Mon', 'Wed', 'Fri'];
      if (recoveryImpact > 70 && tsb > -5) {
        performanceLevel = 'high';
        optimalDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      } else if (recoveryImpact < 50 || tsb < -10) {
        performanceLevel = 'low';
        optimalDays = ['Wed'];
      }

      // Generate insights based on real data
      const insights = [];
      if (recoveryImpact > 70) {
        insights.push({
          type: 'recovery-performance',
          title: 'Excellent Recovery',
          description: `Your recovery score is ${recoveryImpact}%, indicating optimal readiness for training`,
          severity: 'positive'
        });
      }
      if (avgHours >= 7) {
        insights.push({
          type: 'sleep-consistency',
          title: 'Good Sleep Duration',
          description: `You're averaging ${avgHours.toFixed(1)} hours of sleep per night`,
          severity: 'positive'
        });
      } else if (avgHours > 0 && avgHours < 7) {
        insights.push({
          type: 'sleep-consistency',
          title: 'Sleep Needs Attention',
          description: `You're averaging only ${avgHours.toFixed(1)} hours of sleep. Aim for 7-9 hours`,
          severity: 'warning'
        });
      }
      if (hrvCurrent > 0 && changePercent > 5) {
        insights.push({
          type: 'hrv-readiness',
          title: 'HRV Improving',
          description: `Your HRV has increased by ${changePercent}% to ${hrvCurrent}ms, showing improved recovery capacity`,
          severity: 'positive'
        });
      }

      const analyticsData = {
        recoveryImpact,
        sleepQuality,
        sleepDetails: {
          avgHours: parseFloat(avgHours.toFixed(1)),
          efficiency
        },
        trainingLoad: {
          atl,
          ctl,
          tsb,
          status
        },
        hrvTrend: {
          current: hrvCurrent,
          previous: hrvPrevious,
          changePercent,
          progressPercent
        },
        injuryRisk: {
          score: injuryScore,
          level: injuryLevel
        },
        performanceForecast: {
          level: performanceLevel,
          optimalDays
        },
        dataCollectionPeriod: {
          days,
          description: `Based on ${days}-day analysis`
        },
        insights
      };
      
      res.json(analyticsData);
    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({ error: "Failed to fetch analytics data" });
    }
  });

  // WHOOP Workout Analytics - Sport distribution and trends
  app.get("/api/analytics/whoop-workouts", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userId = req.user.id;
      const days = 30;
      const workouts = await storage.getWhoopWorkouts(userId, days);

      if (workouts.length === 0) {
        return res.json({
          sportDistribution: [],
          weeklyTrends: [],
          averageStrainBySport: [],
          totalWorkouts: 0,
          totalMinutes: 0,
          totalCalories: 0
        });
      }

      // Sport distribution
      const sportCounts = new Map<string, number>();
      const sportStrain = new Map<string, number[]>();
      
      workouts.forEach(w => {
        const sport = w.sportName || `Sport ${w.sportId}` || 'Unknown';
        sportCounts.set(sport, (sportCounts.get(sport) || 0) + 1);
        
        if (w.strain) {
          if (!sportStrain.has(sport)) sportStrain.set(sport, []);
          sportStrain.get(sport)!.push(w.strain);
        }
      });

      const sportDistribution = Array.from(sportCounts.entries()).map(([sport, count]) => ({
        sport,
        count,
        percentage: Math.round((count / workouts.length) * 100)
      })).sort((a, b) => b.count - a.count);

      // Average strain by sport
      const averageStrainBySport = Array.from(sportStrain.entries()).map(([sport, strains]) => ({
        sport,
        averageStrain: Math.round((strains.reduce((sum, s) => sum + s, 0) / strains.length) * 10) / 10,
        workouts: strains.length
      })).sort((a, b) => b.averageStrain - a.averageStrain);

      // Weekly trends (last 4 weeks)
      const weeklyTrends = [];
      for (let i = 0; i < 4; i++) {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - (i * 7) - 7);
        const weekEnd = new Date();
        weekEnd.setDate(weekEnd.getDate() - (i * 7));
        
        const weekWorkouts = workouts.filter(w => {
          const workoutDate = new Date(w.start);
          return workoutDate >= weekStart && workoutDate < weekEnd;
        });
        
        weeklyTrends.unshift({
          week: `Week ${4 - i}`,
          workouts: weekWorkouts.length,
          totalStrain: Math.round(weekWorkouts.reduce((sum, w) => sum + (w.strain || 0), 0) * 10) / 10
        });
      }

      // Totals
      const totalMinutes = Math.round(
        workouts.reduce((sum, w) => {
          const durationMs = new Date(w.end).getTime() - new Date(w.start).getTime();
          return sum + (durationMs / 60000);
        }, 0)
      );
      const totalCalories = Math.round(
        workouts.reduce((sum, w) => sum + ((w.kilojoules || 0) / 4.184), 0)
      );

      res.json({
        sportDistribution,
        weeklyTrends,
        averageStrainBySport,
        totalWorkouts: workouts.length,
        totalMinutes,
        totalCalories
      });
    } catch (error) {
      console.error('WHOOP workout analytics error:', error);
      res.status(500).json({ error: "Failed to fetch WHOOP workout analytics" });
    }
  });

  // Correlation Matrix - Discover relationships between health metrics
  app.get("/api/analytics/correlation-matrix", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { days = 90 } = req.query;
      const userId = req.user.id;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days as string));
      const startDateStr = startDate.toISOString().split('T')[0];

      // Fetch all health metrics for correlation analysis
      const [
        sleepData,
        moodData,
        workoutSessions,
        foodLogs,
        waterLogs,
        heartRateData,
        glucoseData,
        trainingLoadData,
        fastingSessions,
        biomarkers
      ] = await Promise.all([
        storage.getTerraSleepByUser(userId, startDateStr),
        storage.getMoodLogs(userId, startDateStr),
        storage.getWorkoutSessions(userId, startDateStr),
        db.select().from(foodLogs).where(and(
          eq(foodLogs.userId, userId),
          gte(foodLogs.date, startDateStr)
        )),
        db.select().from(waterLogs).where(and(
          eq(waterLogs.userId, userId),
          gte(waterLogs.date, startDateStr)
        )),
        storage.getTerraHeartRateByUser(userId, startDateStr),
        storage.getTerraGlucoseByUser(userId, startDateStr),
        storage.getTrainingLoad(userId, startDateStr),
        storage.getFastingSessions(userId, startDateStr),
        storage.getBiomarkers(userId, undefined, startDateStr)
      ]);

      // Helper function to calculate Pearson correlation coefficient
      const calculateCorrelation = (x: number[], y: number[]): number => {
        if (x.length !== y.length || x.length === 0) return 0;
        
        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
        const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
        const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
        
        return denominator === 0 ? 0 : numerator / denominator;
      };

      // Organize data by date for alignment
      const metricsByDate = new Map<string, any>();

      // Process sleep data
      sleepData?.forEach(sleep => {
        const date = sleep.sleepDate;
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).sleepQuality = sleep.sleepQuality;
        metricsByDate.get(date).sleepDuration = sleep.totalDuration;
        metricsByDate.get(date).deepSleep = sleep.deepSleepDuration;
        metricsByDate.get(date).remSleep = sleep.remSleepDuration;
        metricsByDate.get(date).sleepEfficiency = sleep.sleepEfficiency;
        metricsByDate.get(date).hrv = sleep.avgHrv;
        metricsByDate.get(date).restingHR = sleep.minHeartRate;
      });

      // Process mood data
      moodData?.forEach(mood => {
        const date = mood.date;
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).energy = mood.energy;
        metricsByDate.get(date).stress = mood.stress;
      });

      // Process workout data
      workoutSessions?.forEach(workout => {
        const date = workout.date;
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).workoutCompleted = 1;
        metricsByDate.get(date).workoutDuration = workout.duration || 0;
      });

      // Process food logs (calculate daily calories)
      const caloriesByDate = new Map<string, number>();
      foodLogs?.forEach(food => {
        const date = food.date;
        caloriesByDate.set(date, (caloriesByDate.get(date) || 0) + (food.calories || 0));
      });
      caloriesByDate.forEach((calories, date) => {
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).calories = calories;
      });

      // Process water logs
      const waterByDate = new Map<string, number>();
      waterLogs?.forEach(water => {
        const date = water.date;
        waterByDate.set(date, (waterByDate.get(date) || 0) + (water.amount || 0));
      });
      waterByDate.forEach((amount, date) => {
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).hydration = amount;
      });

      // Process training load
      trainingLoadData?.forEach(load => {
        const date = load.date;
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).strain = load.dailyStrain;
        metricsByDate.get(date).recoveryScore = load.recoveryScore;
        metricsByDate.get(date).tsb = load.trainingStressBalance;
      });

      // Process glucose data (daily average)
      const glucoseByDate = new Map<string, number[]>();
      glucoseData?.forEach(glucose => {
        const date = new Date(glucose.timestamp).toISOString().split('T')[0];
        if (!glucoseByDate.has(date)) glucoseByDate.set(date, []);
        glucoseByDate.get(date).push(glucose.glucoseValue);
      });
      glucoseByDate.forEach((values, date) => {
        if (!metricsByDate.has(date)) metricsByDate.set(date, {});
        metricsByDate.get(date).avgGlucose = values.reduce((a, b) => a + b, 0) / values.length;
      });

      // Define metrics to correlate
      const metricNames = [
        'sleepQuality', 'sleepDuration', 'deepSleep', 'remSleep', 'sleepEfficiency',
        'energy', 'stress', 'workoutCompleted', 'workoutDuration',
        'calories', 'hydration', 'strain', 'recoveryScore', 'tsb',
        'hrv', 'restingHR', 'avgGlucose'
      ];

      // Build correlation matrix
      const matrix: any = {};
      const metricLabels: any = {
        sleepQuality: 'Sleep Quality',
        sleepDuration: 'Sleep Duration',
        deepSleep: 'Deep Sleep',
        remSleep: 'REM Sleep',
        sleepEfficiency: 'Sleep Efficiency',
        energy: 'Energy Level',
        stress: 'Stress Level',
        workoutCompleted: 'Workout Frequency',
        workoutDuration: 'Workout Duration',
        calories: 'Calorie Intake',
        hydration: 'Hydration',
        strain: 'Training Strain',
        recoveryScore: 'Recovery Score',
        tsb: 'Training Balance',
        hrv: 'HRV',
        restingHR: 'Resting HR',
        avgGlucose: 'Avg Glucose'
      };

      for (const metric1 of metricNames) {
        matrix[metric1] = {};
        for (const metric2 of metricNames) {
          const data1: number[] = [];
          const data2: number[] = [];

          metricsByDate.forEach(metrics => {
            if (metrics[metric1] != null && metrics[metric2] != null) {
              data1.push(metrics[metric1]);
              data2.push(metrics[metric2]);
            }
          });

          matrix[metric1][metric2] = {
            correlation: data1.length >= 3 ? calculateCorrelation(data1, data2) : null,
            sampleSize: data1.length
          };
        }
      }

      // Find strongest correlations
      const strongCorrelations: any[] = [];
      for (const metric1 of metricNames) {
        for (const metric2 of metricNames) {
          if (metric1 < metric2) { // Avoid duplicates
            const corr = matrix[metric1][metric2]?.correlation;
            if (corr !== null && Math.abs(corr) > 0.5 && matrix[metric1][metric2].sampleSize >= 5) {
              strongCorrelations.push({
                metric1: metricLabels[metric1],
                metric2: metricLabels[metric2],
                correlation: corr,
                strength: Math.abs(corr) > 0.7 ? 'strong' : 'moderate',
                direction: corr > 0 ? 'positive' : 'negative',
                sampleSize: matrix[metric1][metric2].sampleSize
              });
            }
          }
        }
      }

      // Sort by absolute correlation value
      strongCorrelations.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

      res.json({
        matrix,
        metricLabels,
        strongCorrelations: strongCorrelations.slice(0, 10), // Top 10
        dataPoints: metricsByDate.size,
        periodDays: days
      });
    } catch (error) {
      console.error('Correlation matrix error:', error);
      res.status(500).json({ error: "Failed to calculate correlation matrix" });
    }
  });

  // AI Workout Generator route
  app.post("/api/ai/generate-workout", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { goals, experienceLevel, availableEquipment, daysPerWeek, focusAreas, restrictions } = z.object({
        goals: z.string(),
        experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
        availableEquipment: z.array(z.string()),
        daysPerWeek: z.number().min(1).max(7),
        focusAreas: z.array(z.string()).optional(),
        restrictions: z.string().optional()
      }).parse(req.body);

      const userId = req.user!.id;

      // Fetch recent WHOOP recovery data (last 7 days)
      const recentRecovery = await db
        .select()
        .from(whoopRecovery)
        .where(eq(whoopRecovery.userId, userId))
        .orderBy(sql`${whoopRecovery.createdAt} DESC`)
        .limit(7);

      // Fetch recent workout history (last 30 days)
      const recentWorkouts = await db
        .select()
        .from(workoutSessions)
        .where(eq(workoutSessions.userId, userId))
        .orderBy(sql`${workoutSessions.date} DESC`)
        .limit(10);

      // Calculate average recovery score
      const avgRecovery = recentRecovery.length > 0
        ? recentRecovery.reduce((sum, r) => sum + (r.score || 0), 0) / recentRecovery.length
        : null;

      const avgHRV = recentRecovery.length > 0
        ? recentRecovery.reduce((sum, r) => sum + (r.hrv || 0), 0) / recentRecovery.length
        : null;

      // Build context for AI
      const context = `
User Profile:
- Experience Level: ${experienceLevel}
- Available Equipment: ${availableEquipment.join(', ')}
- Training Days per Week: ${daysPerWeek}
- Focus Areas: ${focusAreas?.join(', ') || 'General fitness'}
- Restrictions/Injuries: ${restrictions || 'None'}

Recovery Metrics (Last 7 days):
- Average WHOOP Recovery Score: ${avgRecovery ? avgRecovery.toFixed(1) + '%' : 'No data'}
- Average HRV: ${avgHRV ? avgHRV.toFixed(1) + 'ms' : 'No data'}
- Recent Workout Frequency: ${recentWorkouts.length} workouts in last 30 days

Goals: ${goals}
`;

      // Generate workout program using GPT-4
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert personal trainer and exercise physiologist. Create comprehensive personalized workout programs based on user data, recovery metrics, and goals. 

Create a detailed ${daysPerWeek}-day per week training program with specific daily workouts. Each day should be a complete workout session with proper warm-up, main exercises, and cool-down.

Return ONLY valid JSON in this exact format:
{
  "title": "Descriptive Program Name (e.g., 4-Week Strength Building Program)",
  "description": "Brief overview of the program and what the user will achieve",
  "difficulty": "beginner|intermediate|advanced",
  "focus": "strength|hypertrophy|endurance|mixed",
  "durationWeeks": 4,
  "daysPerWeek": ${daysPerWeek},
  "weeklyPlan": [
    {
      "day": 1,
      "dayName": "Day 1: Full Body Strength",
      "duration": 60,
      "focus": "Full Body|Upper|Lower|Push|Pull|Legs",
      "warmup": [
        {
          "exercise": "Light Cardio",
          "duration": "5-10 min",
          "notes": "Treadmill, bike, or rowing"
        },
        {
          "exercise": "Dynamic Stretches",
          "duration": "5 min",
          "notes": "Arm circles, leg swings, torso twists"
        }
      ],
      "exercises": [
        {
          "name": "Exercise Name",
          "sets": number,
          "reps": "8-12 or time/distance",
          "rest": "60-90 seconds",
          "tempo": "2-0-2-0 (optional)",
          "equipment": "Barbell|Dumbbell|Bodyweight|etc",
          "targetMuscles": ["Primary muscle", "Secondary muscle"],
          "notes": "Detailed form cues, modifications, and progressions"
        }
      ],
      "cooldown": [
        {
          "exercise": "Static Stretching",
          "duration": "5-10 min",
          "notes": "Focus on worked muscle groups"
        }
      ]
    }
  ],
  "progressionPlan": "Detailed week-by-week progression strategy for 4+ weeks",
  "recoveryGuidance": "Specific recovery recommendations based on WHOOP metrics, including sleep, nutrition, and active recovery suggestions",
  "nutritionGuidance": "Basic nutrition recommendations to support the training program",
  "notes": "Additional tips, warnings, or modifications for injuries/restrictions"
}

IMPORTANT:
- Create ${daysPerWeek} different workout days that can be repeated weekly
- Each day should be 45-75 minutes total
- Include 4-6 main exercises per session
- Provide specific equipment needed
- Include warm-up and cool-down routines
- Add detailed form cues and safety notes
- Account for user's experience level and restrictions
- Use WHOOP recovery data to adjust intensity recommendations`
          },
          {
            role: "user",
            content: context
          }
        ],
        temperature: 0.8,
        max_tokens: 4000
      });

      const responseText = completion.choices[0]?.message?.content;
      
      if (!responseText) {
        throw new Error('No response from AI');
      }

      // Parse and validate the AI response
      const parsedProgram = JSON.parse(responseText);
      const workoutProgram = aiWorkoutProgramSchema.parse(parsedProgram);

      res.json({
        success: true,
        program: workoutProgram,
        metadata: {
          avgRecovery,
          avgHRV,
          recentWorkoutCount: recentWorkouts.length
        }
      });
    } catch (error) {
      console.error('AI Workout Generator error:', error);
      if (error instanceof z.ZodError) {
        return res.status(500).json({ error: "AI generated invalid workout structure. Please try again." });
      }
      res.status(500).json({ error: "Failed to generate workout program" });
    }
  });

  // Save generated workout plan
  app.post("/api/ai/save-workout-plan", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { program } = z.object({
        program: aiWorkoutProgramSchema
      }).parse(req.body);

      const userId = req.user!.id;

      // Calculate total duration (average of all workout days)
      const totalDuration = program.weeklyPlan.length > 0
        ? Math.round(program.weeklyPlan.reduce((sum: number, day: any) => sum + (day.duration || 60), 0) / program.weeklyPlan.length)
        : 60;

      // Save the workout plan to database
      const [savedPlan] = await db.insert(workoutPlans).values({
        userId,
        title: program.title,
        exercises: program.weeklyPlan, // Store the entire weekly plan as JSON
        totalDuration,
        difficulty: program.difficulty,
        focus: program.focus,
      }).returning();

      res.json({
        success: true,
        planId: savedPlan.id,
        plan: savedPlan
      });
    } catch (error) {
      console.error('Save workout plan error:', error);
      console.error('Error details:', error instanceof Error ? error.message : String(error));
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      res.status(500).json({ error: "Failed to save workout plan" });
    }
  });

  // Schedule workout plan to calendar
  app.post("/api/ai/schedule-workout-plan", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { planId, startDate, scheduleDays, timeSlot } = z.object({
        planId: z.string(),
        startDate: z.string(), // ISO date string
        scheduleDays: z.array(z.number()).min(1).max(7), // Array of day numbers (0=Sunday, 1=Monday, etc.)
        timeSlot: z.object({
          startTime: z.string(), // HH:MM format
          endTime: z.string().optional(), // HH:MM format
        }).optional()
      }).parse(req.body);

      const userId = req.user!.id;

      // Fetch the workout plan
      const [plan] = await db.select().from(workoutPlans)
        .where(and(
          eq(workoutPlans.id, planId),
          eq(workoutPlans.userId, userId)
        ));

      if (!plan) {
        return res.status(404).json({ error: "Workout plan not found" });
      }

      const weeklyPlan = plan.exercises as any[];
      const start = new Date(startDate);
      const eventsCreated = [];
      
      // Create calendar events for the next 4 weeks
      const weeksToSchedule = 4;
      
      // Track which workout day we're on (increments sequentially across all weeks)
      let workoutCounter = 0;
      
      for (let week = 0; week < weeksToSchedule; week++) {
        for (const dayOfWeek of scheduleDays) {
          // Calculate the date for this workout
          // First, find the next occurrence of the target day of the week from start date
          const startDayOfWeek = start.getDay();
          const daysUntilTarget = (dayOfWeek - startDayOfWeek + 7) % 7;
          
          // Add the days until target day plus the weekly offset
          const workoutDate = new Date(start);
          workoutDate.setDate(start.getDate() + daysUntilTarget + (week * 7));
          
          // Get the corresponding workout from the weekly plan (cycle through if needed)
          const workoutIndex = workoutCounter % weeklyPlan.length;
          const workout = weeklyPlan[workoutIndex];
          
          // Increment counter for next workout
          workoutCounter++;
          
          if (!workout) continue;

          const dateStr = workoutDate.toISOString().split('T')[0];
          
          // Create calendar event
          const [event] = await db.insert(calendarEvents).values({
            userId,
            title: workout.dayName || `Workout Day ${workout.day}`,
            description: `${plan.title} - ${workout.focus || 'Training Session'}\n\nExercises: ${workout.exercises?.length || 0} exercises\nDuration: ${workout.duration || plan.totalDuration} min`,
            eventType: 'workout',
            date: dateStr,
            startTime: timeSlot?.startTime || '09:00',
            endTime: timeSlot?.endTime || (timeSlot?.startTime ? addMinutes(timeSlot.startTime, workout.duration || 60) : '10:00'),
            color: '#14b8a6', // Teal color for workouts
            workoutPlanId: planId,
            workoutDayIndex: workoutIndex, // Store which day from the weekly plan this is
            completed: false,
          }).returning();

          eventsCreated.push(event);
        }
      }

      res.json({
        success: true,
        eventsCreated: eventsCreated.length,
        events: eventsCreated
      });
    } catch (error) {
      console.error('Schedule workout plan error:', error);
      res.status(500).json({ error: "Failed to schedule workout plan" });
    }
  });

  // Get saved AI workout plans
  app.get("/api/ai/saved-workout-plans", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;

      const plans = await db.select().from(workoutPlans)
        .where(eq(workoutPlans.userId, userId))
        .orderBy(desc(workoutPlans.createdAt));

      res.json({
        success: true,
        plans
      });
    } catch (error) {
      console.error('Fetch saved workout plans error:', error);
      res.status(500).json({ error: "Failed to fetch saved workout plans" });
    }
  });

  // Helper function to add minutes to HH:MM time string
  function addMinutes(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
  }

  // AI Meal Planner route
  app.post("/api/ai/generate-meal-plan", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { goals, dietaryPreference, allergies, mealsPerDay, daysToGenerate, calorieTarget, macroSplit } = z.object({
        goals: z.string(),
        dietaryPreference: z.enum(['omnivore', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'paleo']),
        allergies: z.array(z.string()).optional(),
        mealsPerDay: z.number().min(1).max(6),
        daysToGenerate: z.number().min(1).max(7),
        calorieTarget: z.number().optional(),
        macroSplit: z.object({
          protein: z.number(),
          carbs: z.number(),
          fats: z.number()
        }).optional()
      }).parse(req.body);

      const userId = req.user!.id;

      // Fetch user's preferences and recent nutrition data
      const userPrefs = await storage.getUserPreferences(userId);
      const healthMetrics = await storage.getHealthMetrics(userId);

      // Calculate recommended calories if not provided
      const targetCalories = calorieTarget || healthMetrics?.dailyCalorieGoal || 2000;

      // Build context for AI
      const context = `
User Nutrition Profile:
- Goals: ${goals}
- Dietary Preference: ${dietaryPreference}
- Allergies/Restrictions: ${allergies && allergies.length > 0 ? allergies.join(', ') : 'None'}
- Meals per Day: ${mealsPerDay}
- Daily Calorie Target: ${targetCalories} kcal
- Macro Split: ${macroSplit ? `Protein ${macroSplit.protein}%, Carbs ${macroSplit.carbs}%, Fats ${macroSplit.fats}%` : 'Balanced (30/40/30)'}
- Days to Generate: ${daysToGenerate}
- Current Weight: ${healthMetrics?.weight || 'Not specified'} ${userPrefs?.units || 'lbs'}
`;

      // Generate meal plan using GPT-4
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert nutritionist and meal planner. Create personalized meal plans based on user goals, dietary preferences, and calorie/macro targets. Return ONLY valid JSON in this exact format:
{
  "title": "Plan Name (e.g., 7-Day High Protein Plan)",
  "totalDays": number,
  "dailyCalories": number,
  "macros": {
    "protein": percentage,
    "carbs": percentage,
    "fats": percentage
  },
  "days": [
    {
      "day": "Monday",
      "meals": [
        {
          "name": "Meal Name",
          "type": "breakfast|lunch|dinner|snack",
          "calories": number,
          "protein": grams,
          "carbs": grams,
          "fats": grams,
          "ingredients": [
            {
              "item": "ingredient name",
              "amount": "quantity with unit (e.g., 2 cups, 100g)"
            }
          ],
          "instructions": "Brief summary of cooking method",
          "detailedInstructions": [
            "Step 1 description",
            "Step 2 description",
            "Step 3 description"
          ],
          "prepTime": minutes,
          "cookTime": minutes,
          "servings": number,
          "difficulty": "easy|medium|hard",
          "tips": "Optional cooking tips or variations"
        }
      ]
    }
  ],
  "shoppingList": ["ingredient1", "ingredient2", ...],
  "mealPrepTips": "Tips for preparing meals in advance",
  "nutritionGuidance": "Additional nutrition advice"
}

Important: Provide detailed step-by-step cooking instructions in the detailedInstructions array. Make each step clear and actionable.`
          },
          {
            role: "user",
            content: context
          }
        ],
        temperature: 0.8,
        max_tokens: 4000
      });

      const responseText = completion.choices[0]?.message?.content;
      
      if (!responseText) {
        throw new Error('No response from AI');
      }

      // Parse and validate the AI response
      const parsedPlan = JSON.parse(responseText);
      const mealPlan = aiMealPlanSchema.parse(parsedPlan);

      // Save the generated plan to database
      const savedPlan = await storage.createAiMealPlan({
        userId,
        goals,
        dietaryPreference,
        allergies: allergies || [],
        mealsPerDay,
        daysToGenerate,
        calorieTarget: targetCalories,
        macroSplit: macroSplit || null,
        mealPlanData: mealPlan,
        metadata: {
          targetCalories,
          dietaryPreference,
          generatedAt: new Date().toISOString()
        }
      });

      res.json({
        success: true,
        mealPlan,
        planId: savedPlan.id,
        metadata: {
          targetCalories,
          dietaryPreference,
          generatedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('AI Meal Planner error:', error);
      res.status(500).json({ error: "Failed to generate meal plan" });
    }
  });

  // Get user's saved AI meal plans
  app.get("/api/ai/meal-plans", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      
      const plans = await storage.getAiMealPlans(userId, limit);
      res.json(plans);
    } catch (error) {
      console.error('Get meal plans error:', error);
      res.status(500).json({ error: "Failed to fetch meal plans" });
    }
  });

  // Get a specific AI meal plan
  app.get("/api/ai/meal-plans/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const planId = req.params.id;
      
      const plan = await storage.getAiMealPlan(planId, userId);
      
      if (!plan) {
        return res.status(404).json({ error: "Meal plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      console.error('Get meal plan error:', error);
      res.status(500).json({ error: "Failed to fetch meal plan" });
    }
  });

  // Delete an AI meal plan
  app.delete("/api/ai/meal-plans/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const planId = req.params.id;
      
      await storage.deleteAiMealPlan(planId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete meal plan error:', error);
      res.status(500).json({ error: "Failed to delete meal plan" });
    }
  });

  // Update meal plan name
  app.patch("/api/ai/meal-plans/:id/name", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const planId = req.params.id;
      const { planName } = z.object({
        planName: z.string().min(1).max(100)
      }).parse(req.body);
      
      const updated = await storage.updateAiMealPlanName(planId, userId, planName);
      res.json(updated);
    } catch (error) {
      console.error('Update meal plan name error:', error);
      res.status(500).json({ error: "Failed to update meal plan name" });
    }
  });

  // AI-Powered Weekly Summaries Routes
  
  // Get all summaries for a user
  app.get("/api/summaries", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const { type, limit } = z.object({
        type: z.enum(['weekly_progress', 'health_insights', 'monthly_review']).optional(),
        limit: z.string().optional()
      }).parse(req.query);

      let query = db.select().from(weeklySummaries)
        .where(eq(weeklySummaries.userId, userId))
        .orderBy(desc(weeklySummaries.weekStart));

      if (type) {
        query = query.where(
          and(
            eq(weeklySummaries.userId, userId),
            eq(weeklySummaries.summaryType, type)
          )
        ) as any;
      }

      if (limit) {
        query = query.limit(parseInt(limit)) as any;
      }

      const summaries = await query;
      res.json(summaries);
    } catch (error) {
      console.error('Get summaries error:', error);
      res.status(500).json({ error: "Failed to fetch summaries" });
    }
  });

  // Get a specific summary
  app.get("/api/summaries/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const summaryId = req.params.id;

      const [summary] = await db.select().from(weeklySummaries)
        .where(
          and(
            eq(weeklySummaries.id, summaryId),
            eq(weeklySummaries.userId, userId)
          )
        );

      if (!summary) {
        return res.status(404).json({ error: "Summary not found" });
      }

      res.json(summary);
    } catch (error) {
      console.error('Get summary error:', error);
      res.status(500).json({ error: "Failed to fetch summary" });
    }
  });

  // Generate new AI-powered summary
  app.post("/api/summaries/generate", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;
      const { weekStart, weekEnd, summaryType } = z.object({
        weekStart: z.string(), // ISO date string
        weekEnd: z.string(), // ISO date string
        summaryType: z.enum(['weekly_progress', 'health_insights', 'monthly_review']).default('weekly_progress')
      }).parse(req.body);

      // Fetch data for the specified time period
      
      // 1. Fetch workouts
      const workouts = await db.select().from(workoutSessions)
        .where(
          and(
            eq(workoutSessions.userId, userId),
            sql`${workoutSessions.date} >= ${weekStart}`,
            sql`${workoutSessions.date} <= ${weekEnd}`
          )
        );

      // 2. Fetch meals/food logs
      const meals = await db.select().from(foodLogs)
        .where(
          and(
            eq(foodLogs.userId, userId),
            sql`${foodLogs.date} >= ${weekStart}`,
            sql`${foodLogs.date} <= ${weekEnd}`
          )
        );

      // 3. Fetch WHOOP recovery data
      const whoopData = await db.select().from(whoopRecovery)
        .where(
          and(
            eq(whoopRecovery.userId, userId),
            sql`DATE(${whoopRecovery.createdAt}) >= ${weekStart}`,
            sql`DATE(${whoopRecovery.createdAt}) <= ${weekEnd}`
          )
        );

      // 4. Fetch health metrics
      const healthData = await db.select().from(healthMetrics)
        .where(eq(healthMetrics.userId, userId))
        .limit(1);

      // 5. Fetch mood/mental state reflections
      const reflections = await db.select().from(moodLogs)
        .where(
          and(
            eq(moodLogs.userId, userId),
            sql`${moodLogs.date} >= ${weekStart}`,
            sql`${moodLogs.date} <= ${weekEnd}`
          )
        );

      // Calculate metrics
      const workoutsCompleted = workouts.length;
      const totalCaloriesBurned = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
      const avgRecoveryScore = whoopData.length > 0
        ? whoopData.reduce((sum, r) => sum + (r.score || 0), 0) / whoopData.length
        : null;
      const avgHRV = whoopData.length > 0
        ? whoopData.reduce((sum, r) => sum + (r.hrv || 0), 0) / whoopData.length
        : null;
      const avgRestingHR = whoopData.length > 0
        ? whoopData.reduce((sum, r) => sum + (r.rhr || 0), 0) / whoopData.length
        : null;
      const mealLogsCount = meals.length;
      const avgDailyCalories = meals.length > 0
        ? Math.round(meals.reduce((sum, m) => sum + (m.calories || 0), 0) / Math.max(1, new Set(meals.map(m => m.date)).size))
        : null;

      // Build context for AI summary generation
      const context = `
Time Period: ${new Date(weekStart).toLocaleDateString()} - ${new Date(weekEnd).toLocaleDateString()}
Summary Type: ${summaryType}

WORKOUT SUMMARY:
- Workouts Completed: ${workoutsCompleted}
- Total Calories Burned: ${totalCaloriesBurned}
- Workout Types: ${workouts.map(w => w.workoutType || 'General').join(', ') || 'None'}

NUTRITION SUMMARY:
- Meals Logged: ${mealLogsCount}
- Average Daily Calories: ${avgDailyCalories || 'Not tracked'}
- User's Daily Calorie Goal: ${healthData[0]?.dailyCalorieGoal || 'Not set'}

RECOVERY & HEALTH METRICS:
${avgRecoveryScore ? `- Average WHOOP Recovery Score: ${avgRecoveryScore.toFixed(1)}%` : '- No WHOOP data available'}
${avgHRV ? `- Average HRV: ${avgHRV.toFixed(1)} ms` : ''}
${avgRestingHR ? `- Average Resting Heart Rate: ${avgRestingHR.toFixed(0)} bpm` : ''}

MENTAL WELLNESS:
- Reflections/Mood Logs: ${reflections.length}
${reflections.length > 0 ? `- Moods tracked: ${reflections.map(r => r.mood).join(', ')}` : ''}

USER GOALS:
${healthData[0]?.goal ? `- Primary Goal: ${healthData[0].goal}` : '- No goals set'}
${healthData[0]?.goalWeight ? `- Goal Weight: ${healthData[0].goalWeight} lbs` : ''}
      `;

      // Generate AI summary
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a health and fitness coach analyzing user data to provide insightful weekly summaries. 
            
Generate a comprehensive but concise summary that:
1. Highlights key achievements and progress
2. Identifies trends (positive and concerning)
3. Provides actionable recommendations
4. Celebrates wins while being constructive about areas for improvement
5. Is encouraging and motivational

Return ONLY valid JSON in this exact format:
{
  "summary": "Main summary text (2-3 paragraphs)",
  "achievements": ["Achievement 1", "Achievement 2", "Achievement 3"],
  "areasForImprovement": ["Area 1", "Area 2"],
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "insights": {
    "workoutTrend": "improving|stable|declining",
    "recoveryTrend": "good|fair|needs_attention",
    "nutritionTrend": "on_track|needs_adjustment",
    "keyTakeaway": "One-sentence key insight"
  }
}`
          },
          {
            role: "user",
            content: context
          }
        ],
        temperature: 0.7,
      });

      const aiResponse = completion.choices[0]?.message?.content;
      if (!aiResponse) {
        throw new Error('No response from AI');
      }

      // Parse and validate AI response
      const parsedResponse = JSON.parse(aiResponse);
      const parsed = aiProgressSummarySchema.parse(parsedResponse);

      // Save summary to database
      const [savedSummary] = await db.insert(weeklySummaries).values({
        userId,
        weekStart,
        weekEnd,
        summaryType,
        content: parsed.summary,
        insights: parsed.insights,
        workoutsCompleted,
        totalCaloriesBurned,
        averageRecoveryScore: avgRecoveryScore,
        averageHRV: avgHRV,
        averageRestingHR: avgRestingHR,
        mealLogsCount,
        averageDailyCalories: avgDailyCalories,
        achievements: parsed.achievements,
        areasForImprovement: parsed.areasForImprovement,
        recommendations: parsed.recommendations,
      }).returning();

      res.json({
        success: true,
        summary: savedSummary
      });
    } catch (error) {
      console.error('Generate summary error:', error);
      res.status(500).json({ error: "Failed to generate summary" });
    }
  });

  // Injury Prevention Alert System
  app.get("/api/ai/injury-risk-assessment", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.id;

      // Fetch training load metrics
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const weekDate = thirtyDaysAgo.toISOString().split('T')[0];

      const trainingLoad = await storage.getTrainingLoadByWeek(userId, weekDate);

      // Fetch WHOOP recovery data if available
      let whoopData = null;
      try {
        const whoopIntegration = await storage.getWhoopIntegration(userId);
        if (whoopIntegration?.accessToken) {
          const response = await fetch(
            'https://api.prod.whoop.com/developer/v1/recovery?limit=7',
            {
              headers: { Authorization: `Bearer ${whoopIntegration.accessToken}` }
            }
          );
          if (response.ok) {
            const data = await response.json();
            whoopData = data.records || [];
          }
        }
      } catch (error) {
        console.log('WHOOP data not available:', error);
      }

      // Fetch recent workouts
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentWorkouts = await storage.getWorkoutsByDateRange(
        userId,
        sevenDaysAgo.toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      );

      // Calculate average recovery if WHOOP data available
      let avgRecovery = 0;
      let avgHRV = 0;
      if (whoopData && whoopData.length > 0) {
        const recoveryScores = whoopData.map((r: any) => r.score?.recovery_score || 0).filter((s: number) => s > 0);
        const hrvScores = whoopData.map((r: any) => r.score?.hrv_rmssd_milli || 0).filter((s: number) => s > 0);
        avgRecovery = recoveryScores.length > 0 ? recoveryScores.reduce((a: number, b: number) => a + b, 0) / recoveryScores.length : 0;
        avgHRV = hrvScores.length > 0 ? hrvScores.reduce((a: number, b: number) => a + b, 0) / hrvScores.length : 0;
      }

      // Injury Risk Assessment Logic
      let riskLevel: "low" | "moderate" | "high" | "critical" = "low";
      const alerts: Array<{
        type: "warning" | "danger" | "critical";
        title: string;
        message: string;
        recommendation: string;
      }> = [];

      // Check 1: Training Stress Balance (TSB)
      if (trainingLoad.length > 0) {
        const latestLoad = trainingLoad[trainingLoad.length - 1];
        const tsb = latestLoad.tsb || 0;
        const atl = latestLoad.atl || 0;
        const ctl = latestLoad.ctl || 0;

        if (tsb < -30) {
          riskLevel = "critical";
          alerts.push({
            type: "critical",
            title: "Critical Fatigue Level",
            message: `Your Training Stress Balance is ${tsb.toFixed(1)}, indicating severe fatigue.`,
            recommendation: "Take 2-3 days of complete rest immediately. High injury risk."
          });
        } else if (tsb < -20) {
          if (riskLevel === "low") riskLevel = "high";
          alerts.push({
            type: "danger",
            title: "High Fatigue Detected",
            message: `TSB at ${tsb.toFixed(1)} shows significant accumulated fatigue.`,
            recommendation: "Reduce training intensity by 50% and prioritize recovery for 3-5 days."
          });
        } else if (tsb < -10) {
          if (riskLevel === "low") riskLevel = "moderate";
          alerts.push({
            type: "warning",
            title: "Moderate Fatigue",
            message: `TSB at ${tsb.toFixed(1)} indicates you're carrying fatigue.`,
            recommendation: "Consider a deload week with reduced volume and intensity."
          });
        }

        // Check 2: Acute:Chronic Workload Ratio
        if (atl > 0 && ctl > 0) {
          const acrRatio = atl / ctl;
          if (acrRatio > 1.5) {
            riskLevel = riskLevel === "low" ? "high" : riskLevel;
            alerts.push({
              type: "danger",
              title: "Training Load Spike Detected",
              message: `Acute load is ${acrRatio.toFixed(2)}x your chronic load - too rapid increase.`,
              recommendation: "Reduce training volume by 30-40% to allow your body to adapt."
            });
          } else if (acrRatio > 1.3) {
            riskLevel = riskLevel === "low" ? "moderate" : riskLevel;
            alerts.push({
              type: "warning",
              title: "Training Load Increasing Rapidly",
              message: `Acute:Chronic ratio of ${acrRatio.toFixed(2)} suggests rapid load increase.`,
              recommendation: "Monitor closely and avoid further increases for 1-2 weeks."
            });
          }
        }
      }

      // Check 3: Low Recovery During High Training
      if (avgRecovery > 0 && avgRecovery < 33 && recentWorkouts.length >= 4) {
        riskLevel = riskLevel === "low" ? "high" : riskLevel;
        alerts.push({
          type: "danger",
          title: "Poor Recovery During High Training",
          message: `Average recovery is ${avgRecovery.toFixed(0)}% while maintaining high training frequency.`,
          recommendation: "Take 2-3 rest days. Your body is not recovering adequately."
        });
      } else if (avgRecovery > 0 && avgRecovery < 50 && recentWorkouts.length >= 5) {
        riskLevel = riskLevel === "low" ? "moderate" : riskLevel;
        alerts.push({
          type: "warning",
          title: "Suboptimal Recovery",
          message: `Recovery averaging ${avgRecovery.toFixed(0)}% with ${recentWorkouts.length} workouts this week.`,
          recommendation: "Consider adding an extra rest day or reducing intensity."
        });
      }

      // Check 4: Training Frequency Without Rest
      const workoutDates = recentWorkouts.map(w => w.date).sort();
      let consecutiveDays = 1;
      let maxConsecutive = 1;
      for (let i = 1; i < workoutDates.length; i++) {
        const prevDate = new Date(workoutDates[i - 1]);
        const currDate = new Date(workoutDates[i]);
        const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          consecutiveDays++;
          maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
        } else {
          consecutiveDays = 1;
        }
      }

      if (maxConsecutive >= 10) {
        riskLevel = riskLevel === "low" ? "high" : riskLevel;
        alerts.push({
          type: "danger",
          title: "Excessive Training Frequency",
          message: `${maxConsecutive} consecutive training days without rest.`,
          recommendation: "Schedule at least 1-2 rest days immediately. Overtraining risk is very high."
        });
      } else if (maxConsecutive >= 7) {
        riskLevel = riskLevel === "low" ? "moderate" : riskLevel;
        alerts.push({
          type: "warning",
          title: "High Training Frequency",
          message: `${maxConsecutive} consecutive training days detected.`,
          recommendation: "Plan a rest day within the next 2 days to prevent overtraining."
        });
      }

      // If no alerts, provide positive feedback
      if (alerts.length === 0) {
        alerts.push({
          type: "warning",
          title: "Injury Risk: Low",
          message: "Your training load and recovery metrics are within healthy ranges.",
          recommendation: "Continue with your current training program. Maintain consistent recovery practices."
        });
      }

      res.json({
        success: true,
        riskLevel,
        alerts,
        metrics: {
          avgRecovery: avgRecovery > 0 ? avgRecovery.toFixed(1) : null,
          avgHRV: avgHRV > 0 ? avgHRV.toFixed(1) : null,
          recentWorkoutCount: recentWorkouts.length,
          consecutiveTrainingDays: maxConsecutive,
          trainingLoad: trainingLoad.length > 0 ? {
            atl: trainingLoad[trainingLoad.length - 1].atl?.toFixed(1),
            ctl: trainingLoad[trainingLoad.length - 1].ctl?.toFixed(1),
            tsb: trainingLoad[trainingLoad.length - 1].tsb?.toFixed(1)
          } : null
        },
        assessedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Injury risk assessment error:', error);
      res.status(500).json({ error: "Failed to assess injury risk" });
    }
  });

  // Achievements routes
  app.get("/api/users/:userId/achievements", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const achievements = await storage.getAchievements(req.params.userId);
    res.json(achievements);
  });

  // Water Log routes
  app.get("/api/users/:userId/water-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const log = await storage.getWaterLog(req.params.userId, date);
    res.json(log || { milliliters: 0 });
  });

  app.post("/api/users/:userId/water-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { milliliters, date } = z.object({ 
        milliliters: z.number(), 
        date: z.string() 
      }).parse(req.body);
      
      const log = await storage.updateWaterLog(req.params.userId, date, milliliters);
      
      if (milliliters >= 2000) {
        const stats = await storage.getUserStats(req.params.userId);
        await storage.updateUserStats(req.params.userId, { 
          currency: (stats.currency ?? 0) + 10 
        });
      }
      
      await checkAndUpdateChallenges(req.params.userId, date);
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Steps Log routes
  app.get("/api/users/:userId/steps-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const log = await storage.getStepsLog(req.params.userId, date);
    res.json(log || { steps: 0 });
  });

  app.post("/api/users/:userId/steps-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { steps, date } = z.object({ 
        steps: z.number(), 
        date: z.string() 
      }).parse(req.body);
      
      const log = await storage.updateStepsLog(req.params.userId, date, steps);
      
      if (steps >= 10000) {
        const stats = await storage.getUserStats(req.params.userId);
        await storage.updateUserStats(req.params.userId, { 
          currency: (stats.currency ?? 0) + 25 
        });
      }
      
      await checkAndUpdateChallenges(req.params.userId, date);
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Dashboard summary
  app.get("/api/users/:userId/dashboard", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const date = new Date().toISOString().split('T')[0];
    
    const [
      healthMetrics,
      foodLogs,
      waterLog,
      stats,
      challenges,
      tasks
    ] = await Promise.all([
      storage.getHealthMetrics(req.params.userId),
      storage.getFoodLogs(req.params.userId, date),
      storage.getWaterLog(req.params.userId, date),
      storage.getUserStats(req.params.userId),
      storage.getChallenges(req.params.userId, date),
      storage.getTasks(req.params.userId, date)
    ]);

    const totalCalories = foodLogs.reduce((sum, log) => sum + log.calories, 0);
    const calorieGoal = healthMetrics?.dailyCalorieGoal || 2000;
    const completedTasks = tasks.filter(t => t.completed).length;
    const completedChallenges = challenges.filter(c => c.completed).length;

    res.json({
      calories: { current: totalCalories, goal: calorieGoal },
      water: { current: waterLog?.milliliters || 0, goal: 2000 },
      streak: stats.currentStreak,
      weeklyProgress: Math.round((completedTasks + completedChallenges * 2) / 10 * 100),
      todayChallenge: challenges.find(c => !c.completed) || null,
      stats: {
        nutrition: Math.min(Math.round((totalCalories / calorieGoal) * 100), 100),
        supplements: 100,
        tasks: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
        challenges: challenges.length ? Math.round((completedChallenges / challenges.length) * 100) : 0,
      }
    });
  });

  // Messari API proxy routes
  app.get("/api/markets/assets", requireAuth, async (req: AuthRequest, res) => {
    try {
      const headers: Record<string, string> = {};
      if (process.env.MESSARI_API_KEY) {
        headers['x-messari-api-key'] = process.env.MESSARI_API_KEY;
      }
      
      const response = await fetch('https://data.messari.io/api/v1/assets?fields=id,symbol,name,slug,metrics/market_data&limit=100', {
        headers
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Messari API error:', response.status, errorText);
        return res.status(response.status).json({ error: 'Failed to fetch assets' });
      }
      
      const data = await response.json();
      
      if (!data.data || data.data.length === 0) {
        console.warn('Messari API returned no data');
      }
      
      res.json(data);
    } catch (error) {
      console.error('Error fetching Messari data:', error);
      res.status(500).json({ error: 'Failed to fetch market data' });
    }
  });

  app.get("/api/markets/assets/:assetId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const headers: Record<string, string> = {};
      if (process.env.MESSARI_API_KEY) {
        headers['x-messari-api-key'] = process.env.MESSARI_API_KEY;
      }
      
      const response = await fetch(`https://data.messari.io/api/v1/assets/${req.params.assetId}/metrics`, {
        headers
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Messari Asset API error:', response.status, errorText);
        return res.status(response.status).json({ error: 'Failed to fetch asset metrics' });
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching Messari asset data:', error);
      res.status(500).json({ error: 'Failed to fetch asset data' });
    }
  });

  app.get("/api/markets/news", requireAuth, async (req: AuthRequest, res) => {
    try {
      const headers: Record<string, string> = {};
      if (process.env.MESSARI_API_KEY) {
        headers['x-messari-api-key'] = process.env.MESSARI_API_KEY;
      }
      
      const response = await fetch('https://data.messari.io/api/v1/news?fields=id,title,content,url,published_at,references', {
        headers
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Messari News API error:', response.status, errorText);
        return res.status(response.status).json({ error: 'Failed to fetch news' });
      }
      
      const data = await response.json();
      
      if (!data.data || data.data.length === 0) {
        console.warn('Messari News API returned no data');
      }
      
      res.json(data);
    } catch (error) {
      console.error('Error fetching Messari news:', error);
      res.status(500).json({ error: 'Failed to fetch news' });
    }
  });

  // Price Alerts routes
  app.get("/api/users/:userId/price-alerts", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const alerts = await storage.getPriceAlerts(req.params.userId);
    res.json(alerts);
  });

  app.post("/api/users/:userId/price-alerts", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertPriceAlertSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const alert = await storage.createPriceAlert(data);
      res.json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/price-alerts/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deletePriceAlert(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  app.patch("/api/users/:userId/price-alerts/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);
      const alert = await storage.updatePriceAlertStatus(req.params.id, req.params.userId, isActive);
      res.json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Favorite Assets routes
  app.get("/api/users/:userId/favorite-assets", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const favorites = await storage.getFavoriteAssets(req.params.userId);
    res.json(favorites);
  });

  app.post("/api/users/:userId/favorite-assets", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFavoriteAssetSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const favorite = await storage.addFavoriteAsset(data);
      res.json(favorite);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/favorite-assets/:id", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.removeFavoriteAsset(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  // Notes routes
  app.get("/api/users/:userId/notes", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const notes = await storage.getNotes(req.params.userId);
    res.json(notes);
  });

  app.get("/api/users/:userId/notes/:noteId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const note = await storage.getNote(req.params.noteId, req.params.userId);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(note);
  });

  app.post("/api/users/:userId/notes", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertNoteSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const note = await storage.createNote(data);
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/notes/:noteId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = z.object({
        title: z.string().optional(),
        content: z.string().optional()
      }).parse(req.body);
      
      const note = await storage.updateNote(req.params.noteId, req.params.userId, data);
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/notes/:noteId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteNote(req.params.noteId, req.params.userId);
    res.json({ success: true });
  });

  // AI Weakness Recommendations
  app.post("/api/users/:userId/ai-weakness-recommendations", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { weaknesses } = req.body;
      
      if (!weaknesses || weaknesses.length === 0) {
        return res.json({ recommendations: [] });
      }

      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      const prompt = `You are a personal development coach. Analyze the following weaknesses and provide actionable training recommendations to help strengthen each area.

Weaknesses:
${weaknesses.map((w: string, i: number) => `${i + 1}. ${w}`).join('\n')}

For each weakness, provide:
1. A specific, actionable recommendation
2. 3-4 practical practice ideas
3. An estimated time to see improvement (e.g., "2-3 months with daily practice")

Respond in JSON format as an array of objects with this structure:
{
  "recommendations": [
    {
      "weakness": "the weakness",
      "recommendation": "specific actionable advice",
      "practiceIdeas": ["idea 1", "idea 2", "idea 3"],
      "estimatedTimeToImprove": "timeframe"
    }
  ]
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7,
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      res.json(response);
    } catch (error) {
      console.error("AI recommendations error:", error);
      res.status(500).json({ error: "Failed to generate AI recommendations" });
    }
  });

  // Template routes
  app.get("/api/templates", async (req: AuthRequest, res) => {
    const userId = req.user?.id;
    const category = req.query.category as string | undefined;
    const templates = await storage.getTemplates(userId, category);
    res.json(templates);
  });

  app.get("/api/templates/:templateId", requireAuth, async (req: AuthRequest, res) => {
    const template = await storage.getTemplate(req.params.templateId);
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    
    // Only allow access to system templates or user's own templates
    if (!template.isSystem && template.userId !== req.user!.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    
    res.json(template);
  });

  app.post("/api/templates", requireAuth, async (req: AuthRequest, res) => {
    try {
      const data = insertTemplateSchema.parse({
        ...req.body,
        userId: req.user!.id,
        isSystem: false
      });
      const template = await storage.createTemplate(data);
      res.json(template);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/templates/:templateId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const data = z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        content: z.any().optional(),
        tags: z.array(z.string()).optional()
      }).parse(req.body);
      
      const template = await storage.updateTemplate(req.params.templateId, req.user!.id, data);
      res.json(template);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/templates/:templateId", requireAuth, async (req: AuthRequest, res) => {
    await storage.deleteTemplate(req.params.templateId, req.user!.id);
    res.json({ success: true });
  });

  app.post("/api/templates/:templateId/use", requireAuth, async (req: AuthRequest, res) => {
    // Verify user can access this template before incrementing usage
    const template = await storage.getTemplate(req.params.templateId);
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    
    // Only allow incrementing usage for system templates or user's own templates
    if (!template.isSystem && template.userId !== req.user!.id) {
      return res.status(403).json({ error: "Access denied" });
    }
    
    await storage.incrementTemplateUsage(req.params.templateId);
    res.json({ success: true });
  });

  // Habits routes
  app.get("/api/users/:userId/habits", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const habits = await storage.getHabits(req.params.userId);
    res.json(habits);
  });

  app.get("/api/users/:userId/habits/:habitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const habit = await storage.getHabit(req.params.habitId, req.params.userId);
    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }
    res.json(habit);
  });

  app.post("/api/users/:userId/habits", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertHabitSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const habit = await storage.createHabit(data);
      res.json(habit);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/habits/:habitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        color: z.string().optional(),
        frequency: z.string().optional(),
        active: z.boolean().optional()
      }).parse(req.body);
      
      const habit = await storage.updateHabit(req.params.habitId, req.params.userId, data);
      res.json(habit);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/habits/:habitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteHabit(req.params.habitId, req.params.userId);
    res.json({ success: true });
  });

  app.get("/api/users/:userId/habits/:habitId/logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const startDate = req.query.startDate as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = req.query.endDate as string || new Date().toISOString().split('T')[0];
    
    const logs = await storage.getHabitLogs(req.params.habitId, req.params.userId, startDate, endDate);
    res.json(logs);
  });

  app.post("/api/users/:userId/habits/:habitId/log", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertHabitLogSchema.parse({
        habitId: req.params.habitId,
        userId: req.params.userId,
        date: req.body.date || new Date().toISOString().split('T')[0],
        completed: req.body.completed ?? true
      });
      
      const log = await storage.logHabit(data);
      
      if (data.completed) {
        await storage.updateHabitStreak(req.params.habitId, req.params.userId, data.date);
      }
      
      await checkAndUpdateChallenges(req.params.userId, data.date);
      
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  // Smart Reminders routes
  app.get("/api/users/:userId/reminders", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const reminders = await storage.getReminders(req.params.userId);
    res.json(reminders);
  });

  app.post("/api/users/:userId/reminders", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertReminderSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const reminder = await storage.createReminder(data);
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/reminders/:reminderId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = z.object({
        type: z.string().optional(),
        message: z.string().optional(),
        triggerTime: z.string().optional(),
        triggerContext: z.string().optional(),
        repeatInterval: z.number().optional(),
        enabled: z.boolean().optional()
      }).parse(req.body);
      
      const reminder = await storage.updateReminder(req.params.reminderId, req.params.userId, data);
      res.json(reminder);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/reminders/:reminderId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteReminder(req.params.reminderId, req.params.userId);
    res.json({ success: true });
  });

  app.post("/api/users/:userId/reminders/:reminderId/trigger", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const reminder = await storage.updateReminderLastTriggered(req.params.reminderId, req.params.userId);
    res.json(reminder);
  });

  // Streak Freeze Token routes
  app.post("/api/users/:userId/streak-freeze/use", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const stats = await storage.useStreakFreezeToken(req.params.userId);
      res.json(stats);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to use streak freeze token" });
    }
  });

  app.post("/api/users/:userId/streak-freeze/reset", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const stats = await storage.resetMonthlyTokens(req.params.userId);
    res.json(stats);
  });

  // Mood & Energy Log routes
  app.get("/api/users/:userId/mood-energy-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const startDate = req.query.startDate as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = req.query.endDate as string || new Date().toISOString().split('T')[0];
    
    const logs = await storage.getMoodEnergyLogs(req.params.userId, startDate, endDate);
    res.json(logs);
  });

  app.post("/api/users/:userId/mood-energy-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertMoodEnergyLogSchema.parse({
        ...req.body,
        userId: req.params.userId,
        date: req.body.date || new Date().toISOString().split('T')[0]
      });
      const log = await storage.createMoodEnergyLog(data);
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.get("/api/users/:userId/mood-energy-insights", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const days = parseInt(req.query.days as string) || 30;
    const insights = await storage.getMoodEnergyInsights(req.params.userId, days);
    res.json(insights);
  });

  // Menstrual Cycle routes
  app.get("/api/users/:userId/menstrual-cycles", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const limit = parseInt(req.query.limit as string) || 12;
    const cycles = await storage.getMenstrualCycles(req.params.userId, limit);
    res.json(cycles);
  });

  app.get("/api/users/:userId/menstrual-cycles/:cycleId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const cycle = await storage.getMenstrualCycle(req.params.cycleId, req.params.userId);
    if (!cycle) {
      return res.status(404).json({ error: "Cycle not found" });
    }
    res.json(cycle);
  });

  app.post("/api/users/:userId/menstrual-cycles", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertMenstrualCycleSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const cycle = await storage.createMenstrualCycle(data);
      res.json(cycle);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.patch("/api/users/:userId/menstrual-cycles/:cycleId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = z.object({
        endDate: z.string().optional(),
        cycleLength: z.number().optional(),
        periodLength: z.number().optional(),
        symptoms: z.array(z.string()).optional(),
        mood: z.string().optional(),
        notes: z.string().optional()
      }).parse(req.body);
      
      const cycle = await storage.updateMenstrualCycle(req.params.cycleId, req.params.userId, data);
      res.json(cycle);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.delete("/api/users/:userId/menstrual-cycles/:cycleId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    await storage.deleteMenstrualCycle(req.params.cycleId, req.params.userId);
    res.json({ success: true });
  });

  app.get("/api/users/:userId/cycle-phase", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const phase = await storage.getCurrentCyclePhase(req.params.userId);
    res.json(phase);
  });

  // Mood Logs routes
  app.get("/api/users/:userId/mood-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    
    const logs = await storage.getMoodLogs(req.params.userId, startDate, endDate);
    res.json(logs);
  });

  app.post("/api/users/:userId/mood-logs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertMoodLogSchema.parse({
        ...req.body,
        userId: req.params.userId,
        date: req.body.date || new Date().toISOString().split('T')[0]
      });
      const log = await storage.createMoodLog(data);
      res.json(log);
    } catch (error) {
      res.status(400).json({ error: "Invalid input" });
    }
  });

  app.get("/api/users/:userId/mood-logs/trends", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const startDate = thirtyDaysAgo.toISOString().split('T')[0];
      const endDate = new Date().toISOString().split('T')[0];
      
      const logs = await storage.getMoodLogs(req.params.userId, startDate, endDate);
      
      if (logs.length === 0) {
        return res.json({
          averageMood: null,
          averageEnergy: null,
          averageStress: null,
          totalLogs: 0
        });
      }

      const moodValues: { [key: string]: number } = {
        'Happy': 5,
        'Content': 4,
        'Neutral': 3,
        'Stressed': 2,
        'Sad': 2,
        'Anxious': 1
      };

      const totalEnergy = logs.reduce((sum: number, log: any) => sum + log.energy, 0);
      const totalStress = logs.reduce((sum: number, log: any) => sum + log.stress, 0);
      const totalMood = logs.reduce((sum: number, log: any) => sum + (moodValues[log.mood] || 3), 0);
      
      const trends = {
        averageMood: parseFloat((totalMood / logs.length).toFixed(1)),
        averageEnergy: parseFloat((totalEnergy / logs.length).toFixed(1)),
        averageStress: parseFloat((totalStress / logs.length).toFixed(1)),
        totalLogs: logs.length
      };
      
      res.json(trends);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate trends" });
    }
  });

  // Data Export routes
  app.get("/api/users/:userId/export", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.params.userId;
      const format = req.query.format as string || 'json';

      const [
        user,
        healthMetrics,
        nutritionPlans,
        foodLogs,
        supplementLogs,
        workoutPlans,
        challenges,
        tasks,
        reflections,
        stats,
        achievements,
        waterLogs,
        stepsLogs,
        notes,
        habits,
        reminders,
        moodEnergyLogs
      ] = await Promise.all([
        storage.getUser(userId),
        storage.getHealthMetrics(userId),
        storage.getNutritionPlans(userId, 1000),
        storage.getFoodLogs(userId, '1900-01-01'),
        storage.getSupplementLogs(userId, '1900-01-01'),
        storage.getWorkoutPlans(userId, 1000),
        storage.getChallenges(userId, '1900-01-01'),
        storage.getTasks(userId, '1900-01-01'),
        storage.getReflections(userId),
        storage.getUserStats(userId),
        storage.getAchievements(userId),
        storage.getWaterLog(userId, new Date().toISOString().split('T')[0]),
        storage.getStepsLog(userId, new Date().toISOString().split('T')[0]),
        storage.getNotes(userId),
        storage.getHabits(userId),
        storage.getReminders(userId),
        storage.getMoodEnergyLogs(userId, '1900-01-01', new Date().toISOString().split('T')[0])
      ]);

      const exportData = {
        exportDate: new Date().toISOString(),
        user: { id: user?.id, username: user?.username },
        healthMetrics,
        nutritionPlans,
        foodLogs,
        supplementLogs,
        workoutPlans,
        challenges,
        tasks,
        reflections,
        stats,
        achievements,
        waterLogs,
        stepsLogs,
        notes,
        habits,
        reminders,
        moodEnergyLogs
      };

      if (format === 'json') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="mentorai-data-${userId}-${new Date().toISOString().split('T')[0]}.json"`);
        res.json(exportData);
      } else {
        res.status(400).json({ error: "Unsupported format. Use 'json'" });
      }
    } catch (error) {
      console.error("Export error:", error);
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  // Account Deletion route
  app.delete("/api/users/:userId/account", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.params.userId;
      const { confirmation } = z.object({ confirmation: z.literal('DELETE') }).parse(req.body);
      
      await storage.deleteUser(userId);
      
      res.clearCookie('userId', { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
      
      res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid confirmation. Type 'DELETE' to confirm." });
      }
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // Leaderboards routes
  app.get("/api/leaderboards/:category", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { category } = req.params;
      const { period = 'weekly' } = req.query;
      
      const validCategories = ['steps', 'workouts', 'habits', 'challenges'];
      const validPeriods = ['weekly', 'monthly', 'all-time'];
      
      if (!validCategories.includes(category)) {
        return res.status(400).json({ error: "Invalid category" });
      }
      
      if (!validPeriods.includes(period as string)) {
        return res.status(400).json({ error: "Invalid period" });
      }
      
      const leaderboard = await storage.getLeaderboard(category as any, period as any);
      res.json(leaderboard);
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Accountability Partners routes
  app.get("/api/users/:userId/accountability-pairs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const pairs = await storage.getAccountabilityPairs(userId);
      res.json(pairs);
    } catch (error) {
      console.error("Get accountability pairs error:", error);
      res.status(500).json({ error: "Failed to fetch accountability pairs" });
    }
  });

  app.post("/api/users/:userId/accountability-pairs", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const { partnerId } = req.body;
      const pair = await storage.createAccountabilityPairRequest(userId, partnerId);
      res.json(pair);
    } catch (error) {
      console.error("Create accountability pair error:", error);
      res.status(500).json({ error: "Failed to create accountability pair" });
    }
  });

  app.patch("/api/users/:userId/accountability-pairs/:pairId/accept", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const pair = await storage.acceptAccountabilityPair(req.params.pairId, userId);
      res.json(pair);
    } catch (error) {
      console.error("Accept accountability pair error:", error);
      res.status(500).json({ error: "Failed to accept accountability pair" });
    }
  });

  app.delete("/api/users/:userId/accountability-pairs/:pairId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.rejectAccountabilityPair(req.params.pairId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete accountability pair error:", error);
      res.status(500).json({ error: "Failed to delete accountability pair" });
    }
  });

  app.get("/api/users/:userId/accountability-pairs/:partnerId/progress", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const progress = await storage.getPartnerProgress(req.params.partnerId, userId);
      res.json(progress);
    } catch (error) {
      console.error("Get partner progress error:", error);
      res.status(500).json({ error: "Failed to fetch partner progress" });
    }
  });

  app.get("/api/browse-users", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const users = await storage.getAllUsers(userId);
      res.json(users.map(u => ({ id: u.id, username: u.username })));
    } catch (error) {
      console.error("Browse users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Crews routes
  app.get("/api/crews", requireAuth, async (req: AuthRequest, res) => {
    try {
      const crews = await storage.getAllCrews();
      res.json(crews);
    } catch (error) {
      console.error("Get crews error:", error);
      res.status(500).json({ error: "Failed to fetch crews" });
    }
  });

  app.post("/api/crews", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const { name, description, isPrivate } = req.body;
      const crew = await storage.createCrew({ name, description, isPrivate: isPrivate || false, createdBy: userId });
      res.json(crew);
    } catch (error) {
      console.error("Create crew error:", error);
      res.status(500).json({ error: "Failed to create crew" });
    }
  });

  app.get("/api/crews/:crewId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const crew = await storage.getCrew(req.params.crewId);
      if (!crew) {
        return res.status(404).json({ error: "Crew not found" });
      }
      res.json(crew);
    } catch (error) {
      console.error("Get crew error:", error);
      res.status(500).json({ error: "Failed to fetch crew" });
    }
  });

  app.post("/api/crews/:crewId/join", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const member = await storage.joinCrew(req.params.crewId, userId);
      
      await storage.createCrewActivity({
        crewId: req.params.crewId,
        userId,
        activityType: 'member_joined',
        activityData: {}
      });
      
      res.json(member);
    } catch (error) {
      console.error("Join crew error:", error);
      res.status(500).json({ error: "Failed to join crew" });
    }
  });

  app.delete("/api/crews/:crewId/leave", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      
      await storage.createCrewActivity({
        crewId: req.params.crewId,
        userId,
        activityType: 'member_left',
        activityData: {}
      });
      
      await storage.leaveCrew(req.params.crewId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Leave crew error:", error);
      res.status(500).json({ error: "Failed to leave crew" });
    }
  });

  app.get("/api/crews/:crewId/members", requireAuth, async (req: AuthRequest, res) => {
    try {
      const members = await storage.getCrewMembers(req.params.crewId, req.userId);
      res.json(members);
    } catch (error) {
      console.error("Get crew members error:", error);
      res.status(500).json({ error: "Failed to fetch crew members" });
    }
  });

  app.get("/api/crews/:crewId/challenges", requireAuth, async (req: AuthRequest, res) => {
    try {
      const challenges = await storage.getCrewChallenges(req.params.crewId);
      res.json(challenges);
    } catch (error) {
      console.error("Get crew challenges error:", error);
      res.status(500).json({ error: "Failed to fetch crew challenges" });
    }
  });

  app.post("/api/crews/:crewId/challenges", requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const { title, description, goal, startDate, endDate } = req.body;
      const challenge = await storage.createCrewChallenge({
        crewId: req.params.crewId,
        title,
        description,
        goal,
        startDate,
        endDate
      });
      
      await storage.createCrewActivity({
        crewId: req.params.crewId,
        userId,
        activityType: 'challenge_created',
        activityData: { challengeTitle: title, challengeId: challenge.id }
      });
      
      res.json(challenge);
    } catch (error) {
      console.error("Create crew challenge error:", error);
      res.status(500).json({ error: "Failed to create crew challenge" });
    }
  });
  
  app.get("/api/crews/:crewId/activities", requireAuth, async (req: AuthRequest, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const activities = await storage.getCrewActivities(req.params.crewId, limit);
      res.json(activities);
    } catch (error) {
      console.error("Get crew activities error:", error);
      res.status(500).json({ error: "Failed to fetch crew activities" });
    }
  });

  // Personal Experiments (N-of-1)
  app.get("/api/users/:userId/experiments", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const experiments = await storage.getExperiments(req.params.userId);
      res.json(experiments);
    } catch (error) {
      console.error("Get experiments error:", error);
      res.status(500).json({ error: "Failed to fetch experiments" });
    }
  });

  app.get("/api/users/:userId/experiments/:experimentId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const experiment = await storage.getExperiment(req.params.experimentId, req.params.userId);
      if (!experiment) {
        return res.status(404).json({ error: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Get experiment error:", error);
      res.status(500).json({ error: "Failed to fetch experiment" });
    }
  });

  app.post("/api/users/:userId/experiments", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertPersonalExperimentSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const experiment = await storage.createExperiment(validatedData);
      res.json(experiment);
    } catch (error) {
      console.error("Create experiment error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create experiment" });
    }
  });

  app.patch("/api/users/:userId/experiments/:experimentId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const experiment = await storage.updateExperiment(req.params.experimentId, req.params.userId, req.body);
      res.json(experiment);
    } catch (error) {
      console.error("Update experiment error:", error);
      res.status(500).json({ error: "Failed to update experiment" });
    }
  });

  app.delete("/api/users/:userId/experiments/:experimentId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteExperiment(req.params.experimentId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete experiment error:", error);
      res.status(500).json({ error: "Failed to delete experiment" });
    }
  });

  // Experiment Logs
  app.get("/api/experiments/:experimentId/logs", requireAuth, async (req: AuthRequest, res) => {
    try {
      const logs = await storage.getExperimentLogs(req.params.experimentId);
      res.json(logs);
    } catch (error) {
      console.error("Get experiment logs error:", error);
      res.status(500).json({ error: "Failed to fetch experiment logs" });
    }
  });

  app.post("/api/experiments/:experimentId/logs", requireAuth, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertExperimentLogSchema.parse({
        ...req.body,
        experimentId: req.params.experimentId
      });
      const log = await storage.createExperimentLog(validatedData);
      res.json(log);
    } catch (error) {
      console.error("Create experiment log error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create experiment log" });
    }
  });

  app.delete("/api/experiments/:experimentId/logs/:logId", requireAuth, async (req: AuthRequest, res) => {
    try {
      await storage.deleteExperimentLog(req.params.logId, req.params.experimentId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete experiment log error:", error);
      res.status(500).json({ error: "Failed to delete experiment log" });
    }
  });

  // Recipe Builder Routes
  app.get("/api/users/:userId/recipes", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const recipes = await storage.getRecipes(req.params.userId);
      res.json(recipes);
    } catch (error) {
      console.error("Get recipes error:", error);
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  app.get("/api/recipes/community", requireAuth, async (req: AuthRequest, res) => {
    try {
      const recipes = await storage.getCommunityRecipes();
      res.json(recipes);
    } catch (error) {
      console.error("Get community recipes error:", error);
      res.status(500).json({ error: "Failed to fetch community recipes" });
    }
  });

  app.get("/api/users/:userId/recipes/:recipeId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const recipe = await storage.getRecipe(req.params.recipeId, req.params.userId);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      const [ingredients, instructions] = await Promise.all([
        storage.getRecipeIngredients(req.params.recipeId),
        storage.getRecipeInstructions(req.params.recipeId)
      ]);
      res.json({ ...recipe, ingredients, instructions });
    } catch (error) {
      console.error("Get recipe error:", error);
      res.status(500).json({ error: "Failed to fetch recipe" });
    }
  });

  app.post("/api/users/:userId/recipes", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { ingredients, instructions, ...recipeData } = req.body;
      
      const validatedRecipe = insertRecipeSchema.parse({
        ...recipeData,
        userId: req.params.userId
      });
      
      const recipe = await storage.createRecipe(validatedRecipe);
      
      if (ingredients && Array.isArray(ingredients)) {
        const validatedIngredients = ingredients.map((ing: any, index: number) => 
          insertRecipeIngredientSchema.parse({
            ...ing,
            recipeId: recipe.id,
            orderIndex: index
          })
        );
        
        await Promise.all(
          validatedIngredients.map(ing => storage.createRecipeIngredient(ing))
        );
      }
      
      if (instructions && Array.isArray(instructions)) {
        const validatedInstructions = instructions.map((inst: any) =>
          insertRecipeInstructionSchema.parse({
            recipeId: recipe.id,
            stepNumber: inst.stepNumber,
            instruction: inst.instruction
          })
        );
        
        await Promise.all(
          validatedInstructions.map(inst => storage.createRecipeInstruction(inst))
        );
      }
      
      res.json(recipe);
    } catch (error) {
      console.error("Create recipe error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create recipe" });
    }
  });

  app.put("/api/users/:userId/recipes/:recipeId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const recipe = await storage.updateRecipe(req.params.recipeId, req.params.userId, req.body);
      res.json(recipe);
    } catch (error) {
      console.error("Update recipe error:", error);
      res.status(500).json({ error: "Failed to update recipe" });
    }
  });

  app.delete("/api/users/:userId/recipes/:recipeId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteRecipe(req.params.recipeId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete recipe error:", error);
      res.status(500).json({ error: "Failed to delete recipe" });
    }
  });

  app.post("/api/recipes/:recipeId/verify", requireAuth, async (req: AuthRequest, res) => {
    try {
      const verificationSchema = z.object({
        status: z.enum(['pending', 'verified', 'rejected']),
        notes: z.string().optional(),
        totalCalories: z.number().optional(),
        totalProtein: z.number().optional(),
        totalCarbs: z.number().optional(),
        totalFat: z.number().optional()
      });

      const { status, notes, totalCalories, totalProtein, totalCarbs, totalFat } = verificationSchema.parse(req.body);
      
      // AI Verification with OpenAI
      if (status === 'verified') {
        const apiKey = process.env.OPENAI_API_KEY;
        if (apiKey) {
          const openai = new OpenAI({ apiKey });
          
          const recipe = await storage.getRecipe(req.params.recipeId, req.userId!);
          if (recipe) {
            const ingredients = await storage.getRecipeIngredients(req.params.recipeId);
            
            const ingredientsList = ingredients.map(ing => 
              `${ing.amount} ${ing.unit} ${ing.name} (${ing.calories || 0}cal, ${ing.protein || 0}g protein, ${ing.carbs || 0}g carbs, ${ing.fat || 0}g fat)`
            ).join('\n');
            
            const expectedCalories = (totalProtein || 0) * 4 + (totalCarbs || 0) * 4 + (totalFat || 0) * 9;
            
            const prompt = `Verify the macro calculations for this recipe:

Recipe: ${recipe.title}
Servings: ${recipe.servings}

Ingredients:
${ingredientsList}

Provided Total Macros:
- Calories: ${totalCalories || 0}
- Protein: ${totalProtein || 0}g
- Carbs: ${totalCarbs || 0}g
- Fat: ${totalFat || 0}g

Expected Calories from Macros: ${Math.round(expectedCalories)}

Instructions:
1. Check if the provided ingredient macros are realistic for each ingredient
2. Verify if the total macros add up correctly from individual ingredients
3. Validate that Total Calories ≈ (Protein × 4) + (Carbs × 4) + (Fat × 9)

Respond in this format:
- If correct: "VERIFIED - All macro calculations are accurate."
- If incorrect: "REJECTED - [Specific reason why it's wrong, e.g., 'Calories don't match the formula', 'Chicken breast values seem unrealistic', etc.]"`;

            const completion = await openai.chat.completions.create({
              model: "gpt-4o-mini",
              messages: [
                { role: "system", content: "You are a nutrition expert that verifies recipe macro calculations. Be specific about errors and provide clear feedback." },
                { role: "user", content: prompt }
              ],
              max_tokens: 300
            });

            const aiResponse = completion.choices[0]?.message?.content || '';
            const aiVerified = aiResponse.toUpperCase().includes('VERIFIED');
            
            const finalStatus = aiVerified ? 'verified' : 'rejected';
            const finalNotes = aiVerified ? (notes || 'AI verified macro calculations') : aiResponse;
            
            console.log(`Recipe verification: ${recipe.title} - ${finalStatus}`);
            if (!aiVerified) {
              console.log(`Rejection reason: ${aiResponse}`);
            }
            
            const verifiedRecipe = await storage.verifyRecipe(req.params.recipeId, finalStatus, finalNotes);
            
            if (finalStatus === 'verified' && totalCalories) {
              await storage.updateRecipe(req.params.recipeId, verifiedRecipe.userId, {
                totalCalories,
                totalProtein,
                totalCarbs,
                totalFat
              });
            }
            
            return res.json({ 
              ...verifiedRecipe, 
              verificationNotes: finalNotes,
              aiVerified 
            });
          }
        }
      }
      
      const recipe = await storage.verifyRecipe(req.params.recipeId, status, notes);
      
      if (status === 'verified' && totalCalories) {
        await storage.updateRecipe(req.params.recipeId, recipe.userId, {
          totalCalories,
          totalProtein,
          totalCarbs,
          totalFat
        });
      }
      
      res.json(recipe);
    } catch (error) {
      console.error("Verify recipe error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to verify recipe" });
    }
  });

  // Nutrition Data API Routes (FatSecret)
  app.get("/api/nutrition/search", requireAuth, async (req: AuthRequest, res) => {
    try {
      const query = req.query.query as string;
      if (!query) {
        return res.status(400).json({ error: "Query parameter is required" });
      }

      const { fatSecretClient } = await import('./fatsecret');
      const foods = await fatSecretClient.searchFoods(query, 10);
      res.json(foods);
    } catch (error: any) {
      console.error("Nutrition search error:", error);
      
      // Check if this is an OAuth/credentials error
      if (error.message && (error.message.includes('OAuth') || error.message.includes('credentials'))) {
        return res.status(503).json({ 
          error: "nutrition_unavailable",
          message: "Nutrition database is temporarily unavailable. Please enter nutrition data manually." 
        });
      }
      
      res.status(500).json({ 
        error: "search_failed",
        message: "Failed to search nutrition data. Please try again or enter data manually." 
      });
    }
  });

  app.get("/api/nutrition/food/:foodId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { fatSecretClient } = await import('./fatsecret');
      const food = await fatSecretClient.getFoodById(req.params.foodId);
      if (!food) {
        return res.status(404).json({ error: "Food not found" });
      }
      res.json(food);
    } catch (error: any) {
      console.error("Get food detail error:", error);
      
      // Check if this is an OAuth/credentials error
      if (error.message && (error.message.includes('OAuth') || error.message.includes('credentials'))) {
        return res.status(503).json({ 
          error: "nutrition_unavailable",
          message: "Nutrition database is temporarily unavailable. Please enter nutrition data manually." 
        });
      }
      
      res.status(500).json({ 
        error: "fetch_failed",
        message: "Failed to fetch food details. Please try again or enter data manually." 
      });
    }
  });

  // Running Circuit Tracker Routes
  app.get("/api/users/:userId/running-circuits", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const circuits = await storage.getRunningCircuits(req.params.userId);
      res.json(circuits);
    } catch (error) {
      console.error("Get running circuits error:", error);
      res.status(500).json({ error: "Failed to fetch running circuits" });
    }
  });

  app.get("/api/users/:userId/running-circuits/:circuitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const circuit = await storage.getRunningCircuit(req.params.circuitId, req.params.userId);
      if (!circuit) {
        return res.status(404).json({ error: "Circuit not found" });
      }
      const logs = await storage.getRunningCircuitLogs(req.params.circuitId);
      res.json({ ...circuit, logs });
    } catch (error) {
      console.error("Get running circuit error:", error);
      res.status(500).json({ error: "Failed to fetch running circuit" });
    }
  });

  app.post("/api/users/:userId/running-circuits", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertRunningCircuitSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const circuit = await storage.createRunningCircuit(validatedData);
      res.json(circuit);
    } catch (error) {
      console.error("Create running circuit error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create running circuit" });
    }
  });

  app.put("/api/users/:userId/running-circuits/:circuitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const circuit = await storage.updateRunningCircuit(req.params.circuitId, req.params.userId, req.body);
      res.json(circuit);
    } catch (error) {
      console.error("Update running circuit error:", error);
      res.status(500).json({ error: "Failed to update running circuit" });
    }
  });

  app.patch("/api/users/:userId/running-circuits/:circuitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const circuit = await storage.updateRunningCircuit(req.params.circuitId, req.params.userId, req.body);
      res.json(circuit);
    } catch (error) {
      console.error("Update running circuit error:", error);
      res.status(500).json({ error: "Failed to update running circuit" });
    }
  });

  app.delete("/api/users/:userId/running-circuits/:circuitId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteRunningCircuit(req.params.circuitId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete running circuit error:", error);
      res.status(500).json({ error: "Failed to delete running circuit" });
    }
  });

  app.post("/api/running-circuits/:circuitId/logs", requireAuth, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertRunningCircuitLogSchema.parse({
        ...req.body,
        circuitId: req.params.circuitId,
        userId: req.userId!
      });
      const log = await storage.createRunningCircuitLog(validatedData);
      res.json(log);
    } catch (error) {
      console.error("Create running circuit log error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create running circuit log" });
    }
  });

  // Trail Discovery Routes
  app.get("/api/trails", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { search, difficulty } = req.query;
      const trails = await storage.getTrails(search as string, difficulty as string);
      res.json(trails);
    } catch (error) {
      console.error("Get trails error:", error);
      res.status(500).json({ error: "Failed to fetch trails" });
    }
  });

  app.get("/api/trails/:trailId", requireAuth, async (req: AuthRequest, res) => {
    try {
      const trail = await storage.getTrail(req.params.trailId);
      if (!trail) {
        return res.status(404).json({ error: "Trail not found" });
      }
      res.json(trail);
    } catch (error) {
      console.error("Get trail error:", error);
      res.status(500).json({ error: "Failed to fetch trail" });
    }
  });

  app.get("/api/trails/nps/search", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: "Search query required" });
      }

      const response = await fetch(
        `https://developer.nps.gov/api/v1/parks?q=${encodeURIComponent(q as string)}&limit=20&api_key=DEMO_KEY`
      );

      if (!response.ok) {
        throw new Error(`NPS API error: ${response.statusText}`);
      }

      const data = await response.json();
      res.json(data.data || []);
    } catch (error) {
      console.error("NPS search error:", error);
      res.status(500).json({ error: "Failed to search trails" });
    }
  });

  app.get("/api/users/:userId/saved-trails", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const savedTrails = await storage.getSavedTrails(req.params.userId);
      res.json(savedTrails);
    } catch (error) {
      console.error("Get saved trails error:", error);
      res.status(500).json({ error: "Failed to fetch saved trails" });
    }
  });

  app.post("/api/users/:userId/saved-trails", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertSavedTrailSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const savedTrail = await storage.saveTrail(validatedData);
      res.json(savedTrail);
    } catch (error) {
      console.error("Save trail error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to save trail" });
    }
  });

  app.put("/api/users/:userId/saved-trails/:savedTrailId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const savedTrail = await storage.updateSavedTrail(req.params.savedTrailId, req.params.userId, req.body);
      res.json(savedTrail);
    } catch (error) {
      console.error("Update saved trail error:", error);
      res.status(500).json({ error: "Failed to update saved trail" });
    }
  });

  app.delete("/api/users/:userId/saved-trails/:savedTrailId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.removeSavedTrail(req.params.savedTrailId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete saved trail error:", error);
      res.status(500).json({ error: "Failed to delete saved trail" });
    }
  });

  // Financial Tracking Routes
  app.get("/api/users/:userId/financial-transactions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { startDate, endDate } = req.query;
      const transactions = await storage.getFinancialTransactions(
        req.params.userId,
        startDate as string,
        endDate as string
      );
      res.json(transactions);
    } catch (error) {
      console.error("Get financial transactions error:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.get("/api/users/:userId/financial-transactions/:transactionId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const transaction = await storage.getFinancialTransaction(
        req.params.transactionId,
        req.params.userId
      );
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      console.error("Get financial transaction error:", error);
      res.status(500).json({ error: "Failed to fetch transaction" });
    }
  });

  app.post("/api/users/:userId/financial-transactions", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFinancialTransactionSchema.parse({
        ...req.body,
        userId: req.params.userId,
      });
      const transaction = await storage.createFinancialTransaction(data);
      res.json(transaction);
    } catch (error: any) {
      console.error("Create financial transaction error:", error);
      res.status(400).json({ error: error.message || "Failed to create transaction" });
    }
  });

  app.put("/api/users/:userId/financial-transactions/:transactionId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const data = insertFinancialTransactionSchema.partial().parse(req.body);
      const transaction = await storage.updateFinancialTransaction(
        req.params.transactionId,
        req.params.userId,
        data
      );
      res.json(transaction);
    } catch (error: any) {
      console.error("Update financial transaction error:", error);
      res.status(400).json({ error: error.message || "Failed to update transaction" });
    }
  });

  app.delete("/api/users/:userId/financial-transactions/:transactionId", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      await storage.deleteFinancialTransaction(req.params.transactionId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete financial transaction error:", error);
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  app.get("/api/users/:userId/financial-summary/:month", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const summary = await storage.getMonthlyFinancialSummary(
        req.params.userId,
        req.params.month
      );
      res.json(summary);
    } catch (error) {
      console.error("Get financial summary error:", error);
      res.status(500).json({ error: "Failed to fetch financial summary" });
    }
  });


  // WHOOP Integration Routes
  
  // Helper to get the correct redirect URI based on environment
  const getWhoopRedirectUri = (req: AuthRequest): string => {
    const host = req.get('host') || '';
    
    // Support both custom domain and Replit domain
    if (host.includes('mentor-a-i.pro')) {
      return 'https://mentor-a-i.pro/api/whoop/callback';
    } else if (host.includes('nutritionmentor.replit.app')) {
      return 'https://nutritionmentor.replit.app/api/whoop/callback';
    } else {
      // Fallback for development or other domains
      return `https://${host}/api/whoop/callback`;
    }
  };

  // OAuth authorization URL
  app.get("/api/whoop/auth-url", requireAuth, async (req: AuthRequest, res) => {
    try {
      const clientId = process.env.WHOOP_CLIENT_ID;
      if (!clientId) {
        return res.status(500).json({ error: "WHOOP integration not configured" });
      }

      const scopes = [
        'offline',
        'read:profile',
        'read:recovery',
        'read:cycles',
        'read:workout',
        'read:sleep',
        'read:body_measurement'
      ].join(' ');

      // Include userId in state to maintain session across OAuth redirect
      const state = JSON.stringify({ userId: req.userId, rand: Math.random().toString(36).substring(2, 15) });
      const encodedState = Buffer.from(state).toString('base64');
      const redirectUri = getWhoopRedirectUri(req);
      console.log("WHOOP auth-url: host =", req.get('host'), "redirectUri =", redirectUri);
      
      const authUrl = `https://api.prod.whoop.com/oauth/oauth2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scopes)}&state=${encodedState}`;
      
      res.json({ authUrl, state: encodedState });
    } catch (error) {
      console.error("WHOOP auth URL error:", error);
      res.status(500).json({ error: "Failed to generate authorization URL" });
    }
  });

  // OAuth callback
  app.get("/api/whoop/callback", async (req: AuthRequest, res) => {
    try {
      const { code, state, error, error_description } = req.query;
      console.log("WHOOP callback received, code:", code ? "present" : "missing", "state:", state ? "present" : "missing", "error:", error ? error : "none");
      
      // Check if WHOOP returned an OAuth error
      if (error) {
        const errorMsg = typeof error === 'string' ? error : 'unknown';
        const errorDesc = typeof error_description === 'string' ? error_description : '';
        console.error(`WHOOP OAuth error: ${errorMsg} - ${errorDesc}`);
        return res.redirect(`/?whoop_error=${encodeURIComponent(errorMsg)}&whoop_error_description=${encodeURIComponent(errorDesc)}`);
      }
      
      if (!code || typeof code !== 'string') {
        console.log("WHOOP callback: no code, redirecting with error");
        return res.redirect('/?whoop_error=no_code');
      }

      if (!state || typeof state !== 'string') {
        console.log("WHOOP callback: no state, redirecting with error");
        return res.redirect('/?whoop_error=no_state');
      }

      // Decode state to get userId
      let userId: string;
      try {
        const decodedState = JSON.parse(Buffer.from(state, 'base64').toString());
        userId = decodedState.userId;
        console.log("WHOOP callback: extracted userId from state:", userId);
      } catch (e) {
        console.error("WHOOP callback: failed to decode state:", e);
        return res.redirect('/?whoop_error=invalid_state');
      }

      const clientId = process.env.WHOOP_CLIENT_ID;
      const clientSecret = process.env.WHOOP_CLIENT_SECRET;
      
      if (!clientId || !clientSecret) {
        console.log("WHOOP callback: missing config");
        return res.redirect('/?whoop_error=config');
      }

      const redirectUri = getWhoopRedirectUri(req);
      console.log("WHOOP callback: exchanging code for token, redirectUri:", redirectUri);
      
      const tokenResponse = await fetch('https://api.prod.whoop.com/oauth/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
        }),
      });

      if (!tokenResponse.ok) {
        const error = await tokenResponse.text();
        console.error("Token exchange failed:", error);
        return res.redirect('/?whoop_error=token_exchange');
      }

      const tokenData = await tokenResponse.json();
      const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000));

      // Fetch WHOOP user profile to get whoopUserId
      console.log("WHOOP callback: fetching user profile to get whoopUserId");
      const profileResponse = await fetch('https://api.prod.whoop.com/developer/v2/user/profile', {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`
        }
      });

      if (!profileResponse.ok) {
        console.error("Failed to fetch WHOOP user profile");
        return res.redirect('/?whoop_error=profile_fetch');
      }

      const profileData = await profileResponse.json();
      const whoopUserId = profileData.user_id?.toString();

      if (!whoopUserId) {
        console.error("WHOOP callback: No user_id in profile response");
        return res.redirect('/?whoop_error=no_user_id');
      }

      console.log("WHOOP callback: saving token for user", userId, "whoopUserId:", whoopUserId);
      await storage.upsertWhoopToken({
        userId,
        whoopUserId,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt,
        scope: tokenData.scope,
      });

      console.log("WHOOP callback: token saved successfully with whoopUserId");
      res.redirect('/whoop?connected=true');
    } catch (error) {
      console.error("WHOOP callback error:", error);
      res.redirect('/?whoop_error=callback');
    }
  });

  // Check connection status
  app.get("/api/whoop/status", requireAuth, async (req: AuthRequest, res) => {
    try {
      const token = await storage.getWhoopToken(req.userId!);
      res.json({ connected: !!token });
    } catch (error) {
      res.status(500).json({ error: "Failed to check WHOOP status" });
    }
  });

  // Disconnect WHOOP
  app.delete("/api/whoop/disconnect", requireAuth, async (req: AuthRequest, res) => {
    try {
      await storage.deleteWhoopToken(req.userId!);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to disconnect WHOOP" });
    }
  });

  // Refresh token helper function
  async function refreshWhoopToken(userId: string): Promise<string> {
    const token = await storage.getWhoopToken(userId);
    if (!token) {
      console.error("refreshWhoopToken: No token found for user", userId);
      throw new Error("No WHOOP token found");
    }

    const now = new Date();
    if (token.expiresAt > now) {
      console.log("refreshWhoopToken: Using existing valid token");
      return token.accessToken;
    }

    console.log("refreshWhoopToken: Token expired, refreshing...");
    const clientId = process.env.WHOOP_CLIENT_ID;
    const clientSecret = process.env.WHOOP_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      console.error("refreshWhoopToken: Missing WHOOP credentials");
      throw new Error("WHOOP credentials not configured");
    }
    
    const response = await fetch('https://api.prod.whoop.com/oauth/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: token.refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'offline',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("refreshWhoopToken: Token refresh failed", response.status, errorText);
      throw new Error("WHOOP token refresh failed - please reconnect your account");
    }

    const data = await response.json();
    
    if (!data.access_token) {
      console.error("refreshWhoopToken: No access token in response", data);
      throw new Error("WHOOP token refresh returned invalid data");
    }
    
    const expiresAt = new Date(Date.now() + (data.expires_in * 1000));

    await storage.upsertWhoopToken({
      userId,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt,
      scope: data.scope,
    });

    console.log("refreshWhoopToken: Token refreshed successfully");
    return data.access_token;
  }

  // Sync all WHOOP data
  app.post("/api/whoop/sync", requireAuth, async (req: AuthRequest, res) => {
    try {
      console.log("WHOOP sync started for user:", req.userId);
      
      // Check if user has WHOOP token
      const existingToken = await storage.getWhoopToken(req.userId!);
      if (!existingToken) {
        console.error("WHOOP sync failed: No token found for user", req.userId);
        return res.status(400).json({ error: "WHOOP not connected. Please connect your WHOOP account first." });
      }
      
      console.log("WHOOP sync: Token found, refreshing if needed...");
      const accessToken = await refreshWhoopToken(req.userId!);
      console.log("WHOOP access token obtained");
      const baseUrl = 'https://api.prod.whoop.com/developer';
      
      const headers = { 'Authorization': `Bearer ${accessToken}` };
      
      console.log("Fetching WHOOP data from API...");
      
      // Calculate date range (last 7 days to today)
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 7);
      
      const startStr = start.toISOString();
      const endStr = end.toISOString();
      
      console.log("Query date range:", { start: startStr, end: endStr });
      
      const [profileRes, bodyRes, recoveryRes, sleepRes, workoutRes, cycleRes] = await Promise.all([
        fetch(`${baseUrl}/v2/user/profile`, { headers }),
        fetch(`${baseUrl}/v2/user/body_measurement`, { headers }),
        fetch(`${baseUrl}/v2/recovery?start=${startStr}&end=${endStr}`, { headers }),
        fetch(`${baseUrl}/v2/activity/sleep?start=${startStr}&end=${endStr}`, { headers }),
        fetch(`${baseUrl}/v2/activity/workout?start=${startStr}&end=${endStr}`, { headers }),
        fetch(`${baseUrl}/v2/cycle?start=${startStr}&end=${endStr}`, { headers }),
      ]);
      
      const responseStatuses = {
        profile: profileRes.status,
        body: bodyRes.status,
        recovery: recoveryRes.status,
        sleep: sleepRes.status,
        workout: workoutRes.status,
        cycle: cycleRes.status,
      };
      
      console.log("WHOOP API responses:", responseStatuses);
      
      // Check for authentication errors
      const authError = Object.entries(responseStatuses).find(([_, status]) => status === 401);
      if (authError) {
        console.error("WHOOP API authentication error - token may be invalid");
        throw new Error("WHOOP authentication expired. Please reconnect your account.");
      }
      
      // Check for rate limiting
      const rateLimitError = Object.entries(responseStatuses).find(([_, status]) => status === 429);
      if (rateLimitError) {
        console.error("WHOOP API rate limit exceeded");
        throw new Error("WHOOP API rate limit exceeded. Please wait a few minutes and try again.");
      }

      const results = {
        profile: profileRes.ok ? await profileRes.json() : null,
        body: bodyRes.ok ? await bodyRes.json() : null,
        recovery: recoveryRes.ok ? await recoveryRes.json() : null,
        sleep: sleepRes.ok ? await sleepRes.json() : null,
        workout: workoutRes.ok ? await workoutRes.json() : null,
        cycle: cycleRes.ok ? await cycleRes.json() : null,
      };
      
      console.log("WHOOP data counts:", {
        recovery: results.recovery?.records?.length || 0,
        sleep: results.sleep?.records?.length || 0,
        workout: results.workout?.records?.length || 0,
        cycle: results.cycle?.records?.length || 0,
      });
      
      if (results.workout?.records?.length > 0) {
        console.log("Latest workout:", results.workout.records[0]);
      }

      if (results.body) {
        await storage.upsertWhoopBodyMeasurement({
          userId: req.userId!,
          heightMeters: results.body.height_meter,
          weightKilograms: results.body.weight_kilogram,
          maxHeartRate: results.body.max_heart_rate,
          rawData: results.body,
        });
      }

      if (results.recovery?.records) {
        for (const record of results.recovery.records) {
          await storage.upsertWhoopRecovery({
            userId: req.userId!,
            cycleId: record.cycle_id.toString(),
            sleepId: record.sleep_id,
            score: record.score?.recovery_score,
            hrv: record.score?.hrv_rmssd_milli,
            restingHeartRate: record.score?.resting_heart_rate,
            createdAt: new Date(record.created_at),
            rawData: record,
          });
        }
      }

      if (results.sleep?.records) {
        for (const record of results.sleep.records) {
          await storage.upsertWhoopSleep({
            id: record.id,
            userId: req.userId!,
            start: new Date(record.start),
            end: new Date(record.end),
            duration: record.score?.stage_summary?.total_in_bed_time_milli,
            sleepPerformance: record.score?.sleep_performance_percentage,
            sleepConsistency: record.score?.sleep_consistency_percentage,
            sleepEfficiency: record.score?.sleep_efficiency_percentage,
            timeLightSleep: record.score?.stage_summary?.total_light_sleep_time_milli,
            timeSlowWaveSleep: record.score?.stage_summary?.total_slow_wave_sleep_time_milli,
            timeRemSleep: record.score?.stage_summary?.total_rem_sleep_time_milli,
            timeAwake: record.score?.stage_summary?.total_awake_time_milli,
            respiratoryRate: record.score?.respiratory_rate,
            spo2Percentage: record.score?.spo2_percentage,
            rawData: record,
          });
        }
      }

      if (results.workout?.records) {
        for (const record of results.workout.records) {
          await storage.upsertWhoopWorkout({
            id: record.id,
            userId: req.userId!,
            start: new Date(record.start),
            end: new Date(record.end),
            sportId: record.sport_id,
            sportName: record.score?.sport_name,
            strain: record.score?.strain,
            averageHeartRate: record.score?.average_heart_rate,
            maxHeartRate: record.score?.max_heart_rate,
            kilojoules: record.score?.kilojoule,
            distance: record.score?.distance_meter,
            rawData: record,
          });
        }

        // Update user stats with all WHOOP workouts
        const allWhoopWorkouts = await storage.getWhoopWorkouts(req.userId!, 999);
        const totalWorkouts = allWhoopWorkouts.length;
        const totalMinutes = Math.round(
          allWhoopWorkouts.reduce((sum, w) => {
            const durationMs = new Date(w.end).getTime() - new Date(w.start).getTime();
            return sum + (durationMs / 60000);
          }, 0)
        );
        const totalCalories = Math.round(
          allWhoopWorkouts.reduce((sum, w) => sum + ((w.kilojoules || 0) / 4.184), 0)
        );

        await storage.updateUserStats(req.userId!, {
          totalWhoopWorkouts: totalWorkouts,
          totalWhoopWorkoutMinutes: totalMinutes,
          totalWhoopCalories: totalCalories
        });

        // Auto-log habits based on WHOOP workouts
        const userHabits = await storage.getHabits(req.userId!);
        let habitsLogged = 0;
        let habitsFailed = 0;
        
        // Cache sport variations outside loop for performance
        const sportVariations: Record<string, string[]> = {
          'running': ['run', 'running', 'jog', 'jogging'],
          'swimming': ['swim', 'swimming'],
          'cycling': ['cycling', 'bike', 'biking', 'bicycle'],
          'weightlifting': ['weightlifting', 'weight lifting', 'lifting', 'weights', 'strength training'],
          'walking': ['walk', 'walking'],
          'yoga': ['yoga'],
          'pilates': ['pilates'],
          'hiit': ['hiit', 'high intensity'],
          'boxing': ['boxing', 'box'],
          'rowing': ['rowing', 'row'],
          'climbing': ['climbing', 'climb'],
          'tennis': ['tennis'],
          'basketball': ['basketball'],
          'soccer': ['soccer', 'football'],
          'golf': ['golf'],
          'crossfit': ['crossfit', 'cross fit'],
        };
        
        for (const record of results.workout.records) {
          // Skip workouts without valid timestamps
          if (!record.start) {
            console.warn('WHOOP workout missing start timestamp, skipping habit auto-log');
            continue;
          }
          
          const workoutDate = format(new Date(record.start), "yyyy-MM-dd");
          const sportName = record.score?.sport_name?.toLowerCase() || '';
          
          // Short-circuit if no sport name
          if (!sportName) continue;
          
          // Find matching habits using fuzzy matching
          const matchingHabits = userHabits.filter(habit => {
            const habitName = habit.name.toLowerCase();
            
            // Direct match
            if (habitName === sportName) return true;
            
            // Check if sport or habit matches any variation
            for (const [key, variations] of Object.entries(sportVariations)) {
              if (variations.some(v => sportName.includes(v)) && 
                  variations.some(v => habitName.includes(v))) {
                return true;
              }
            }
            
            // Partial match (sport name contains habit or vice versa)
            return sportName.includes(habitName) || habitName.includes(sportName);
          });
          
          // Log habits for this workout
          for (const habit of matchingHabits) {
            try {
              const logged = await storage.logHabit({
                habitId: habit.id,
                userId: req.userId!,
                date: workoutDate,
                completed: true,
              });
              
              // Only update streak once per habit per workout
              if (logged) {
                await storage.updateHabitStreak(habit.id, req.userId!, workoutDate);
                habitsLogged++;
              }
            } catch (error) {
              habitsFailed++;
              console.error(`Failed to auto-log habit "${habit.name}" for workout "${sportName}":`, error);
            }
          }
        }
        
        if (habitsLogged > 0 || habitsFailed > 0) {
          console.log(`Auto-logged ${habitsLogged} habits from ${results.workout.records.length} WHOOP workouts (${habitsFailed} failed)`);
        }
      }

      if (results.cycle?.records) {
        for (const record of results.cycle.records) {
          await storage.upsertWhoopCycle({
            id: record.id.toString(),
            userId: req.userId!,
            start: new Date(record.start),
            end: record.end ? new Date(record.end) : null,
            strain: record.score?.strain,
            kilojoules: record.score?.kilojoule,
            averageHeartRate: record.score?.average_heart_rate,
            maxHeartRate: record.score?.max_heart_rate,
            rawData: record,
          });
        }
      }

      // Auto-sync biomarkers from WHOOP data
      const { insertBiomarkerSchema } = await import('@shared/schema');
      let biomarkersCreated = 0;
      let biomarkersUpdated = 0;

      // Sync Recovery data to biomarkers
      if (results.recovery?.records) {
        for (const record of results.recovery.records) {
          const date = record.created_at ? format(new Date(record.created_at), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
          const measurementTime = record.created_at ? format(new Date(record.created_at), "HH:mm") : "08:00";

          // Sync HRV
          if (record.score?.hrv_rmssd_milli !== null && record.score?.hrv_rmssd_milli !== undefined) {
            const hrvData = insertBiomarkerSchema.parse({
              userId: req.userId!,
              type: "hrv",
              value: record.score.hrv_rmssd_milli,
              unit: "ms",
              date,
              measurementTime,
              context: "morning",
              notes: "Auto-synced from WHOOP",
            });
            const result = await storage.upsertBiomarker(hrvData);
            if (result.wasCreated) biomarkersCreated++;
            else biomarkersUpdated++;
          }

          // Sync Resting Heart Rate
          if (record.score?.resting_heart_rate !== null && record.score?.resting_heart_rate !== undefined) {
            const rhrData = insertBiomarkerSchema.parse({
              userId: req.userId!,
              type: "rhr",
              value: record.score.resting_heart_rate,
              unit: "bpm",
              date,
              measurementTime,
              context: "morning",
              notes: "Auto-synced from WHOOP",
            });
            const result = await storage.upsertBiomarker(rhrData);
            if (result.wasCreated) biomarkersCreated++;
            else biomarkersUpdated++;
          }

          // Sync Recovery Score
          if (record.score?.recovery_score !== null && record.score?.recovery_score !== undefined) {
            const scoreData = insertBiomarkerSchema.parse({
              userId: req.userId!,
              type: "recovery_score",
              value: record.score.recovery_score,
              unit: "%",
              date,
              measurementTime,
              context: "morning",
              notes: "Auto-synced from WHOOP",
            });
            const result = await storage.upsertBiomarker(scoreData);
            if (result.wasCreated) biomarkersCreated++;
            else biomarkersUpdated++;
          }
        }
      }

      // Sync Sleep data to biomarkers (Respiratory Rate)
      if (results.sleep?.records) {
        for (const record of results.sleep.records) {
          const date = record.start ? format(new Date(record.start), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
          const measurementTime = record.start ? format(new Date(record.start), "HH:mm") : "08:00";

          if (record.score?.respiratory_rate !== null && record.score?.respiratory_rate !== undefined) {
            const respData = insertBiomarkerSchema.parse({
              userId: req.userId!,
              type: "respiratory_rate",
              value: record.score.respiratory_rate,
              unit: "bpm",
              date,
              measurementTime,
              context: "morning",
              notes: "Auto-synced from WHOOP",
            });
            const result = await storage.upsertBiomarker(respData);
            if (result.wasCreated) biomarkersCreated++;
            else biomarkersUpdated++;
          }
        }
      }

      res.json({ 
        success: true, 
        synced: {
          recovery: results.recovery?.records?.length || 0,
          sleep: results.sleep?.records?.length || 0,
          workouts: results.workout?.records?.length || 0,
          cycles: results.cycle?.records?.length || 0,
          biomarkersCreated,
          biomarkersUpdated,
          habitsLogged: results.workout?.records ? habitsLogged : 0,
          habitsFailed: results.workout?.records ? habitsFailed : 0,
        }
      });
    } catch (error) {
      console.error("WHOOP sync error:", error);
      
      // Provide more specific error messages
      let errorMessage = "Failed to sync WHOOP data";
      if (error instanceof Error) {
        if (error.message.includes("No WHOOP token found")) {
          errorMessage = "WHOOP not connected. Please reconnect your account.";
        } else if (error.message.includes("token refresh")) {
          errorMessage = "WHOOP authentication expired. Please reconnect your account.";
        } else if (error.message.includes("fetch")) {
          errorMessage = "Unable to reach WHOOP servers. Please try again later.";
        }
        console.error("Error details:", error.message);
      }
      
      res.status(500).json({ error: errorMessage });
    }
  });

  // WHOOP Webhook endpoint for real-time updates
  app.post("/api/whoop/webhook", async (req, res) => {
    try {
      const clientSecret = process.env.WHOOP_CLIENT_SECRET;
      if (!clientSecret) {
        console.error("WHOOP webhook: Client secret not configured");
        return res.status(500).json({ error: "Webhook not configured" });
      }

      // Validate webhook signature
      const signature = req.headers['x-whoop-signature'] as string;
      const timestamp = req.headers['x-whoop-signature-timestamp'] as string;
      
      if (!signature || !timestamp) {
        console.error("WHOOP webhook: Missing signature headers");
        return res.status(401).json({ error: "Invalid signature" });
      }

      // Calculate expected signature
      const rawBody = JSON.stringify(req.body);
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', clientSecret);
      hmac.update(timestamp + rawBody);
      const calculatedSignature = hmac.digest('base64');

      // Verify signature
      if (calculatedSignature !== signature) {
        console.error("WHOOP webhook: Signature mismatch");
        return res.status(401).json({ error: "Invalid signature" });
      }

      // Extract webhook data
      const { user_id, id, type, trace_id } = req.body;
      console.log(`WHOOP webhook received: ${type} for user ${user_id}, id: ${id}, trace: ${trace_id}`);

      // Find the user by WHOOP user_id
      const token = await storage.getWhoopTokenByUserId(user_id.toString());
      if (!token) {
        console.log(`No token found for WHOOP user ${user_id}`);
        return res.status(200).json({ received: true });
      }

      // Ensure token is still valid
      let accessToken = token.accessToken;
      if (new Date(token.expiresAt) <= new Date()) {
        const refreshResult = await refreshWhoopToken(token.refreshToken);
        if (!refreshResult) {
          console.error("Failed to refresh WHOOP token in webhook");
          return res.status(200).json({ received: true });
        }
        accessToken = refreshResult.access_token;
        await storage.updateWhoopToken({
          userId: token.userId,
          accessToken: refreshResult.access_token,
          refreshToken: refreshResult.refresh_token,
          expiresAt: new Date(Date.now() + refreshResult.expires_in * 1000),
        });
      }

      // Fetch and store updated data based on event type
      if (type === 'sleep.updated') {
        const response = await fetch(`https://api.prod.whoop.com/developer/v2/activity/sleep/${id}`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (response.ok) {
          const sleep = await response.json();
          await storage.upsertWhoopSleep({
            id: sleep.id,
            userId: token.userId,
            start: new Date(sleep.start),
            end: new Date(sleep.end),
            duration: sleep.score?.stage_summary?.total_in_bed_time_milli,
            sleepPerformance: sleep.score?.sleep_performance_percentage,
            sleepConsistency: sleep.score?.sleep_consistency_percentage,
            sleepEfficiency: sleep.score?.sleep_efficiency_percentage,
            timeLightSleep: sleep.score?.stage_summary?.total_light_sleep_time_milli,
            timeSlowWaveSleep: sleep.score?.stage_summary?.total_slow_wave_sleep_time_milli,
            timeRemSleep: sleep.score?.stage_summary?.total_rem_sleep_time_milli,
            timeAwake: sleep.score?.stage_summary?.total_awake_time_milli,
            respiratoryRate: sleep.score?.respiratory_rate,
            spo2Percentage: sleep.score?.spo2_percentage,
            rawData: sleep,
          });
          console.log(`Updated sleep ${id} for user ${token.userId}`);
        }
      } else if (type === 'workout.updated') {
        const response = await fetch(`https://api.prod.whoop.com/developer/v2/activity/workout/${id}`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (response.ok) {
          const workout = await response.json();
          await storage.upsertWhoopWorkout({
            id: workout.id,
            userId: token.userId,
            start: new Date(workout.start),
            end: new Date(workout.end),
            sportId: workout.sport_id,
            sportName: workout.score?.sport_name,
            strain: workout.score?.strain,
            averageHeartRate: workout.score?.average_heart_rate,
            maxHeartRate: workout.score?.max_heart_rate,
            kilojoules: workout.score?.kilojoule,
            distance: workout.score?.distance_meter,
            rawData: workout,
          });
          console.log(`Updated workout ${id} for user ${token.userId}`);

          // Auto-log matching habits (webhook)
          if (workout.start) {
            const userHabits = await storage.getHabits(token.userId);
            const workoutDate = format(new Date(workout.start), "yyyy-MM-dd");
            const sportName = workout.score?.sport_name?.toLowerCase() || '';
            
            if (sportName && userHabits.length > 0) {
              const sportVariations: Record<string, string[]> = {
                'running': ['run', 'running', 'jog', 'jogging'],
                'swimming': ['swim', 'swimming'],
                'cycling': ['cycling', 'bike', 'biking', 'bicycle'],
                'weightlifting': ['weightlifting', 'weight lifting', 'lifting', 'weights', 'strength training'],
                'walking': ['walk', 'walking'],
                'yoga': ['yoga'],
                'pilates': ['pilates'],
                'hiit': ['hiit', 'high intensity'],
                'boxing': ['boxing', 'box'],
                'rowing': ['rowing', 'row'],
                'climbing': ['climbing', 'climb'],
                'tennis': ['tennis'],
                'basketball': ['basketball'],
                'soccer': ['soccer', 'football'],
                'golf': ['golf'],
                'crossfit': ['crossfit', 'cross fit'],
              };
              
              const matchingHabits = userHabits.filter(habit => {
                const habitName = habit.name.toLowerCase();
                if (habitName === sportName) return true;
                
                for (const [key, variations] of Object.entries(sportVariations)) {
                  if (variations.some(v => sportName.includes(v)) && 
                      variations.some(v => habitName.includes(v))) {
                    return true;
                  }
                }
                
                return sportName.includes(habitName) || habitName.includes(sportName);
              });
              
              let habitsLogged = 0;
              for (const habit of matchingHabits) {
                try {
                  const logged = await storage.logHabit({
                    habitId: habit.id,
                    userId: token.userId,
                    date: workoutDate,
                    completed: true,
                  });
                  
                  if (logged) {
                    await storage.updateHabitStreak(habit.id, token.userId, workoutDate);
                    habitsLogged++;
                  }
                } catch (error) {
                  console.error(`Webhook: Failed to auto-log habit "${habit.name}" for workout "${sportName}":`, error);
                }
              }
              
              if (habitsLogged > 0) {
                console.log(`Webhook: Auto-logged ${habitsLogged} habits for WHOOP workout "${sportName}"`);
              }
            }
          }
        }
      } else if (type === 'recovery.updated') {
        // For v2 webhooks, id is the sleep_id associated with the recovery
        const response = await fetch(`https://api.prod.whoop.com/developer/v2/recovery`, {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (response.ok) {
          const { records } = await response.json();
          const recovery = records.find((r: any) => r.sleep_id === id);
          if (recovery) {
            await storage.upsertWhoopRecovery({
              userId: token.userId,
              cycleId: recovery.cycle_id.toString(),
              sleepId: recovery.sleep_id,
              score: recovery.score?.recovery_score,
              hrv: recovery.score?.hrv_rmssd_milli,
              restingHeartRate: recovery.score?.resting_heart_rate,
              createdAt: new Date(recovery.created_at),
              rawData: recovery,
            });
            console.log(`Updated recovery for sleep ${id}, user ${token.userId}`);
          }
        }
      } else if (type === 'sleep.deleted') {
        await storage.deleteWhoopSleep(id);
        console.log(`Deleted sleep ${id}`);
      } else if (type === 'workout.deleted') {
        await storage.deleteWhoopWorkout(id);
        console.log(`Deleted workout ${id}`);
      } else if (type === 'recovery.deleted') {
        // Recovery is deleted when sleep is deleted, handled by cascade
        console.log(`Recovery deleted for sleep ${id}`);
      }

      // Respond quickly with success
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("WHOOP webhook error:", error);
      res.status(200).json({ received: true }); // Still return 200 to avoid retries
    }
  });

  // Get WHOOP data
  app.get("/api/whoop/data", requireAuth, async (req: AuthRequest, res) => {
    try {
      const [recovery, sleep, workouts, cycles, bodyMeasurement] = await Promise.all([
        storage.getWhoopRecovery(req.userId!, 30),
        storage.getWhoopSleep(req.userId!, 30),
        storage.getWhoopWorkouts(req.userId!, 30),
        storage.getWhoopCycles(req.userId!, 30),
        storage.getWhoopBodyMeasurement(req.userId!),
      ]);

      res.json({
        recovery,
        sleep,
        workouts,
        cycles,
        bodyMeasurement,
      });
    } catch (error) {
      console.error("Get WHOOP data error:", error);
      res.status(500).json({ error: "Failed to fetch WHOOP data" });
    }
  });

  // Strava Integration Routes
  
  // Generate Strava OAuth authorization URL
  app.get("/api/strava/auth-url", requireAuth, async (req: AuthRequest, res) => {
    try {
      const clientId = process.env.STRAVA_CLIENT_ID;
      if (!clientId) {
        return res.status(500).json({ error: "Strava integration not configured" });
      }

      const redirectUri = `${req.protocol}://${req.get('host')}/api/strava/callback`;
      const scope = "read,activity:read_all,profile:read_all";
      
      // Include userId in state to maintain session across OAuth redirect
      const state = JSON.stringify({ userId: req.userId, rand: Math.random().toString(36).substring(2, 15) });
      const encodedState = Buffer.from(state).toString('base64');
      
      const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&state=${encodedState}`;
      
      res.json({ url: authUrl });
    } catch (error) {
      console.error("Strava auth URL error:", error);
      res.status(500).json({ error: "Failed to generate authorization URL" });
    }
  });

  // Strava OAuth callback
  app.get("/api/strava/callback", async (req, res) => {
    try {
      const { code, state } = req.query;
      
      if (!code || typeof code !== 'string') {
        return res.redirect('/?strava_error=no_code');
      }

      if (!state || typeof state !== 'string') {
        return res.redirect('/?strava_error=no_state');
      }

      // Decode state to get userId
      let userId: string;
      try {
        const decodedState = JSON.parse(Buffer.from(state, 'base64').toString());
        userId = decodedState.userId;
      } catch (e) {
        console.error("Strava callback: failed to decode state:", e);
        return res.redirect('/?strava_error=invalid_state');
      }

      const clientId = process.env.STRAVA_CLIENT_ID;
      const clientSecret = process.env.STRAVA_CLIENT_SECRET;
      
      if (!clientId || !clientSecret) {
        return res.redirect('/?strava_error=config');
      }

      const axios = (await import('axios')).default;
      
      // Exchange code for access token
      const tokenResponse = await axios.post('https://www.strava.com/oauth/token', {
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
      });

      const tokenData = tokenResponse.data;
      const expiresAt = new Date(tokenData.expires_at * 1000);

      // Save token and athlete data
      await storage.upsertStravaToken({
        userId,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt,
        athleteId: tokenData.athlete.id.toString(),
        athleteData: tokenData.athlete,
      });

      res.redirect('/strava?connected=true');
    } catch (error) {
      console.error("Strava callback error:", error);
      res.redirect('/?strava_error=callback');
    }
  });

  // Check Strava connection status
  app.get("/api/users/:userId/strava/status", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const token = await storage.getStravaToken(req.params.userId);
      if (!token) {
        return res.json({ connected: false });
      }
      
      res.json({ 
        connected: true, 
        athlete: token.athleteData 
      });
    } catch (error) {
      console.error("Strava status error:", error);
      res.status(500).json({ error: "Failed to check Strava status" });
    }
  });

  // Refresh Strava token helper function
  async function refreshStravaToken(userId: string): Promise<string> {
    const token = await storage.getStravaToken(userId);
    if (!token) throw new Error("No Strava token found");

    const now = new Date();
    if (token.expiresAt > now) {
      return token.accessToken;
    }

    const clientId = process.env.STRAVA_CLIENT_ID;
    const clientSecret = process.env.STRAVA_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      throw new Error("Strava credentials not configured");
    }

    const axios = (await import('axios')).default;
    
    const response = await axios.post('https://www.strava.com/oauth/token', {
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: token.refreshToken,
    });

    const data = response.data;
    const expiresAt = new Date(data.expires_at * 1000);

    await storage.upsertStravaToken({
      userId,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt,
      athleteId: token.athleteId,
      athleteData: token.athleteData,
    });

    return data.access_token;
  }

  // Manually sync recent Strava activities
  app.post("/api/users/:userId/strava/sync", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const accessToken = await refreshStravaToken(req.params.userId);
      const axios = (await import('axios')).default;
      
      // Fetch recent activities from Strava
      const response = await axios.get('https://www.strava.com/api/v3/athlete/activities', {
        headers: { 'Authorization': `Bearer ${accessToken}` },
        params: { per_page: 30 }
      });

      const activities = response.data;
      let syncedCount = 0;

      // Save each activity to database
      for (const activity of activities) {
        await storage.upsertStravaActivity({
          id: activity.id.toString(),
          userId: req.params.userId,
          name: activity.name,
          type: activity.type,
          sportType: activity.sport_type,
          startDate: new Date(activity.start_date),
          distance: activity.distance,
          movingTime: activity.moving_time,
          elapsedTime: activity.elapsed_time,
          totalElevationGain: activity.total_elevation_gain,
          averageSpeed: activity.average_speed,
          maxSpeed: activity.max_speed,
          averageHeartrate: activity.average_heartrate,
          maxHeartrate: activity.max_heartrate,
          kudosCount: activity.kudos_count,
          achievementCount: activity.achievement_count,
          rawData: activity,
        });
        syncedCount++;
      }

      res.json({ success: true, count: syncedCount });
    } catch (error) {
      console.error("Strava sync error:", error);
      res.status(500).json({ error: "Failed to sync Strava activities" });
    }
  });

  // Get user's Strava activities from database
  app.get("/api/users/:userId/strava/activities", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const activities = await storage.getStravaActivities(req.params.userId, limit);
      res.json(activities);
    } catch (error) {
      console.error("Get Strava activities error:", error);
      res.status(500).json({ error: "Failed to fetch Strava activities" });
    }
  });

  // Disconnect Strava account
  app.delete("/api/users/:userId/strava/disconnect", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const token = await storage.getStravaToken(req.params.userId);
      
      if (token) {
        // Deauthorize on Strava side
        const clientId = process.env.STRAVA_CLIENT_ID;
        const clientSecret = process.env.STRAVA_CLIENT_SECRET;
        
        if (clientId && clientSecret) {
          try {
            const axios = (await import('axios')).default;
            const accessToken = await refreshStravaToken(req.params.userId);
            
            await axios.post('https://www.strava.com/oauth/deauthorize', {
              access_token: accessToken,
            });
          } catch (deauthError) {
            console.error("Strava deauthorization error:", deauthError);
          }
        }
      }
      
      // Delete token from database
      await storage.deleteStravaToken(req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Strava disconnect error:", error);
      res.status(500).json({ error: "Failed to disconnect Strava" });
    }
  });

  // Refresh expired Strava access token
  app.post("/api/users/:userId/strava/refresh-token", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const token = await storage.getStravaToken(req.params.userId);
      
      if (!token) {
        return res.status(404).json({ error: "No Strava token found" });
      }

      const now = new Date();
      if (token.expiresAt > now) {
        return res.json({ 
          accessToken: token.accessToken, 
          expiresAt: token.expiresAt,
          refreshed: false 
        });
      }

      const newAccessToken = await refreshStravaToken(req.params.userId);
      const updatedToken = await storage.getStravaToken(req.params.userId);
      
      res.json({ 
        accessToken: newAccessToken, 
        expiresAt: updatedToken?.expiresAt,
        refreshed: true 
      });
    } catch (error) {
      console.error("Strava refresh token error:", error);
      res.status(500).json({ error: "Failed to refresh Strava token" });
    }
  });

  // Training Load Analysis routes
  app.get("/api/users/:userId/training-load", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { startDate, endDate } = req.query;
      const trainingLoadData = await storage.getTrainingLoad(
        req.params.userId, 
        startDate as string | undefined, 
        endDate as string | undefined
      );
      res.json(trainingLoadData);
    } catch (error) {
      console.error("Get training load error:", error);
      res.status(500).json({ error: "Failed to fetch training load data" });
    }
  });

  app.post("/api/users/:userId/training-load/calculate", requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const userId = req.params.userId;
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 42);

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Fetch WHOOP recovery, cycles, workouts, and other data sources
      const [whoopRecoveryData, whoopCycles, whoopWorkouts, stravaActivities, exercisePerf] = await Promise.all([
        storage.getWhoopRecovery(userId, 42).catch(() => []),
        storage.getWhoopCycles(userId, 42).catch(() => []),
        storage.getWhoopWorkouts(userId, 42).catch(() => []),
        storage.getStravaActivities(userId, 42).catch(() => []),
        storage.getExercisePerformance(userId, '', 42).catch(() => [])
      ]);

      // Create a map of daily strain scores
      const dailyStrainMap = new Map<string, { strain: number, recovery?: number, workoutCount?: number }>();

      // Track dates with WHOOP workout data to avoid double-counting with cycles
      const datesWithWhoopWorkouts = new Set<string>();

      // Add WHOOP workout strain data (more granular than cycles)
      whoopWorkouts.forEach((workout: any) => {
        const dateStr = workout.start?.toISOString ? workout.start.toISOString().split('T')[0] : workout.start?.split('T')[0];
        if (dateStr && workout.strain !== null) {
          datesWithWhoopWorkouts.add(dateStr);
          const existing = dailyStrainMap.get(dateStr) || { strain: 0, recovery: undefined, workoutCount: 0 };
          dailyStrainMap.set(dateStr, { 
            strain: existing.strain + (workout.strain || 0),
            recovery: existing.recovery,
            workoutCount: (existing.workoutCount || 0) + 1
          });
        }
      });

      // Add WHOOP cycle strain data (only for dates without workout data to avoid double-counting)
      whoopCycles.forEach((cycle: any) => {
        const dateStr = cycle.start?.toISOString ? cycle.start.toISOString().split('T')[0] : cycle.start?.split('T')[0];
        if (dateStr && !datesWithWhoopWorkouts.has(dateStr)) {
          const strain = cycle.strain || 0;
          const existing = dailyStrainMap.get(dateStr) || { strain: 0, recovery: undefined, workoutCount: 0 };
          dailyStrainMap.set(dateStr, { 
            strain: existing.strain + strain,
            recovery: existing.recovery,
            workoutCount: existing.workoutCount || 0
          });
        }
      });

      // Add WHOOP recovery scores
      whoopRecoveryData.forEach((recovery: any) => {
        const dateStr = recovery.createdAt?.toISOString().split('T')[0];
        if (dateStr) {
          const existing = dailyStrainMap.get(dateStr) || { strain: 0 };
          dailyStrainMap.set(dateStr, {
            ...existing,
            recovery: recovery.score
          });
        }
      });

      // Add Strava activity strain (normalize based on duration and intensity)
      stravaActivities.forEach((activity: any) => {
        const dateStr = activity.startDate?.toISOString().split('T')[0];
        if (dateStr && activity.movingTime) {
          const existing = dailyStrainMap.get(dateStr) || { strain: 0, recovery: undefined };
          // Calculate strain estimate: movingTime (sec) / 3600 * average intensity factor
          const intensityFactor = activity.averageHeartrate ? Math.min(activity.averageHeartrate / 150, 1.5) : 1;
          const stravaStrain = (activity.movingTime / 3600) * intensityFactor * 5;
          dailyStrainMap.set(dateStr, {
            strain: existing.strain + stravaStrain,
            recovery: existing.recovery
          });
        }
      });

      // Add workout performance strain
      const workoutsByDate = new Map<string, number>();
      exercisePerf.forEach((perf: any) => {
        const dateStr = perf.date;
        if (dateStr) {
          const sets = perf.sets || 1;
          const reps = perf.reps || 1;
          const weight = perf.weight || 0;
          // Calculate volume-based strain
          const volumeStrain = (sets * reps * weight) / 1000;
          workoutsByDate.set(dateStr, (workoutsByDate.get(dateStr) || 0) + volumeStrain);
        }
      });

      workoutsByDate.forEach((strain, dateStr) => {
        const existing = dailyStrainMap.get(dateStr) || { strain: 0, recovery: undefined };
        dailyStrainMap.set(dateStr, {
          strain: existing.strain + strain,
          recovery: existing.recovery
        });
      });

      // Calculate training load metrics
      const allDates: string[] = [];
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        allDates.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const trainingLoadRecords = [];

      for (let i = 0; i < allDates.length; i++) {
        const date = allDates[i];
        const dailyData = dailyStrainMap.get(date) || { strain: 0, recovery: undefined };
        
        // Calculate ATL (7-day exponential moving average)
        const atlWindow = allDates.slice(Math.max(0, i - 6), i + 1);
        let atl = 0;
        let atlWeight = 0;
        const atlDecay = 2 / (7 + 1);
        
        atlWindow.forEach((d, idx) => {
          const strain = dailyStrainMap.get(d)?.strain || 0;
          const weight = Math.pow(1 - atlDecay, atlWindow.length - 1 - idx);
          atl += strain * weight;
          atlWeight += weight;
        });
        atl = atlWeight > 0 ? atl / atlWeight : 0;

        // Calculate CTL (42-day exponential moving average)
        const ctlWindow = allDates.slice(Math.max(0, i - 41), i + 1);
        let ctl = 0;
        let ctlWeight = 0;
        const ctlDecay = 2 / (42 + 1);
        
        ctlWindow.forEach((d, idx) => {
          const strain = dailyStrainMap.get(d)?.strain || 0;
          const weight = Math.pow(1 - ctlDecay, ctlWindow.length - 1 - idx);
          ctl += strain * weight;
          ctlWeight += weight;
        });
        ctl = ctlWeight > 0 ? ctl / ctlWeight : 0;

        // Calculate TSB (Training Stress Balance)
        const tsb = ctl - atl;

        // Generate recommendation
        let recommendation = "";
        if (tsb > 5) {
          recommendation = "Well recovered, ready for hard training";
        } else if (tsb >= 0) {
          recommendation = "Balanced, maintain current load";
        } else if (tsb >= -5) {
          recommendation = "Slightly fatigued, reduce intensity";
        } else {
          recommendation = "Overtrained, rest needed";
        }

        // Consider WHOOP recovery if available
        if (dailyData.recovery !== undefined) {
          if (dailyData.recovery < 33 && tsb < 0) {
            recommendation = "Poor recovery detected, prioritize rest";
          } else if (dailyData.recovery > 66 && tsb > 0) {
            recommendation = "Excellent recovery, optimal for high-intensity training";
          }
        }

        // Store training load record
        await storage.upsertTrainingLoad({
          userId,
          date,
          acuteLoad: atl,
          chronicLoad: ctl,
          trainingStressBalance: tsb,
          dailyStrain: dailyData.strain,
          recoveryScore: dailyData.recovery || null,
          recommendation
        });

        trainingLoadRecords.push({
          date,
          acuteLoad: atl,
          chronicLoad: ctl,
          trainingStressBalance: tsb,
          dailyStrain: dailyData.strain,
          recoveryScore: dailyData.recovery,
          recommendation
        });
      }

      res.json({ 
        success: true, 
        message: "Training load calculated successfully",
        records: trainingLoadRecords.slice(-30)
      });
    } catch (error) {
      console.error("Calculate training load error:", error);
      res.status(500).json({ error: "Failed to calculate training load" });
    }
  });

  // Server-side translation cache with 24-hour TTL
  const translationCache = new Map<string, { translation: any, timestamp: number }>();
  const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
  const TRANSLATION_VERSION = "v11"; // Increment this to invalidate all cached translations

  // Translate exercises from Spanish to English using comprehensive manual mapping
  app.post("/api/exercises/translate", async (req, res) => {
    try {
      const { exercises } = req.body;
      
      if (!Array.isArray(exercises) || exercises.length === 0) {
        return res.status(400).json({ error: "Invalid exercises array" });
      }

      // Comprehensive Spanish-to-English translation mapping for fitness terms
      const translationMap: Record<string, string> = {
        // Exercise types
        "press de banca": "bench press",
        "press de": "press",
        "sentadilla": "squat",
        "peso muerto": "deadlift",
        "dominadas": "pull-ups",
        "fondos": "dips",
        "remo": "row",
        "curl": "curl",
        "extensión": "extension",
        "elevación": "raise",
        "elevaciones": "raises",
        "plancha": "plank",
        "abdominales": "abs",
        "zancada": "lunge",
        "empuje": "push",
        "tirón": "pull",
        "prensa": "press",
        "flexión": "push-up",
        "flexiones": "push-ups",
        "parada de manos": "handstand",
        "inmersión": "dip",
        "patada": "kick",
        "caminata": "walk",
        "carrera": "run",
        "salto": "jump",
        
        // Body parts and muscles
        "brazos superiores": "upper arms",
        "piernas superiores": "upper legs",
        "pecho": "chest",
        "espalda": "back",
        "piernas": "legs",
        "hombros": "shoulders",
        "hombro": "shoulder",
        "brazos": "arms",
        "brazo": "arm",
        "bíceps": "biceps",
        "tríceps": "triceps",
        "abdomen": "abs",
        "glúteos": "glutes",
        "glúteo": "glute",
        "cuádriceps": "quadriceps",
        "isquiotibiales": "hamstrings",
        "pantorrillas": "calves",
        "pantorrilla": "calf",
        "antebrazo": "forearm",
        "antebrazos": "forearms",
        "cráneo": "skull",
        "cabeza": "head",
        "cuello": "neck",
        "rodillas": "knees",
        "rodilla": "knee",
        "techo": "ceiling",
        "suelo": "floor",
        "piso": "floor",
        "tierra": "ground",
        "core": "core",
        "cardio": "cardio",
        
        // Equipment
        "barra": "barbell",
        "mancuerna": "dumbbell",
        "mancuernas": "dumbbells",
        "máquina": "machine",
        "máquina smith": "smith machine",
        "banco": "bench",
        "cable": "cable",
        "cables": "cables",
        "manija": "handle",
        "manijas": "handles",
        "mango": "handle",
        "mangos": "handles",
        "agarre": "grip",
        "agarres": "grips",
        "almohadilla": "pad",
        "almohadillas": "pads",
        "cojín": "cushion",
        "cojines": "cushions",
        "peso": "weight",
        "banda": "band",
        "bandas": "bands",
        "polea": "pulley",
        "balón": "ball",
        "balón de ejercicio": "exercise ball",
        "pelota": "ball",
        "pelota de ejercicio": "exercise ball",
        "pesa": "weight",
        "pesas": "weights",
        "cuerda": "rope",
        "cuerda de cable": "cable rope",
        "barra ez": "ez bar",
        "barra en v": "v-bar",
        "martillo": "hammer",
        
        // Bench positions
        "inclinado": "incline",
        "declinado": "decline",
        "declive": "decline",
        "plano": "flat",
        "horizontal": "flat",
        
        // Instructions and exercise steps
        "paso": "step",
        "paso.1": "step 1",
        "paso.2": "step 2",
        "paso.3": "step 3",
        "paso.4": "step 4",
        "paso.5": "step 5",
        "paso 1": "step 1",
        "paso 2": "step 2",
        "paso 3": "step 3",
        "paso 4": "step 4",
        "paso 5": "step 5",
        "un": "a",
        "una": "a",
        "el": "the",
        "la": "the",
        "los": "the",
        "las": "the",
        "su": "your",
        "sus": "your",
        "más bajo que": "lower than",
        "más alto que": "higher than",
        "hacia": "towards",
        "frente": "forehead",
        "parte superior": "upper part",
        "estacionarias": "stationary",
        "estacionaria": "stationary",
        "quieto": "still",
        "quieta": "still",
        "quietos": "still",
        "quietas": "still",
        "haga": "make",
        "haga una pausa": "pause",
        "pausa": "pause",
        "luego": "then",
        "después": "then",
        "para": "for",
        "nuevo": "back",
        "posición inicial": "starting position",
        "posición": "position",
        "inicial": "starting",
        "repita": "repeat",
        "repeticiones": "repetitions",
        "número deseado": "desired number",
        "deseado": "desired",
        "deseada": "desired",
        "deseados": "desired",
        "deseadas": "desired",
        "cerca": "close",
        "cercano": "close",
        "cercana": "close",
        "amplio": "wide",
        "amplia": "wide",
        "estrecho": "narrow",
        "estrecha": "narrow",
        "pies": "feet",
        "cabeza": "head",
        "codos": "elbows",
        "codo": "elbow",
        "manos": "hands",
        "mano": "hand",
        "dedos": "fingers",
        "dedo": "finger",
        "palmas": "palms",
        "palma": "palm",
        "muñecas": "wrists",
        "muñeca": "wrist",
        "asistida": "assisted",
        "asistido": "assisted",
        "entre bancos": "between benches",
        "cerrado": "closed",
        "cerrada": "closed",
        "abierto": "open",
        "abierta": "open",
        "asiento": "seat",
        "ajuste": "adjust",
        "ajusta": "adjust",
        "ajustar": "adjust",
        "espacio": "space",
        "suficiente": "sufficient",
        "equilibrio": "balance",
        "tiempo": "time",
        "plano": "flat",
        "planos": "flat",
        
        // Action verbs
        "encuentre": "find",
        "encuentra": "find",
        "encontrar": "find",
        "siéntese": "sit down",
        "siéntate": "sit down",
        "extendiendo": "extending",
        "adjunte": "attach",
        "adjunta": "attach",
        "adjuntar": "attach",
        "colóquela": "place it",
        "colóquelo": "place it",
        "colóquese": "place yourself",
        "colóquete": "place yourself",
        "comience": "begin",
        "comienza": "begin",
        "comenzar": "begin",
        "involucre": "engage",
        "involucra": "engage",
        "empuja": "push",
        "empujar": "push",
        "tira": "pull",
        "tirar": "pull",
        "agarra": "grab",
        "agarre": "grip",
        "agarrar": "grab",
        "agarrando": "grabbing",
        "agarrado": "grabbed",
        "arroja": "place",
        "arroje": "place",
        "arrojar": "place",
        "lanza": "throw",
        "lance": "throw",
        "lanzar": "throw",
        "levanta": "lift",
        "levantar": "lift",
        "levante": "lift",
        "baja": "lower",
        "baje": "lower",
        "bajar": "lower",
        "sostén": "hold",
        "sostenga": "hold",
        "sostener": "hold",
        "extiende": "extend",
        "extienda": "extend",
        "extender": "extend",
        "extendido": "extended",
        "extendida": "extended",
        "enderezar": "straighten",
        "endereza": "straighten",
        "enderezando": "straightening",
        "dobla": "bend",
        "doble": "bend",
        "doblar": "bend",
        "doblando": "bending",
        "doblado": "bent",
        "doblada": "bent",
        "dobló": "bent",
        "se dobló": "bent",
        "gira": "rotate",
        "girar": "rotate",
        "regresar": "return",
        "regrese": "return",
        "regreso": "return",
        "vuelva": "return",
        "volver": "return",
        "vuelve": "return",
        "retrocede": "pull back",
        "retroceda": "pull back",
        "retroceder": "pull back",
        "mantenga": "maintain",
        "mantener": "maintain",
        "manteniendo": "maintaining",
        "presionar": "press",
        "presione": "press",
        "coloque": "place",
        "coloca": "place",
        "colocar": "place",
        "cambie": "switch",
        "cambia": "switch",
        "cambiar": "switch",
        "acostado": "lying",
        "acuéstate": "lie down",
        "acuéstese": "lie down",
        "tumbado": "lying",
        "tumbada": "lying",
        "sentado": "seated",
        "siéntate": "sit",
        "de pie": "standing",
        "párate": "stand",
        "párese": "stand",
        "inhale": "inhale",
        "exhale": "exhale",
        "inhala": "inhale",
        "exhala": "exhale",
        "respire": "breathe",
        "respira": "breathe",
        
        // Body position and parts
        "cuerpo": "body",
        "núcleo": "core",
        "tórax": "torso",
        "torso": "torso",
        "cintura": "waist",
        
        // Directional and positional words
        "directamente": "directly",
        "debajo": "below",
        "encima": "above",
        "sobre": "over",
        "arriba": "up",
        "abajo": "down",
        "delante": "front",
        "detrás": "behind",
        "atrás": "back",
        "hacia atrás": "backwards",
        "hacia adelante": "forward",
        "adelante": "forward",
        "través": "through",
        "a través": "through",
        "colocadas": "placed",
        "colocada": "placed",
        "colocado": "placed",
        "junto": "together",
        "juntos": "together",
        "junta": "together",
        "juntas": "together",
        "separado": "apart",
        "separados": "apart",
        "separada": "apart",
        "separadas": "apart",
        "aparte": "apart",
        "pegado": "close",
        "al ancho": "shoulder-width",
        "ancho": "width",
        "altura": "height",
        "al": "to the",
        "del": "of the",
        "con": "with",
        "sin": "without",
        "por": "by",
        "desde": "from",
        "hasta": "until",
        "hasta que": "until",
        "que": "that",
        "cuando": "when",
        "mientras": "while",
        "durante": "during",
        "todo": "all",
        "toda": "all",
        "cada": "each",
        "mismo": "same",
        "misma": "same",
        "otro": "other",
        "otra": "other",
        "este": "this",
        "esta": "this",
        "ese": "that",
        "esa": "that",
        "ser": "be",
        "estar": "be",
        "esté": "be",
        "está": "is",
        "están": "are",
        "son": "are",
        "estén": "are",
        "estaba": "was",
        "estaban": "were",
        "hay": "there is",
        "tiene": "has",
        "tienen": "have",
        "puede": "can",
        "pueden": "can",
        "pueda": "can",
        "debe": "should",
        "deben": "should",
        "deba": "should",
        "necesita": "needs",
        "necesitan": "need",
        "necesite": "need",
        "quiere": "wants",
        "quieren": "want",
        "quiera": "want",
        "hacer": "do",
        "haz": "do",
        "haga": "do",
        "hagan": "do",
        "tener": "have",
        "tenga": "have",
        "usar": "use",
        "use": "use",
        "usen": "use",
        "seguir": "follow",
        "siga": "follow",
        "sigan": "follow",
        "continuar": "continue",
        "continúe": "continue",
        "continúen": "continue",
        
        // Descriptors and adverbs
        "sobre la cabeza": "overhead",
        "hacia arriba": "upward",
        "hacia abajo": "downward",
        "lentamente": "slowly",
        "rápidamente": "quickly",
        "ligeramente": "slightly",
        "completamente": "completely",
        "totalmente": "fully",
        "parcialmente": "partially",
        "gradualmente": "gradually",
        "suavemente": "smoothly",
        "con peso corporal": "bodyweight",
        "peso corporal": "bodyweight",
        "con torsión": "with twist",
        "alta": "high",
        "alto": "high",
        "baja": "low",
        "bajo": "low",
        "en el suelo": "on floor",
        "perpendicular": "perpendicular",
        "paralelo": "parallel",
        "diagonal": "diagonal",
        "recto": "straight",
        "recta": "straight",
        "rígido": "rigid",
        "rígida": "rigid",
        "firme": "firm",
        "controlado": "controlled",
        "controlada": "controlled",
        
        // Common phrases and connectors
        "al mismo tiempo": "at the same time",
        "momento": "moment",
        "crear tensión": "create tension",
        "crear": "create",
        "tensión": "tension",
        "ejercicio": "exercise",
        "ejercicios": "exercises",
        "movimiento": "movement",
        "movimientos": "movements",
        "ángulo": "angle",
        "ángulos": "angles",
        "grado": "degree",
        "grados": "degrees",
        "recta": "straight",
        "parte": "part",
        "partes": "parts",
        "lado": "side",
        "lados": "sides",
        "ambos": "both",
        "ambas": "both",
        "compromiso": "engagement",
        "comprometido": "engaged",
        "accesorio": "accessory",
        "estación": "station",
        
        // More common words
        "forma": "form",
        "manera": "way",
        "vez": "time",
        "veces": "times",
        "serie": "set",
        "series": "sets",
        "segundo": "second",
        "segundos": "seconds",
        "minuto": "minute",
        "minutos": "minutes",
        "día": "day",
        "días": "days",
        "semana": "week",
        "semanas": "weeks",
        "mes": "month",
        "meses": "months",
        "año": "year",
        "años": "years",
        "principio": "beginning",
        "final": "end",
        "mitad": "middle",
        "medio": "half",
        "completo": "complete",
        "completa": "complete",
        "lleno": "full",
        "llena": "full",
        "vacío": "empty",
        "vacía": "empty",
        "máximo": "maximum",
        "máxima": "maximum",
        "mínimo": "minimum",
        "mínima": "minimum",
        "grande": "large",
        "pequeño": "small",
        "pequeña": "small",
        "largo": "long",
        "larga": "long",
        "corto": "short",
        "corta": "short",
        "fuerte": "strong",
        "débil": "weak",
        "rápido": "fast",
        "rápida": "fast",
        "lento": "slow",
        "lenta": "slow",
        "fácil": "easy",
        "difícil": "difficult",
        "pesado": "heavy",
        "pesada": "heavy",
        "ligero": "light",
        "ligera": "light",
        "duro": "hard",
        "dura": "hard",
        "suave": "soft",
        "blando": "soft",
        "blanda": "soft",
        "mejor": "better",
        "peor": "worse",
        "más": "more",
        "menos": "less",
        "muy": "very",
        "mucho": "much",
        "mucha": "much",
        "muchos": "many",
        "muchas": "many",
        "poco": "little",
        "poca": "little",
        "pocos": "few",
        "pocas": "few",
        "todo": "all",
        "nada": "nothing",
        "algo": "something",
        "siempre": "always",
        "nunca": "never",
        "ahora": "now",
        "después": "after",
        "antes": "before",
        "primero": "first",
        "primera": "first",
        "último": "last",
        "última": "last",
        "siguiente": "next",
        "anterior": "previous",
        "nuevo": "new",
        "nueva": "new",
        "viejo": "old",
        "vieja": "old",
        "bueno": "good",
        "buena": "good",
        "malo": "bad",
        "mala": "bad",
        "correcto": "correct",
        "correcta": "correct",
        "incorrecto": "incorrect",
        "incorrecta": "incorrect",
        "seguro": "safe",
        "segura": "safe",
        "peligroso": "dangerous",
        "peligrosa": "dangerous",
        "importante": "important",
        "necesario": "necessary",
        "necesaria": "necessary",
        "opcional": "optional",
        "recomendado": "recommended",
        "recomendada": "recommended",
        
        // Additional verb forms and gerunds (-ando, -iendo endings)
        "usando": "using",
        "haciendo": "doing",
        "teniendo": "having",
        "siendo": "being",
        "estando": "being",
        "yendo": "going",
        "viniendo": "coming",
        "diciendo": "saying",
        "dando": "giving",
        "poniendo": "putting",
        "saliendo": "leaving",
        "entrando": "entering",
        "subiendo": "going up",
        "bajando": "going down",
        "cayendo": "falling",
        "corriendo": "running",
        "camine": "walk",
        "camina": "walk",
        "caminar": "walk",
        "caminando": "walking",
        "enrolle": "roll",
        "enrolla": "roll",
        "enrollar": "roll",
        "enrollando": "rolling",
        "saltando": "jumping",
        "moviendo": "moving",
        "parando": "stopping",
        "comenzando": "beginning",
        "terminando": "finishing",
        "mirando": "looking",
        "viendo": "seeing",
        "sintiendo": "feeling",
        "oyendo": "hearing",
        "escuchando": "listening",
        "hablando": "speaking",
        "leyendo": "reading",
        "escribiendo": "writing",
        "comiendo": "eating",
        "bebiendo": "drinking",
        "durmiendo": "sleeping",
        "despertando": "waking",
        "sentándose": "sitting down",
        "levantándose": "standing up",
        "acostándose": "lying down",
        "girándose": "turning",
        "moviéndose": "moving",
        "parándose": "standing",
        "quedándose": "staying",
        "regresando": "returning",
        "volviendo": "returning",
        
        // More prepositions and connectors
        "sobre": "on",
        "bajo": "under",
        "entre": "between",
        "contra": "against",
        "cerca de": "near",
        "lejos de": "far from",
        "dentro": "inside",
        "dentro de": "inside",
        "adentro": "inside",
        "fuera": "outside",
        "fuera de": "outside",
        "afuera": "outside",
        "soportada": "supported",
        "soportadas": "supported",
        "soportado": "supported",
        "soportados": "supported",
        "apoyado": "supported",
        "apoyada": "supported",
        "apoyados": "supported",
        "apoyadas": "supported",
        "alrededor": "around",
        "alrededor de": "around",
        
      };

      // Function to translate text using the mapping
      const translateText = (text: string): string => {
        if (!text) return text;
        
        let translated = text.toLowerCase();
        
        // Replace all mapped terms (order matters - more specific first)
        // Use word boundaries to avoid replacing parts of words
        const sortedEntries = Object.entries(translationMap).sort((a, b) => b[0].length - a[0].length);
        sortedEntries.forEach(([spanish, english]) => {
          // Escape special regex characters
          const escapedSpanish = spanish.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          // Match whole words only using word boundaries or spaces
          const regex = new RegExp(`\\b${escapedSpanish}\\b`, 'gi');
          translated = translated.replace(regex, english);
        });
        
        // Translate remaining Spanish connectors (with word boundaries)
        translated = translated
          .replace(/\bcon\b/g, 'with')
          .replace(/\bde\b/g, '')  // Remove 'de' as it's often unnecessary in English
          .replace(/\ben\b/g, 'on')
          .replace(/\ba\b/g, 'to')
          .replace(/\by\b/g, 'and')
          .replace(/\bo\b/g, 'or');
        
        // Clean up extra spaces
        translated = translated.replace(/\s+/g, ' ').trim();
        
        // Capitalize first letter
        return translated.charAt(0).toUpperCase() + translated.slice(1);
      };

      // Check cache and translate exercises
      const translatedExercises = exercises.map(exercise => {
        const cacheKey = `${TRANSLATION_VERSION}_ex_${exercise.exerciseId || exercise.id}`;
        const cached = translationCache.get(cacheKey);
        
        // Return cached translation if valid
        if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
          return cached.translation;
        }
        
        // Translate and cache - translate ALL text fields
        const translated = {
          ...exercise,
          name: translateText(exercise.name),
          instructions: exercise.instructions?.map((inst: string) => translateText(inst)) || [],
          bodyParts: exercise.bodyParts?.map((part: string) => translateText(part)) || [],
          targetMuscles: exercise.targetMuscles?.map((muscle: string) => translateText(muscle)) || [],
          secondaryMuscles: exercise.secondaryMuscles?.map((muscle: string) => translateText(muscle)) || [],
          equipments: exercise.equipments?.map((eq: string) => translateText(eq)) || [],
          overview: exercise.overview ? translateText(exercise.overview) : undefined,
          exerciseTips: exercise.exerciseTips?.map((tip: string) => translateText(tip)) || [],
        };
        
        translationCache.set(cacheKey, {
          translation: translated,
          timestamp: Date.now()
        });
        
        return translated;
      });

      res.json({ exercises: translatedExercises });
    } catch (error) {
      console.error("Translation error:", error);
      res.status(500).json({ error: "Translation failed" });
    }
  });

  // Notification Preferences Routes
  app.get('/api/users/:userId/notification-preferences', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const preferences = await storage.getNotificationPreferences(userId);
      
      if (!preferences) {
        const defaultPreferences = await storage.upsertNotificationPreferences({ userId });
        return res.json(defaultPreferences);
      }
      
      res.json(preferences);
    } catch (error) {
      console.error("Get notification preferences error:", error);
      res.status(500).json({ error: "Failed to fetch notification preferences" });
    }
  });

  app.put('/api/users/:userId/notification-preferences', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      
      const { insertNotificationPreferencesSchema } = await import('@shared/schema');
      const validatedData = insertNotificationPreferencesSchema.partial().parse(req.body);
      
      const preferences = await storage.upsertNotificationPreferences({
        userId,
        ...validatedData
      });
      
      res.json(preferences);
    } catch (error) {
      console.error("Update notification preferences error:", error);
      res.status(500).json({ error: "Failed to update notification preferences" });
    }
  });

  // Biohacking: Fasting Tracker Routes
  app.get('/api/users/:userId/fasting-sessions', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { startDate, endDate } = req.query;
      const sessions = await storage.getFastingSessions(userId, startDate as string, endDate as string);
      res.json(sessions);
    } catch (error) {
      console.error("Get fasting sessions error:", error);
      res.status(500).json({ error: "Failed to fetch fasting sessions" });
    }
  });

  app.get('/api/users/:userId/fasting-sessions/active', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const session = await storage.getActiveFastingSession(userId);
      res.json(session || null);
    } catch (error) {
      console.error("Get active fasting session error:", error);
      res.status(500).json({ error: "Failed to fetch active fasting session" });
    }
  });

  app.get('/api/users/:userId/fasting-sessions/streak', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const streakData = await storage.getFastingStreakData(userId);
      res.json(streakData);
    } catch (error) {
      console.error("Get fasting streak data error:", error);
      res.status(500).json({ error: "Failed to fetch fasting streak data" });
    }
  });

  app.post('/api/users/:userId/fasting-sessions', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { insertFastingSessionSchema } = await import('@shared/schema');
      
      // Convert startTime string to Date if needed
      const dataToValidate = { 
        ...req.body, 
        userId,
        startTime: req.body.startTime ? new Date(req.body.startTime) : new Date()
      };
      
      const validatedData = insertFastingSessionSchema.parse(dataToValidate);
      const session = await storage.createFastingSession(validatedData);
      res.json(session);
    } catch (error) {
      console.error("Create fasting session error:", error);
      res.status(500).json({ error: "Failed to create fasting session" });
    }
  });

  app.put('/api/users/:userId/fasting-sessions/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      const { insertFastingSessionSchema } = await import('@shared/schema');
      const validatedData = insertFastingSessionSchema.partial().parse(req.body);
      const session = await storage.updateFastingSession(id, userId, validatedData);
      res.json(session);
    } catch (error) {
      console.error("Update fasting session error:", error);
      res.status(500).json({ error: "Failed to update fasting session" });
    }
  });

  app.post('/api/users/:userId/fasting-sessions/:id/end', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      const { status, breakReason } = req.body;
      const session = await storage.endFastingSession(id, userId, status, breakReason);
      
      // Reward user with N+ICE tokens for completing fasting session
      if (status === 'completed' && session) {
        try {
          const { rewardService } = await import('./reward-service');
          const startTime = new Date(session.startTime);
          const endTime = session.endTime ? new Date(session.endTime) : new Date();
          const durationHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
          
          // Calculate multiplier based on fasting duration
          let multiplier = 1;
          if (durationHours >= 24) multiplier = 2; // 24+ hours: 2x
          else if (durationHours >= 16) multiplier = 1.5; // 16-24 hours: 1.5x
          
          await rewardService.rewardUser({
            userId,
            activityType: 'fasting_completed',
            metadata: {
              sessionId: session.id,
              protocol: session.protocol,
              durationHours: Math.round(durationHours * 10) / 10,
            },
            multiplier,
          });
        } catch (error) {
          console.error('Failed to reward tokens for fasting:', error);
          // Don't fail the request if token reward fails
        }
      }
      
      res.json(session);
    } catch (error) {
      console.error("End fasting session error:", error);
      res.status(500).json({ error: "Failed to end fasting session" });
    }
  });

  app.delete('/api/users/:userId/fasting-sessions/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      await storage.deleteFastingSession(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete fasting session error:", error);
      res.status(500).json({ error: "Failed to delete fasting session" });
    }
  });

  // Biohacking: Cold/Heat Therapy Routes
  app.get('/api/users/:userId/therapy-sessions', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { startDate, endDate, type } = req.query;
      
      if (type) {
        const sessions = await storage.getTherapySessionsByType(userId, type as string);
        return res.json(sessions);
      }
      
      const sessions = await storage.getTherapySessions(userId, startDate as string, endDate as string);
      res.json(sessions);
    } catch (error) {
      console.error("Get therapy sessions error:", error);
      res.status(500).json({ error: "Failed to fetch therapy sessions" });
    }
  });

  app.post('/api/users/:userId/therapy-sessions', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { insertTherapySessionSchema } = await import('@shared/schema');
      const validatedData = insertTherapySessionSchema.parse({ ...req.body, userId });
      const session = await storage.createTherapySession(validatedData);
      res.json(session);
    } catch (error) {
      console.error("Create therapy session error:", error);
      res.status(500).json({ error: "Failed to create therapy session" });
    }
  });

  app.put('/api/users/:userId/therapy-sessions/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      const { insertTherapySessionSchema } = await import('@shared/schema');
      const validatedData = insertTherapySessionSchema.partial().parse(req.body);
      const session = await storage.updateTherapySession(id, userId, validatedData);
      res.json(session);
    } catch (error) {
      console.error("Update therapy session error:", error);
      res.status(500).json({ error: "Failed to update therapy session" });
    }
  });

  app.delete('/api/users/:userId/therapy-sessions/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      await storage.deleteTherapySession(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete therapy session error:", error);
      res.status(500).json({ error: "Failed to delete therapy session" });
    }
  });

  // Biohacking: Custom Biomarker Types Routes
  app.get('/api/users/:userId/custom-biomarker-types', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const types = await storage.getCustomBiomarkerTypes(userId);
      res.json(types);
    } catch (error) {
      console.error("Get custom biomarker types error:", error);
      res.status(500).json({ error: "Failed to fetch custom biomarker types" });
    }
  });

  app.post('/api/users/:userId/custom-biomarker-types', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { insertBiomarkerTypeSchema } = await import('@shared/schema');
      const validatedData = insertBiomarkerTypeSchema.parse({ ...req.body, userId });
      const type = await storage.createCustomBiomarkerType(validatedData);
      res.json(type);
    } catch (error) {
      console.error("Create custom biomarker type error:", error);
      res.status(500).json({ error: "Failed to create custom biomarker type" });
    }
  });

  app.put('/api/users/:userId/custom-biomarker-types/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      const { insertBiomarkerTypeSchema } = await import('@shared/schema');
      const validatedData = insertBiomarkerTypeSchema.partial().parse(req.body);
      const type = await storage.updateCustomBiomarkerType(id, userId, validatedData);
      res.json(type);
    } catch (error) {
      console.error("Update custom biomarker type error:", error);
      res.status(500).json({ error: "Failed to update custom biomarker type" });
    }
  });

  app.delete('/api/users/:userId/custom-biomarker-types/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      await storage.deleteCustomBiomarkerType(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete custom biomarker type error:", error);
      res.status(500).json({ error: "Failed to delete custom biomarker type" });
    }
  });

  // Biohacking: Biomarker Tracking Routes
  app.get('/api/users/:userId/biomarkers', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { type, startDate, endDate } = req.query;
      const biomarkers = await storage.getBiomarkers(userId, type as string, startDate as string, endDate as string);
      res.json(biomarkers);
    } catch (error) {
      console.error("Get biomarkers error:", error);
      res.status(500).json({ error: "Failed to fetch biomarkers" });
    }
  });

  app.get('/api/users/:userId/biomarker-types', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const types = await storage.getBiomarkerTypes(userId);
      res.json(types);
    } catch (error) {
      console.error("Get biomarker types error:", error);
      res.status(500).json({ error: "Failed to fetch biomarker types" });
    }
  });

  app.post('/api/users/:userId/biomarkers', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { insertBiomarkerSchema } = await import('@shared/schema');
      const validatedData = insertBiomarkerSchema.parse({ ...req.body, userId });
      const biomarker = await storage.createBiomarker(validatedData);
      res.json(biomarker);
    } catch (error) {
      console.error("Create biomarker error:", error);
      res.status(500).json({ error: "Failed to create biomarker" });
    }
  });

  app.put('/api/users/:userId/biomarkers/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      const { insertBiomarkerSchema } = await import('@shared/schema');
      const validatedData = insertBiomarkerSchema.partial().parse(req.body);
      const biomarker = await storage.updateBiomarker(id, userId, validatedData);
      res.json(biomarker);
    } catch (error) {
      console.error("Update biomarker error:", error);
      res.status(500).json({ error: "Failed to update biomarker" });
    }
  });

  app.delete('/api/users/:userId/biomarkers/:id', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId, id } = req.params;
      await storage.deleteBiomarker(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete biomarker error:", error);
      res.status(500).json({ error: "Failed to delete biomarker" });
    }
  });

  app.post('/api/users/:userId/biomarkers/sync-whoop', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Check if WHOOP is connected
      const whoopToken = await storage.getWhoopToken(userId);
      if (!whoopToken) {
        return res.status(400).json({ error: "WHOOP not connected" });
      }

      // Get the latest 7 days of WHOOP data
      const recoveryData = await storage.getWhoopRecovery(userId, 7);
      const sleepData = await storage.getWhoopSleep(userId, 7);
      
      const { insertBiomarkerSchema } = await import('@shared/schema');
      let createdCount = 0;
      let updatedCount = 0;

      // Sync Recovery data (HRV, Resting Heart Rate, Recovery Score)
      for (const recovery of recoveryData) {
        const date = recovery.createdAt ? format(new Date(recovery.createdAt), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
        const measurementTime = recovery.createdAt ? format(new Date(recovery.createdAt), "HH:mm") : "08:00";

        // Sync HRV
        if (recovery.hrv !== null && recovery.hrv !== undefined) {
          const hrvData = insertBiomarkerSchema.parse({
            userId,
            type: "hrv",
            value: recovery.hrv,
            unit: "ms",
            date,
            measurementTime,
            context: "morning",
            notes: "Auto-synced from WHOOP",
          });
          const result = await storage.upsertBiomarker(hrvData);
          if (result.wasCreated) createdCount++;
          else updatedCount++;
        }

        // Sync Resting Heart Rate
        if (recovery.restingHeartRate !== null && recovery.restingHeartRate !== undefined) {
          const rhrData = insertBiomarkerSchema.parse({
            userId,
            type: "rhr",
            value: recovery.restingHeartRate,
            unit: "bpm",
            date,
            measurementTime,
            context: "morning",
            notes: "Auto-synced from WHOOP",
          });
          const result = await storage.upsertBiomarker(rhrData);
          if (result.wasCreated) createdCount++;
          else updatedCount++;
        }

        // Sync Recovery Score
        if (recovery.score !== null && recovery.score !== undefined) {
          const scoreData = insertBiomarkerSchema.parse({
            userId,
            type: "recovery_score",
            value: recovery.score,
            unit: "%",
            date,
            measurementTime,
            context: "morning",
            notes: "Auto-synced from WHOOP",
          });
          const result = await storage.upsertBiomarker(scoreData);
          if (result.wasCreated) createdCount++;
          else updatedCount++;
        }
      }

      // Sync Sleep data (Respiratory Rate)
      for (const sleep of sleepData) {
        const date = sleep.start ? format(new Date(sleep.start), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
        const measurementTime = sleep.start ? format(new Date(sleep.start), "HH:mm") : "08:00";

        if (sleep.respiratoryRate !== null && sleep.respiratoryRate !== undefined) {
          const respData = insertBiomarkerSchema.parse({
            userId,
            type: "respiratory_rate",
            value: sleep.respiratoryRate,
            unit: "bpm",
            date,
            measurementTime,
            context: "morning",
            notes: "Auto-synced from WHOOP",
          });
          const result = await storage.upsertBiomarker(respData);
          if (result.wasCreated) createdCount++;
          else updatedCount++;
        }
      }

      const totalSynced = createdCount + updatedCount;
      res.json({ 
        success: true, 
        synced: totalSynced,
        created: createdCount,
        updated: updatedCount,
        message: `Successfully synced ${totalSynced} biomarker entries (${createdCount} new, ${updatedCount} updated)`
      });
    } catch (error) {
      console.error("WHOOP biomarker sync error:", error);
      res.status(500).json({ error: "Failed to sync biomarkers from WHOOP" });
    }
  });

  // Terra Integration Routes
  app.get('/api/users/:userId/terra-user', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const terraUser = await storage.getTerraUser(userId);
      res.json(terraUser || { connected: false });
    } catch (error) {
      console.error("Get Terra user error:", error);
      res.status(500).json({ error: "Failed to get Terra user" });
    }
  });

  app.post('/api/users/:userId/terra-user', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { terraUserId, provider } = req.body;
      
      const terraUser = await storage.upsertTerraUser({
        userId,
        terraUserId,
        provider,
        lastWebhookAt: new Date(),
      });
      
      res.json(terraUser);
    } catch (error) {
      console.error("Upsert Terra user error:", error);
      res.status(500).json({ error: "Failed to connect Terra user" });
    }
  });

  app.delete('/api/users/:userId/terra-user', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      await storage.deleteTerraUser(userId);
      res.json({ success: true, connected: false });
    } catch (error) {
      console.error("Delete Terra user error:", error);
      res.status(500).json({ error: "Failed to disconnect Terra user" });
    }
  });

  app.get('/api/users/:userId/terra-data', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const { dataType, startDate, endDate } = req.query;
      
      const terraUser = await storage.getTerraUser(userId);
      if (!terraUser) {
        return res.json([]);
      }
      
      const data = await storage.getTerraData(
        terraUser.id,
        dataType as string | undefined,
        startDate as string | undefined,
        endDate as string | undefined
      );
      
      res.json(data);
    } catch (error) {
      console.error("Get Terra data error:", error);
      res.status(500).json({ error: "Failed to fetch Terra data" });
    }
  });

  app.post('/api/users/:userId/terra-data', requireAuth, validateUserAccess, async (req, res) => {
    try {
      const { userId } = req.params;
      const terraUser = await storage.getTerraUser(userId);
      
      if (!terraUser) {
        return res.status(404).json({ error: "Terra user not connected" });
      }
      
      const { dataType, date, data } = req.body;
      const terraData = await storage.createTerraData({
        terraUserId: terraUser.id,
        dataType,
        date,
        data,
      });
      
      res.json(terraData);
    } catch (error) {
      console.error("Create Terra data error:", error);
      res.status(500).json({ error: "Failed to create Terra data" });
    }
  });

  // Seed data endpoint (development only)
  app.post("/api/seed-data", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { seedAllData } = await import("./seed-data");
      const result = await seedAllData(req.user.id);
      
      res.json({ 
        success: true,
        message: "Data seeded successfully",
        trails: result.trails.length,
        recipes: result.recipes.length
      });
    } catch (error: any) {
      console.error("Seed error:", error);
      res.status(500).json({ error: error.message || "Failed to seed data" });
    }
  });

  // Terra API Webhook Routes
  app.post("/api/terra/webhook", async (req, res) => {
    try {
      console.log("Terra webhook received:", req.body);
      const { user, type, data } = req.body;
      
      if (!user || !type || !data) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const terraUser = await storage.getTerraUser(user.user_id);
      if (!terraUser) {
        console.log("Terra user not found:", user.user_id);
        return res.status(404).json({ error: "Terra user not found" });
      }
      
      switch (type) {
        case "heart_rate":
          if (data.heart_rate_data) {
            await storage.createTerraHeartRate({
              userId: terraUser.userId,
              terraUserId: terraUser.id,
              heartRateData: data.heart_rate_data.samples || [],
              avgHeartRate: data.heart_rate_data.summary?.avg_hr_bpm,
              maxHeartRate: data.heart_rate_data.summary?.max_hr_bpm,
              minHeartRate: data.heart_rate_data.summary?.min_hr_bpm,
              restingHeartRate: data.heart_rate_data.summary?.resting_hr_bpm,
              hrv: data.heart_rate_data.summary?.hrv_ms,
              startTime: new Date(data.metadata?.start_time || new Date()),
              endTime: data.metadata?.end_time ? new Date(data.metadata.end_time) : null,
              dataSource: user.provider,
            });
          }
          break;
          
        case "sleep":
          if (data.sleep_durations_data) {
            await storage.createTerraSleep({
              userId: terraUser.userId,
              terraUserId: terraUser.id,
              sleepDate: data.metadata?.start_time?.split('T')[0] || new Date().toISOString().split('T')[0],
              startTime: new Date(data.metadata?.start_time || new Date()),
              endTime: new Date(data.metadata?.end_time || new Date()),
              totalDuration: Math.round((data.sleep_durations_data.sleep?.duration_asleep_state_seconds || 0) / 60),
              awakeDuration: Math.round((data.sleep_durations_data.sleep?.duration_awake_state_seconds || 0) / 60),
              lightSleepDuration: Math.round((data.sleep_durations_data.sleep?.duration_light_sleep_state_seconds || 0) / 60),
              deepSleepDuration: Math.round((data.sleep_durations_data.sleep?.duration_deep_sleep_state_seconds || 0) / 60),
              remSleepDuration: Math.round((data.sleep_durations_data.sleep?.duration_REM_sleep_state_seconds || 0) / 60),
              sleepEfficiency: data.sleep_durations_data.sleep?.efficiency,
              sleepQuality: data.sleep_durations_data.score,
              avgHeartRate: data.heart_rate_data?.summary?.avg_hr_bpm,
              minHeartRate: data.heart_rate_data?.summary?.min_hr_bpm,
              avgHrv: data.heart_rate_data?.summary?.hrv_ms,
              respiratoryRate: data.respiration_data?.breaths_per_minute,
              sleepStages: data.sleep_durations_data.sleep_stages || [],
              temperature: data.temperature_data?.ambient_temperature_celsius,
              oxygenSaturation: data.oxygen_data?.saturation_percentage,
              dataSource: user.provider,
            });
          }
          break;
          
        case "glucose":
          if (data.glucose_data && data.glucose_data.samples) {
            for (const sample of data.glucose_data.samples) {
              await storage.createTerraGlucose({
                userId: terraUser.userId,
                terraUserId: terraUser.id,
                timestamp: new Date(sample.timestamp || new Date()),
                glucoseValue: sample.blood_glucose_mg_per_dL,
                glucoseMmol: sample.blood_glucose_mmol_per_L,
                trend: sample.trend,
                deviceType: user.provider,
                dataSource: user.provider,
              });
            }
          }
          break;
          
        case "activity":
        case "workout":
          if (data.distance_data || data.movement_data) {
            await storage.createTerraActivity({
              userId: terraUser.userId,
              terraUserId: terraUser.id,
              activityType: data.metadata?.name || data.metadata?.sport || 'unknown',
              startTime: new Date(data.metadata?.start_time || new Date()),
              endTime: data.metadata?.end_time ? new Date(data.metadata.end_time) : null,
              duration: data.metadata?.duration_seconds,
              distance: data.distance_data?.summary?.distance_meters,
              calories: data.calories_data?.total_burned_calories,
              avgPace: data.distance_data?.summary?.avg_pace_minutes_per_kilometer,
              avgSpeed: data.distance_data?.summary?.avg_speed_meters_per_second,
              avgHeartRate: data.heart_rate_data?.summary?.avg_hr_bpm,
              maxHeartRate: data.heart_rate_data?.summary?.max_hr_bpm,
              avgPower: data.power_data?.avg_watts,
              elevationGain: data.distance_data?.summary?.elevation_gain_meters,
              steps: data.distance_data?.summary?.steps,
              strain: data.metadata?.strain,
              route: data.position_data?.polyline || data.position_data?.samples,
              dataSource: user.provider,
              externalId: data.metadata?.id,
            });
          }
          break;
      }
      
      res.json({ success: true, message: "Webhook processed" });
    } catch (error) {
      console.error("Terra webhook error:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  // Get Terra Heart Rate Data
  app.get("/api/terra/heart-rate", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { startDate, endDate } = req.query;
      const heartRateData = await storage.getTerraHeartRateByUser(
        req.user.id,
        startDate as string,
        endDate as string
      );
      
      res.json(heartRateData);
    } catch (error) {
      console.error("Get heart rate error:", error);
      res.status(500).json({ error: "Failed to get heart rate data" });
    }
  });

  // Get Latest Heart Rate
  app.get("/api/terra/heart-rate/latest", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const latestHR = await storage.getLatestHeartRate(req.user.id);
      res.json(latestHR || null);
    } catch (error) {
      console.error("Get latest heart rate error:", error);
      res.status(500).json({ error: "Failed to get latest heart rate" });
    }
  });

  // Get Terra Sleep Data
  app.get("/api/terra/sleep", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { startDate, endDate } = req.query;
      const sleepData = await storage.getTerraSleepByUser(
        req.user.id,
        startDate as string,
        endDate as string
      );
      
      res.json(sleepData);
    } catch (error) {
      console.error("Get sleep data error:", error);
      res.status(500).json({ error: "Failed to get sleep data" });
    }
  });

  // Get Sleep Quality Trend
  app.get("/api/terra/sleep/quality-trend", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const days = parseInt(req.query.days as string) || 30;
      const trend = await storage.getSleepQualityTrend(req.user.id, days);
      
      res.json(trend);
    } catch (error) {
      console.error("Get sleep quality trend error:", error);
      res.status(500).json({ error: "Failed to get sleep quality trend" });
    }
  });

  // Get Terra Glucose Data
  app.get("/api/terra/glucose", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { startDate, endDate, hours } = req.query;
      
      let glucoseData;
      if (hours) {
        glucoseData = await storage.getTerraGlucoseRecent(req.user.id, parseInt(hours as string));
      } else {
        glucoseData = await storage.getTerraGlucoseByUser(
          req.user.id,
          startDate as string,
          endDate as string
        );
      }
      
      res.json(glucoseData);
    } catch (error) {
      console.error("Get glucose data error:", error);
      res.status(500).json({ error: "Failed to get glucose data" });
    }
  });

  // Get Glucose Trends
  app.get("/api/terra/glucose/trends", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ error: "startDate and endDate are required" });
      }
      
      const trends = await storage.getGlucoseTrends(
        req.user.id,
        startDate as string,
        endDate as string
      );
      
      res.json(trends);
    } catch (error) {
      console.error("Get glucose trends error:", error);
      res.status(500).json({ error: "Failed to get glucose trends" });
    }
  });

  // Get Terra Activity Data
  app.get("/api/terra/activity", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { startDate, endDate, type, limit } = req.query;
      
      let activityData;
      if (type) {
        activityData = await storage.getTerraActivityByType(
          req.user.id,
          type as string,
          limit ? parseInt(limit as string) : undefined
        );
      } else {
        activityData = await storage.getTerraActivityByUser(
          req.user.id,
          startDate as string,
          endDate as string
        );
      }
      
      res.json(activityData);
    } catch (error) {
      console.error("Get activity data error:", error);
      res.status(500).json({ error: "Failed to get activity data" });
    }
  });

  // Crypto / Token System Routes (all protected with authentication)
  app.get('/api/crypto/info', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { solanaService } = await import('./solana');
      const tokenInfo = solanaService.getTokenInfo();
      res.json(tokenInfo);
    } catch (error) {
      console.error("Get token info error:", error);
      res.status(500).json({ error: "Failed to get token info" });
    }
  });

  app.get('/api/crypto/balance/:userId', requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const { rewardService } = await import('./reward-service');
      const balance = await rewardService.getUserBalance(userId);
      res.json(balance);
    } catch (error) {
      console.error("Get balance error:", error);
      res.status(500).json({ error: "Failed to get balance" });
    }
  });

  app.get('/api/crypto/stats/:userId', requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const { rewardService } = await import('./reward-service');
      const stats = await rewardService.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  app.get('/api/crypto/transactions/:userId', requireAuth, validateUserAccess, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const { rewardService } = await import('./reward-service');
      const transactions = await rewardService.getUserTransactions(userId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Get transactions error:", error);
      res.status(500).json({ error: "Failed to get transactions" });
    }
  });

  app.post('/api/crypto/reward', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { activityType, metadata, multiplier } = req.body;

      if (!activityType) {
        return res.status(400).json({ error: "Activity type is required" });
      }

      const { rewardService } = await import('./reward-service');
      // Only allow authenticated user to reward themselves (not arbitrary users)
      const result = await rewardService.rewardUser({
        userId: req.user.id,
        activityType,
        metadata,
        multiplier,
      });

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json(result);
    } catch (error) {
      console.error("Reward user error:", error);
      res.status(500).json({ error: "Failed to reward user" });
    }
  });

  app.post('/api/crypto/spend', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { amount, reason, metadata } = req.body;

      if (!amount || !reason) {
        return res.status(400).json({ error: "Amount and reason are required" });
      }

      const { rewardService } = await import('./reward-service');
      // Only allow authenticated user to spend their own tokens
      const result = await rewardService.spendTokens(
        req.user.id,
        amount,
        reason,
        metadata
      );

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json(result);
    } catch (error) {
      console.error("Spend tokens error:", error);
      res.status(500).json({ error: "Failed to spend tokens" });
    }
  });

  app.get('/api/crypto/rewards', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rewards = await storage.getRewardConfigs();
      res.json(rewards);
    } catch (error) {
      console.error("Get reward configs error:", error);
      res.status(500).json({ error: "Failed to get reward configurations" });
    }
  });

  app.post('/api/crypto/wallet/register', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { walletAddress, walletType } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      // Check if wallet is already registered to another user
      const existingWallet = await storage.getExternalWalletByAddress(walletAddress);
      if (existingWallet && existingWallet.userId !== req.user.id) {
        return res.status(400).json({ error: "This wallet is already registered to another user" });
      }

      // Check if user already has a wallet registered
      const userWallet = await storage.getExternalWallet(req.user.id);
      if (userWallet) {
        // Update existing wallet
        const updated = await storage.updateExternalWallet(req.user.id, {
          walletAddress,
          walletType: walletType || userWallet.walletType,
          isVerified: true,
        });
        return res.json({
          success: true,
          wallet: updated,
          message: "Wallet updated successfully",
        });
      } else {
        // Create new wallet
        const created = await storage.createExternalWallet({
          userId: req.user.id,
          walletAddress,
          walletType: walletType || 'phantom',
          isVerified: true,
        });
        return res.json({
          success: true,
          wallet: created,
          message: "Wallet registered successfully",
        });
      }
    } catch (error) {
      console.error("Register wallet error:", error);
      const message = error instanceof Error ? error.message : "Failed to register wallet";
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/crypto/wallet/status', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const wallet = await storage.getExternalWallet(req.user.id);
      res.json({
        registered: !!wallet,
        wallet: wallet || null,
      });
    } catch (error) {
      console.error("Get wallet status error:", error);
      res.status(500).json({ error: "Failed to get wallet status" });
    }
  });

  app.post('/api/crypto/withdraw', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { destinationWallet, amount } = req.body;

      if (!destinationWallet || !amount) {
        return res.status(400).json({ error: "Destination wallet and amount are required" });
      }

      if (amount <= 0) {
        return res.status(400).json({ error: "Amount must be greater than 0" });
      }

      // Verify the wallet is registered to this user
      const registeredWallet = await storage.getExternalWallet(req.user.id);
      if (!registeredWallet || registeredWallet.walletAddress !== destinationWallet) {
        return res.status(403).json({ error: "Wallet not registered or doesn't match your registered wallet" });
      }

      const { solanaService } = await import('./solana');
      const result = await solanaService.withdrawToExternalWallet(
        req.user.id,
        destinationWallet,
        amount
      );

      res.json({
        success: true,
        signature: result.signature,
        newBalance: solanaService.formatTokenAmount(result.newBalance),
        message: `Successfully withdrew ${amount} tokens to ${destinationWallet.slice(0, 8)}...${destinationWallet.slice(-8)}`,
      });
    } catch (error) {
      console.error("Withdraw tokens error:", error);
      const message = error instanceof Error ? error.message : "Failed to withdraw tokens";
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/crypto/deposit', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { transactionSignature } = req.body;

      if (!transactionSignature) {
        return res.status(400).json({ error: "Transaction signature is required" });
      }

      // Check if user has a registered wallet
      const registeredWallet = await storage.getExternalWallet(req.user.id);
      if (!registeredWallet) {
        return res.status(403).json({ error: "No wallet registered. Please connect and register your wallet first." });
      }

      // Check if this transaction has already been processed (prevent replay attacks)
      const existingDeposit = await storage.getProcessedDeposit(transactionSignature);
      if (existingDeposit) {
        return res.status(400).json({ error: "This transaction has already been processed" });
      }

      const { solanaService } = await import('./solana');
      const result = await solanaService.verifyAndDepositFromExternalWallet(
        req.user.id,
        registeredWallet.walletAddress,
        transactionSignature
      );

      if (!result.verified) {
        return res.status(400).json({ error: "Transaction could not be verified or doesn't match your registered wallet" });
      }

      // Record this transaction as processed to prevent replay attacks
      await storage.createProcessedDeposit({
        userId: req.user.id,
        transactionSignature,
        amount: result.amount,
        fromWallet: registeredWallet.walletAddress,
        toWallet: result.toWallet || 'platform',
      });

      res.json({
        success: true,
        verified: result.verified,
        amount: solanaService.formatTokenAmount(result.amount),
        newBalance: solanaService.formatTokenAmount(result.newBalance),
        message: `Successfully deposited ${solanaService.formatTokenAmount(result.amount)} tokens`,
      });
    } catch (error) {
      console.error("Deposit tokens error:", error);
      const message = error instanceof Error ? error.message : "Failed to deposit tokens";
      res.status(500).json({ error: message });
    }
  });

  // Marketplace / Token Redemption Routes
  app.get('/api/marketplace/categories', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { REWARD_CATEGORIES } = await import('./marketplace-service');
      res.json(REWARD_CATEGORIES);
    } catch (error) {
      console.error("Get categories error:", error);
      res.status(500).json({ error: "Failed to get categories" });
    }
  });

  app.get('/api/marketplace/items', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { category, featured } = req.query;
      const { getAllRewardItems } = await import('./marketplace-service');
      
      const items = await getAllRewardItems({
        category: category as string | undefined,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      });
      
      res.json(items);
    } catch (error) {
      console.error("Get marketplace items error:", error);
      res.status(500).json({ error: "Failed to get marketplace items" });
    }
  });

  app.get('/api/marketplace/items/:itemId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { itemId } = req.params;
      const { getRewardItemById } = await import('./marketplace-service');
      
      const item = await getRewardItemById(itemId);
      
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Get marketplace item error:", error);
      res.status(500).json({ error: "Failed to get marketplace item" });
    }
  });

  app.post('/api/marketplace/redeem', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { itemId } = req.body;

      if (!itemId) {
        return res.status(400).json({ error: "Item ID is required" });
      }

      const { redeemRewardItem } = await import('./marketplace-service');
      const result = await redeemRewardItem(req.user.id, itemId);

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.json(result);
    } catch (error) {
      console.error("Redeem item error:", error);
      res.status(500).json({ error: "Failed to redeem item" });
    }
  });

  app.get('/api/marketplace/redemptions', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { getUserRedemptions } = await import('./marketplace-service');
      const redemptions = await getUserRedemptions(req.user.id);
      
      res.json(redemptions);
    } catch (error) {
      console.error("Get redemptions error:", error);
      res.status(500).json({ error: "Failed to get redemptions" });
    }
  });

  // Social Features - User Follows
  app.post('/api/users/:userId/follow', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      if (!req.user || userId === req.user.id) {
        return res.status(400).json({ error: "Invalid follow request" });
      }
      const follow = await storage.followUser(req.user.id, userId);
      res.status(201).json(follow);
    } catch (error) {
      console.error("Follow user error:", error);
      res.status(500).json({ error: "Failed to follow user" });
    }
  });

  app.delete('/api/users/:userId/follow', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      await storage.unfollowUser(req.user.id, userId);
      res.status(204).send();
    } catch (error) {
      console.error("Unfollow user error:", error);
      res.status(500).json({ error: "Failed to unfollow user" });
    }
  });

  app.get('/api/users/:userId/followers', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const followers = await storage.getFollowers(userId);
      res.json(followers);
    } catch (error) {
      console.error("Get followers error:", error);
      res.status(500).json({ error: "Failed to get followers" });
    }
  });

  app.get('/api/users/:userId/following', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      console.error("Get following error:", error);
      res.status(500).json({ error: "Failed to get following" });
    }
  });

  app.get('/api/users/:userId/is-following', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const isFollowing = await storage.isFollowing(req.user.id, userId);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Check follow status error:", error);
      res.status(500).json({ error: "Failed to check follow status" });
    }
  });

  // Activity Feed
  app.post('/api/activity-posts', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const post = await storage.createActivityPost({
        userId: req.user.id,
        ...req.body
      });
      res.status(201).json(post);
    } catch (error) {
      console.error("Create activity post error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.get('/api/activity-feed', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const feed = await storage.getActivityFeed(req.user.id, limit, offset);
      res.json(feed);
    } catch (error) {
      console.error("Get activity feed error:", error);
      res.status(500).json({ error: "Failed to get feed" });
    }
  });

  app.get('/api/users/:userId/posts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const posts = await storage.getUserPosts(userId, limit);
      res.json(posts);
    } catch (error) {
      console.error("Get user posts error:", error);
      res.status(500).json({ error: "Failed to get posts" });
    }
  });

  app.delete('/api/activity-posts/:postId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { postId } = req.params;
      await storage.deleteActivityPost(postId, req.user.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete post error:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // Post Reactions
  app.post('/api/posts/:postId/reactions', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { postId } = req.params;
      const { reactionType } = req.body;
      const reaction = await storage.addPostReaction(postId, req.user.id, reactionType);
      res.status(201).json(reaction);
    } catch (error) {
      console.error("Add reaction error:", error);
      res.status(500).json({ error: "Failed to add reaction" });
    }
  });

  app.delete('/api/posts/:postId/reactions', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { postId } = req.params;
      await storage.removePostReaction(postId, req.user.id);
      res.status(204).send();
    } catch (error) {
      console.error("Remove reaction error:", error);
      res.status(500).json({ error: "Failed to remove reaction" });
    }
  });

  app.get('/api/posts/:postId/reactions', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      const reactions = await storage.getPostReactions(postId);
      res.json(reactions);
    } catch (error) {
      console.error("Get reactions error:", error);
      res.status(500).json({ error: "Failed to get reactions" });
    }
  });

  // Post Comments
  app.post('/api/posts/:postId/comments', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { postId } = req.params;
      const comment = await storage.addPostComment({
        postId,
        userId: req.user.id,
        ...req.body
      });
      res.status(201).json(comment);
    } catch (error) {
      console.error("Add comment error:", error);
      res.status(500).json({ error: "Failed to add comment" });
    }
  });

  app.get('/api/posts/:postId/comments', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      const comments = await storage.getPostComments(postId);
      res.json(comments);
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ error: "Failed to get comments" });
    }
  });

  app.delete('/api/comments/:commentId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { commentId } = req.params;
      await storage.deletePostComment(commentId, req.user.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete comment error:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // Recipe Reviews & Favorites
  app.post('/api/recipes/:recipeId/reviews', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { recipeId } = req.params;
      const review = await storage.addRecipeReview({
        recipeId,
        userId: req.user.id,
        ...req.body
      });
      res.status(201).json(review);
    } catch (error) {
      console.error("Add review error:", error);
      res.status(500).json({ error: "Failed to add review" });
    }
  });

  app.get('/api/recipes/:recipeId/reviews', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { recipeId } = req.params;
      const reviews = await storage.getRecipeReviews(recipeId);
      res.json(reviews);
    } catch (error) {
      console.error("Get reviews error:", error);
      res.status(500).json({ error: "Failed to get reviews" });
    }
  });

  app.get('/api/recipes/:recipeId/rating', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { recipeId } = req.params;
      const avgRating = await storage.getRecipeAverageRating(recipeId);
      res.json({ avgRating });
    } catch (error) {
      console.error("Get rating error:", error);
      res.status(500).json({ error: "Failed to get rating" });
    }
  });

  app.post('/api/recipes/:recipeId/favorite', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { recipeId } = req.params;
      const favorite = await storage.addRecipeFavorite(req.user.id, recipeId);
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Add favorite error:", error);
      res.status(500).json({ error: "Failed to add favorite" });
    }
  });

  app.delete('/api/recipes/:recipeId/favorite', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { recipeId } = req.params;
      await storage.removeRecipeFavorite(req.user.id, recipeId);
      res.status(204).send();
    } catch (error) {
      console.error("Remove favorite error:", error);
      res.status(500).json({ error: "Failed to remove favorite" });
    }
  });

  // User Blocking & Safety
  app.post('/api/users/:userId/block', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      const { reason } = req.body;
      
      if (userId === req.user.id) {
        return res.status(400).json({ error: "Cannot block yourself" });
      }
      
      const blocked = await storage.blockUser(req.user.id, userId, reason);
      res.status(201).json(blocked);
    } catch (error) {
      console.error("Block user error:", error);
      res.status(500).json({ error: "Failed to block user" });
    }
  });

  app.delete('/api/users/:userId/block', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      await storage.unblockUser(req.user.id, userId);
      res.status(204).send();
    } catch (error) {
      console.error("Unblock user error:", error);
      res.status(500).json({ error: "Failed to unblock user" });
    }
  });

  app.get('/api/blocked-users', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const blocked = await storage.getBlockedUsers(req.user.id);
      res.json(blocked);
    } catch (error) {
      console.error("Get blocked users error:", error);
      res.status(500).json({ error: "Failed to get blocked users" });
    }
  });

  // Content Reporting
  app.post('/api/reports', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const validationResult = insertContentReportSchema.safeParse({
        reporterId: req.user.id,
        ...req.body
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ error: "Invalid report data", details: validationResult.error });
      }
      
      const report = await storage.reportContent(validationResult.data);
      res.status(201).json(report);
    } catch (error) {
      console.error("Report content error:", error);
      res.status(500).json({ error: "Failed to report content" });
    }
  });

  app.get('/api/reports', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { status } = req.query;
      const reports = await storage.getReports(status as string | undefined);
      res.json(reports);
    } catch (error) {
      console.error("Get reports error:", error);
      res.status(500).json({ error: "Failed to get reports" });
    }
  });

  // Bug Reports
  app.post('/api/bug-reports', async (req: AuthRequest, res) => {
    try {
      const validationResult = insertBugReportSchema.safeParse({
        userId: req.user?.id || null,
        ...req.body
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ error: "Invalid bug report data", details: validationResult.error });
      }
      
      const bugReport = await storage.createBugReport(validationResult.data);
      
      // TODO: Send email notification to newyice@gmail.com
      // Email integration requires setting up SendGrid, Mailgun, or SMTP (see replit.md)
      
      res.status(201).json(bugReport);
    } catch (error) {
      console.error("Create bug report error:", error);
      res.status(500).json({ error: "Failed to create bug report" });
    }
  });

  app.get('/api/bug-reports', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { status } = req.query;
      const bugReports = await storage.getBugReports(undefined, status as string | undefined);
      res.json(bugReports);
    } catch (error) {
      console.error("Get bug reports error:", error);
      res.status(500).json({ error: "Failed to get bug reports" });
    }
  });

  app.get('/api/users/me/favorite-recipes', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const favorites = await storage.getUserFavoriteRecipes(req.user.id);
      res.json(favorites);
    } catch (error) {
      console.error("Get favorites error:", error);
      res.status(500).json({ error: "Failed to get favorites" });
    }
  });

  // Crew Messages
  app.post('/api/crews/:crewId/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { crewId } = req.params;
      
      const isMember = await storage.isCrewMember(crewId, req.user.id);
      if (!isMember) {
        return res.status(403).json({ error: "Not a crew member" });
      }
      
      const message = await storage.sendCrewMessage({
        crewId,
        userId: req.user.id,
        ...req.body
      });
      res.status(201).json(message);
    } catch (error) {
      console.error("Send message error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.get('/api/crews/:crewId/messages', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { crewId } = req.params;
      
      const isMember = await storage.isCrewMember(crewId, req.user.id);
      if (!isMember) {
        return res.status(403).json({ error: "Not a crew member" });
      }
      
      const limit = parseInt(req.query.limit as string) || 50;
      const messages = await storage.getCrewMessages(crewId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  // Crew Invitations
  app.post('/api/crews/:crewId/invitations', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { crewId } = req.params;
      const { invitedUserId } = req.body;
      
      const isMember = await storage.isCrewMember(crewId, req.user.id);
      if (!isMember) {
        return res.status(403).json({ error: "Only crew members can invite others" });
      }
      
      const invitation = await storage.sendCrewInvitation({
        crewId,
        invitedUserId,
        inviterId: req.user.id
      });
      res.status(201).json(invitation);
    } catch (error) {
      console.error("Send invitation error:", error);
      res.status(500).json({ error: "Failed to send invitation" });
    }
  });

  app.get('/api/crew-invitations', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const invitations = await storage.getUserCrewInvitations(req.user.id);
      res.json(invitations);
    } catch (error) {
      console.error("Get invitations error:", error);
      res.status(500).json({ error: "Failed to get invitations" });
    }
  });

  app.post('/api/crew-invitations/:invitationId/accept', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { invitationId } = req.params;
      
      const invitations = await storage.getUserCrewInvitations(req.user.id);
      const invitation = invitations.find((inv: any) => inv.invitation.id === invitationId);
      
      if (!invitation) {
        return res.status(403).json({ error: "Invitation not found or not for you" });
      }
      
      const result = await storage.acceptCrewInvitation(invitationId);
      
      await storage.createCrewMember({
        crewId: invitation.invitation.crewId,
        userId: req.user.id,
        role: 'member'
      });
      
      res.json(result);
    } catch (error) {
      console.error("Accept invitation error:", error);
      res.status(500).json({ error: "Failed to accept invitation" });
    }
  });

  app.post('/api/crew-invitations/:invitationId/decline', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { invitationId } = req.params;
      
      const invitations = await storage.getUserCrewInvitations(req.user.id);
      const invitation = invitations.find((inv: any) => inv.invitation.id === invitationId);
      
      if (!invitation) {
        return res.status(403).json({ error: "Invitation not found or not for you" });
      }
      
      await storage.declineCrewInvitation(invitationId);
      res.status(204).send();
    } catch (error) {
      console.error("Decline invitation error:", error);
      res.status(500).json({ error: "Failed to decline invitation" });
    }
  });

  // Crew Events
  app.post('/api/crews/:crewId/events', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { crewId } = req.params;
      
      const isMember = await storage.isCrewMember(crewId, req.user.id);
      if (!isMember) {
        return res.status(403).json({ error: "Only crew members can create events" });
      }
      
      const event = await storage.createCrewEvent({
        crewId,
        createdBy: req.user.id,
        ...req.body
      });
      res.status(201).json(event);
    } catch (error) {
      console.error("Create event error:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.get('/api/crews/:crewId/events', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { crewId } = req.params;
      
      const isMember = await storage.isCrewMember(crewId, req.user.id);
      if (!isMember) {
        return res.status(403).json({ error: "Not a crew member" });
      }
      
      const events = await storage.getCrewEvents(crewId);
      res.json(events);
    } catch (error) {
      console.error("Get events error:", error);
      res.status(500).json({ error: "Failed to get events" });
    }
  });

  app.post('/api/crew-events/:eventId/rsvp', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { eventId } = req.params;
      const { status } = req.body;
      const attendee = await storage.rsvpCrewEvent(eventId, req.user.id, status);
      res.json(attendee);
    } catch (error) {
      console.error("RSVP event error:", error);
      res.status(500).json({ error: "Failed to RSVP event" });
    }
  });

  app.get('/api/crew-events/:eventId/attendees', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { eventId } = req.params;
      const attendees = await storage.getEventAttendees(eventId);
      res.json(attendees);
    } catch (error) {
      console.error("Get attendees error:", error);
      res.status(500).json({ error: "Failed to get attendees" });
    }
  });

  // Recipe Collections
  app.post('/api/recipe-collections', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const collection = await storage.createRecipeCollection({
        userId: req.user.id,
        ...req.body
      });
      res.status(201).json(collection);
    } catch (error) {
      console.error("Create collection error:", error);
      res.status(500).json({ error: "Failed to create collection" });
    }
  });

  app.get('/api/recipe-collections', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const collections = await storage.getUserRecipeCollections(req.user.id);
      res.json(collections);
    } catch (error) {
      console.error("Get collections error:", error);
      res.status(500).json({ error: "Failed to get collections" });
    }
  });

  app.post('/api/recipe-collections/:collectionId/recipes/:recipeId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { collectionId, recipeId } = req.params;
      
      const isOwner = await storage.isCollectionOwner(collectionId, req.user.id);
      if (!isOwner) {
        return res.status(403).json({ error: "Collection not found or not owned by you" });
      }
      
      const item = await storage.addRecipeToCollection(collectionId, recipeId);
      res.status(201).json(item);
    } catch (error) {
      console.error("Add to collection error:", error);
      res.status(500).json({ error: "Failed to add to collection" });
    }
  });

  app.delete('/api/recipe-collections/:collectionId/recipes/:recipeId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { collectionId, recipeId } = req.params;
      
      const isOwner = await storage.isCollectionOwner(collectionId, req.user.id);
      if (!isOwner) {
        return res.status(403).json({ error: "Collection not found or not owned by you" });
      }
      
      await storage.removeRecipeFromCollection(collectionId, recipeId);
      res.status(204).send();
    } catch (error) {
      console.error("Remove from collection error:", error);
      res.status(500).json({ error: "Failed to remove from collection" });
    }
  });

  app.get('/api/recipe-collections/:collectionId/recipes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { collectionId} = req.params;
      const recipes = await storage.getCollectionRecipes(collectionId);
      res.json(recipes);
    } catch (error) {
      console.error("Get collection recipes error:", error);
      res.status(500).json({ error: "Failed to get collection recipes" });
    }
  });

  // ===== COACH-CLIENT SYSTEM ROUTES =====

  // Coaches
  app.post('/api/coaches', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertCoachSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const coach = await storage.createCoach(validated);
      res.status(201).json(coach);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Create coach error:", error);
      res.status(500).json({ error: "Failed to create coach profile" });
    }
  });

  app.get('/api/coaches/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(404).json({ error: "Coach profile not found" });
      }
      res.json(coach);
    } catch (error) {
      console.error("Get coach error:", error);
      res.status(500).json({ error: "Failed to get coach profile" });
    }
  });

  app.patch('/api/coaches/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(404).json({ error: "Coach profile not found" });
      }
      
      // Validate request body using partial schema
      const updateSchema = insertCoachSchema.partial().omit({ userId: true });
      const validated = updateSchema.parse(req.body);
      
      const updated = await storage.updateCoach(coach.id, validated);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Update coach error:", error);
      res.status(500).json({ error: "Failed to update coach profile" });
    }
  });

  app.get('/api/coaches', async (req, res) => {
    try {
      const coaches = await storage.getAllCoaches();
      res.json(coaches);
    } catch (error) {
      console.error("Get all coaches error:", error);
      res.status(500).json({ error: "Failed to get coaches" });
    }
  });

  app.patch('/api/coaches/:coachId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { coachId } = req.params;
      const coach = await storage.getCoach(coachId);
      if (!coach || coach.userId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }
      const updated = await storage.updateCoach(coachId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update coach error:", error);
      res.status(500).json({ error: "Failed to update coach profile" });
    }
  });

  // Coach-Client Relationships
  app.post('/api/coaches/clients', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      
      // Handle email lookup if clientEmail is provided instead of clientId
      let clientId = req.body.clientId;
      if (req.body.clientEmail && !clientId) {
        const client = await storage.getUserByEmail(req.body.clientEmail);
        if (!client) {
          return res.status(404).json({ error: "User with this email not found" });
        }
        clientId = client.id;
      }
      
      if (!clientId) {
        return res.status(400).json({ error: "Client ID or email is required" });
      }
      
      // Create/update client profile if provided
      if (req.body.clientProfile) {
        const existingProfile = await storage.getClientProfile(clientId);
        if (existingProfile) {
          await storage.updateClientProfile(clientId, req.body.clientProfile);
        } else {
          await storage.createClientProfile({
            userId: clientId,
            ...req.body.clientProfile
          });
        }
      }
      
      const validated = insertCoachClientRelationshipSchema.parse({
        clientId,
        startDate: req.body.startDate,
        notes: req.body.notes,
        coachId: coach.id
      });
      const relationship = await storage.addClient(validated);
      res.status(201).json(relationship);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Add client error:", error);
      res.status(500).json({ error: "Failed to add client" });
    }
  });

  app.get('/api/coaches/clients', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      const clients = await storage.getCoachClients(coach.id);
      res.json(clients);
    } catch (error) {
      console.error("Get clients error:", error);
      res.status(500).json({ error: "Failed to get clients" });
    }
  });

  app.get('/api/clients/coach', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coachInfo = await storage.getClientCoach(req.user.id);
      res.json(coachInfo || null);
    } catch (error) {
      console.error("Get client coach error:", error);
      res.status(500).json({ error: "Failed to get coach info" });
    }
  });

  app.patch('/api/coaches/clients/:relationshipId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      const { relationshipId } = req.params;
      const updated = await storage.updateClientRelationship(relationshipId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update client relationship error:", error);
      res.status(500).json({ error: "Failed to update client relationship" });
    }
  });

  app.delete('/api/coaches/clients/:relationshipId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      const { relationshipId } = req.params;
      await storage.removeClient(relationshipId);
      res.status(204).send();
    } catch (error) {
      console.error("Remove client error:", error);
      res.status(500).json({ error: "Failed to remove client" });
    }
  });

  // Client Profiles
  app.post('/api/client-profiles', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertClientProfileSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const profile = await storage.createClientProfile(validated);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Create client profile error:", error);
      res.status(500).json({ error: "Failed to create client profile" });
    }
  });

  app.get('/api/client-profiles/:userId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      
      // Check authorization: must be the client themselves or their coach
      if (userId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach) {
          return res.status(403).json({ error: "Not authorized" });
        }
        const clients = await storage.getCoachClients(coach.id);
        const isMyClient = clients.some(c => c.user?.id === userId);
        if (!isMyClient) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }
      
      const profile = await storage.getClientProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Get client profile error:", error);
      res.status(500).json({ error: "Failed to get client profile" });
    }
  });

  app.patch('/api/client-profiles/:userId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      
      // Only the client themselves can update their profile
      if (userId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      const updated = await storage.updateClientProfile(userId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update client profile error:", error);
      res.status(500).json({ error: "Failed to update client profile" });
    }
  });

  // Body Metrics History
  app.post('/api/body-metrics', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId, ...metricsData } = req.body;
      
      // Check authorization: must be the user themselves or their coach
      let recordedBy = req.user.id;
      if (userId && userId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach) {
          return res.status(403).json({ error: "Not authorized" });
        }
        const clients = await storage.getCoachClients(coach.id);
        const isMyClient = clients.some(c => c.user?.id === userId);
        if (!isMyClient) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }
      
      const metrics = await storage.addBodyMetrics({
        userId: userId || req.user.id,
        recordedBy,
        ...metricsData
      });
      res.status(201).json(metrics);
    } catch (error) {
      console.error("Add body metrics error:", error);
      res.status(500).json({ error: "Failed to add body metrics" });
    }
  });

  app.get('/api/body-metrics/:userId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      const { limit } = req.query;
      
      // Check authorization
      if (userId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach) {
          return res.status(403).json({ error: "Not authorized" });
        }
        const clients = await storage.getCoachClients(coach.id);
        const isMyClient = clients.some(c => c.user?.id === userId);
        if (!isMyClient) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }
      
      const history = await storage.getClientBodyMetricsHistory(userId, limit ? parseInt(limit as string) : 50);
      res.json(history);
    } catch (error) {
      console.error("Get body metrics history error:", error);
      res.status(500).json({ error: "Failed to get body metrics history" });
    }
  });

  app.get('/api/body-metrics/:userId/comparison', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      const { startDate, endDate } = req.query;
      
      // Check authorization
      if (userId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach) {
          return res.status(403).json({ error: "Not authorized" });
        }
        const clients = await storage.getCoachClients(coach.id);
        const isMyClient = clients.some(c => c.user?.id === userId);
        if (!isMyClient) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }
      
      const comparison = await storage.getBodyMetricsComparison(
        userId,
        startDate as string,
        endDate as string
      );
      res.json(comparison);
    } catch (error) {
      console.error("Get body metrics comparison error:", error);
      res.status(500).json({ error: "Failed to get body metrics comparison" });
    }
  });

  // Client Experience Logs
  app.post('/api/experience-logs', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validated = insertClientExperienceLogSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const log = await storage.createExperienceLog(validated);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      console.error("Create experience log error:", error);
      res.status(500).json({ error: "Failed to create experience log" });
    }
  });

  app.get('/api/experience-logs/:userId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { userId } = req.params;
      const { limit } = req.query;
      
      // Check authorization
      if (userId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach) {
          return res.status(403).json({ error: "Not authorized" });
        }
        const clients = await storage.getCoachClients(coach.id);
        const isMyClient = clients.some(c => c.user?.id === userId);
        if (!isMyClient) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }
      
      const logs = await storage.getClientExperienceLogs(userId, limit ? parseInt(limit as string) : 50);
      res.json(logs);
    } catch (error) {
      console.error("Get experience logs error:", error);
      res.status(500).json({ error: "Failed to get experience logs" });
    }
  });

  app.patch('/api/experience-logs/:logId', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { logId } = req.params;
      const log = await storage.getExperienceLog(logId);
      
      if (!log) {
        return res.status(404).json({ error: "Log not found" });
      }
      
      // Only the client can update their own log
      if (log.userId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      const updated = await storage.updateExperienceLog(logId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update experience log error:", error);
      res.status(500).json({ error: "Failed to update experience log" });
    }
  });

  app.post('/api/experience-logs/:logId/coach-feedback', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      
      const { logId } = req.params;
      const { feedback } = req.body;
      
      const log = await storage.getExperienceLog(logId);
      if (!log) {
        return res.status(404).json({ error: "Log not found" });
      }
      
      // Verify this is the coach's client
      const clients = await storage.getCoachClients(coach.id);
      const isMyClient = clients.some(c => c.user?.id === log.userId);
      if (!isMyClient) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      const updated = await storage.addCoachFeedback(logId, coach.id, feedback);
      res.json(updated);
    } catch (error) {
      console.error("Add coach feedback error:", error);
      res.status(500).json({ error: "Failed to add coach feedback" });
    }
  });

  app.get('/api/coaches/experience-logs/unreviewed', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }
      
      const logs = await storage.getUnreviewedExperienceLogs(coach.id);
      res.json(logs);
    } catch (error) {
      console.error("Get unreviewed logs error:", error);
      res.status(500).json({ error: "Failed to get unreviewed logs" });
    }
  });

  // ===== CLIENT CHECK-IN ROUTES =====

  // Create a new check-in (coach creates for client)
  app.post('/api/check-ins', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Only coaches can create check-ins" });
      }

      const validatedData = insertClientCheckInSchema.parse(req.body);
      
      // Verify this is the coach's client
      const clients = await storage.getCoachClients(coach.id);
      const isMyClient = clients.some(c => c.user?.id === validatedData.clientId);
      if (!isMyClient) {
        return res.status(403).json({ error: "Not authorized for this client" });
      }

      const checkIn = await storage.createCheckIn(validatedData);
      res.json(checkIn);
    } catch (error) {
      console.error("Create check-in error:", error);
      res.status(500).json({ error: "Failed to create check-in" });
    }
  });

  // Get check-ins for current user (client)
  app.get('/api/check-ins', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const checkIns = await storage.getClientCheckIns(req.user.id);
      res.json(checkIns);
    } catch (error) {
      console.error("Get check-ins error:", error);
      res.status(500).json({ error: "Failed to get check-ins" });
    }
  });

  // Get pending check-ins for coach to review
  app.get('/api/check-ins/pending', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }

      const checkIns = await storage.getCoachPendingCheckIns(coach.id);
      res.json(checkIns);
    } catch (error) {
      console.error("Get pending check-ins error:", error);
      res.status(500).json({ error: "Failed to get pending check-ins" });
    }
  });

  // Get a specific check-in
  app.get('/api/check-ins/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const checkIn = await storage.getCheckIn(req.params.id);
      if (!checkIn) {
        return res.status(404).json({ error: "Check-in not found" });
      }

      // Verify access (must be client or coach)
      if (checkIn.clientId !== req.user.id) {
        const coach = await storage.getCoachByUserId(req.user.id);
        if (!coach || checkIn.coachId !== coach.id) {
          return res.status(403).json({ error: "Not authorized" });
        }
      }

      res.json(checkIn);
    } catch (error) {
      console.error("Get check-in error:", error);
      res.status(500).json({ error: "Failed to get check-in" });
    }
  });

  // Submit a check-in (client completes the form)
  app.put('/api/check-ins/:id/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const checkIn = await storage.getCheckIn(req.params.id);
      if (!checkIn) {
        return res.status(404).json({ error: "Check-in not found" });
      }

      if (checkIn.clientId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const validatedData = insertClientCheckInSchema.partial().parse(req.body);
      const updated = await storage.submitCheckIn(req.params.id, req.user.id, validatedData);
      
      res.json(updated);
    } catch (error) {
      console.error("Submit check-in error:", error);
      res.status(500).json({ error: "Failed to submit check-in" });
    }
  });

  // Review a check-in (coach adds feedback)
  app.put('/api/check-ins/:id/review', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const coach = await storage.getCoachByUserId(req.user.id);
      if (!coach) {
        return res.status(403).json({ error: "Not a coach" });
      }

      const checkIn = await storage.getCheckIn(req.params.id);
      if (!checkIn) {
        return res.status(404).json({ error: "Check-in not found" });
      }

      if (checkIn.coachId !== coach.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const { coachFeedback, coachNotesPrivate } = req.body;
      const updated = await storage.reviewCheckIn(req.params.id, coach.id, coachFeedback, coachNotesPrivate);
      
      res.json(updated);
    } catch (error) {
      console.error("Review check-in error:", error);
      res.status(500).json({ error: "Failed to review check-in" });
    }
  });

  // Setup push notification routes
  setupPushNotificationRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}
