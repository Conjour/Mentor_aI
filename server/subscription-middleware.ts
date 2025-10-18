import type { Response, NextFunction } from "express";
import { storage } from "./storage";
import type { AuthRequest } from "./auth";

export const PREMIUM_FEATURES = {
  AI_COACHING: 'ai_coaching',
  UNLIMITED_AI: 'unlimited_ai',
  WHOOP_INTEGRATION: 'whoop_integration',
  STRAVA_INTEGRATION: 'strava_integration',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  TRAINING_LOAD: 'training_load',
  WORKOUT_SESSION_SAVE: 'workout_session_save',
  PREBUILT_PROGRAMS: 'prebuilt_programs',
  EXERCISE_PERFORMANCE: 'exercise_performance',
  BIOHACKING: 'biohacking',
  BARCODE_SCANNING: 'barcode_scanning',
  OCR_SCANNING: 'ocr_scanning',
} as const;

export type PremiumFeature = typeof PREMIUM_FEATURES[keyof typeof PREMIUM_FEATURES];

export async function checkSubscription(userId: string): Promise<boolean> {
  const user = await storage.getUser(userId);
  if (!user) return false;
  
  return user.subscriptionStatus === 'active' || user.subscriptionTier === 'premium';
}

export function requirePremium(feature: PremiumFeature) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const isPremium = await checkSubscription(userId);
      if (!isPremium) {
        return res.status(403).json({ 
          error: "Premium subscription required",
          feature,
          message: `This feature requires a premium subscription. Please upgrade to access ${feature}.`
        });
      }

      next();
    } catch (error) {
      console.error("Subscription check error:", error);
      res.status(500).json({ error: "Failed to verify subscription" });
    }
  };
}

export function checkFeatureAccess(userId: string, feature: PremiumFeature): Promise<boolean> {
  return checkSubscription(userId);
}
