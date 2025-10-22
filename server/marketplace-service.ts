import { db } from "./db";
import { rewardItems, userRedemptions, tokenBalances, tokenTransactions } from "@shared/schema";
import { eq, and, desc, isNull, or, gte } from "drizzle-orm";
import { spendTokens } from "./reward-service";

export interface RedemptionResult {
  success: boolean;
  redemption?: any;
  error?: string;
}

export async function getAllRewardItems(options?: { 
  category?: string; 
  featured?: boolean;
  activeOnly?: boolean;
}) {
  const { category, featured, activeOnly = true } = options || {};
  
  let conditions = [];
  
  if (activeOnly) {
    conditions.push(eq(rewardItems.isActive, true));
  }
  
  if (category) {
    conditions.push(eq(rewardItems.category, category));
  }
  
  if (featured !== undefined) {
    conditions.push(eq(rewardItems.featured, featured));
  }
  
  const items = await db
    .select()
    .from(rewardItems)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(rewardItems.featured), rewardItems.tokenCost);
  
  return items.map(item => ({
    ...item,
    inStock: item.stock === null || item.stock > 0,
  }));
}

export async function getRewardItemById(itemId: string) {
  const [item] = await db
    .select()
    .from(rewardItems)
    .where(eq(rewardItems.id, itemId))
    .limit(1);
  
  if (!item) {
    return null;
  }
  
  return {
    ...item,
    inStock: item.stock === null || item.stock > 0,
  };
}

export async function getUserRedemptions(userId: string) {
  const redemptions = await db
    .select({
      id: userRedemptions.id,
      userId: userRedemptions.userId,
      rewardItemId: userRedemptions.rewardItemId,
      tokenAmount: userRedemptions.tokenAmount,
      status: userRedemptions.status,
      fulfillmentDate: userRedemptions.fulfillmentDate,
      expiryDate: userRedemptions.expiryDate,
      metadata: userRedemptions.metadata,
      createdAt: userRedemptions.createdAt,
      rewardItem: {
        name: rewardItems.name,
        description: rewardItems.description,
        category: rewardItems.category,
        imageUrl: rewardItems.imageUrl,
      },
    })
    .from(userRedemptions)
    .leftJoin(rewardItems, eq(userRedemptions.rewardItemId, rewardItems.id))
    .where(eq(userRedemptions.userId, userId))
    .orderBy(desc(userRedemptions.createdAt));
  
  return redemptions;
}

export async function redeemRewardItem(
  userId: string,
  itemId: string
): Promise<RedemptionResult> {
  const item = await getRewardItemById(itemId);
  
  if (!item) {
    return { success: false, error: "Reward item not found" };
  }
  
  if (!item.isActive) {
    return { success: false, error: "This reward is no longer available" };
  }
  
  if (!item.inStock) {
    return { success: false, error: "This reward is out of stock" };
  }
  
  const [balance] = await db
    .select()
    .from(tokenBalances)
    .where(eq(tokenBalances.userId, userId))
    .limit(1);
  
  if (!balance) {
    return { success: false, error: "Token balance not found" };
  }
  
  const currentBalance = BigInt(balance.balance);
  const costInSmallestUnit = BigInt(item.tokenCost) * BigInt(1_000_000_000);
  
  if (currentBalance < costInSmallestUnit) {
    return { 
      success: false, 
      error: `Insufficient balance. You need ${item.tokenCost} tokens but only have ${Number(currentBalance) / 1_000_000_000} tokens` 
    };
  }
  
  try {
    const spendResult = await spendTokens(
      userId,
      item.tokenCost,
      `reward_redemption`,
      {
        itemId: item.id,
        itemName: item.name,
        category: item.category,
      }
    );
    
    if (!spendResult.success) {
      return { success: false, error: spendResult.error || "Failed to process payment" };
    }
    
    let expiryDate = null;
    if (item.metadata && typeof item.metadata === 'object' && 'duration' in item.metadata) {
      const duration = item.metadata.duration as string;
      if (duration.includes('days')) {
        const days = parseInt(duration);
        if (!isNaN(days)) {
          expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + days);
        }
      } else if (duration.toLowerCase() !== 'lifetime') {
        expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 90);
      }
    }
    
    const [redemption] = await db
      .insert(userRedemptions)
      .values({
        userId,
        rewardItemId: item.id,
        tokenAmount: item.tokenCost,
        status: 'pending',
        expiryDate,
        metadata: {
          itemName: item.name,
          category: item.category,
          purchasePrice: item.tokenCost,
        },
      })
      .returning();
    
    if (item.stock !== null) {
      await db
        .update(rewardItems)
        .set({ stock: item.stock - 1 })
        .where(eq(rewardItems.id, item.id));
    }
    
    return {
      success: true,
      redemption,
    };
  } catch (error) {
    console.error('Error redeeming reward:', error);
    return { success: false, error: "Failed to process redemption" };
  }
}

export async function fulfillRedemption(redemptionId: string) {
  const [redemption] = await db
    .update(userRedemptions)
    .set({ 
      status: 'fulfilled',
      fulfillmentDate: new Date(),
    })
    .where(eq(userRedemptions.id, redemptionId))
    .returning();
  
  return redemption;
}

export async function cancelRedemption(userId: string, redemptionId: string) {
  const [redemption] = await db
    .select()
    .from(userRedemptions)
    .where(
      and(
        eq(userRedemptions.id, redemptionId),
        eq(userRedemptions.userId, userId)
      )
    )
    .limit(1);
  
  if (!redemption) {
    return { success: false, error: "Redemption not found" };
  }
  
  if (redemption.status === 'fulfilled') {
    return { success: false, error: "Cannot cancel fulfilled redemption" };
  }
  
  await db
    .update(userRedemptions)
    .set({ status: 'cancelled' })
    .where(eq(userRedemptions.id, redemptionId));
  
  return { success: true };
}

export const REWARD_CATEGORIES = [
  { 
    id: 'premium_features', 
    name: 'Premium Features', 
    icon: 'Sparkles',
    description: 'Unlock advanced features like program builders, AI coaches, and premium memberships'
  },
  { 
    id: 'wellness_courses', 
    name: 'Wellness Courses', 
    icon: 'GraduationCap',
    description: 'Educational courses on nutrition, biohacking, mental resilience, and holistic health'
  },
  { 
    id: 'consultations', 
    name: 'Consultations', 
    icon: 'Users',
    description: '1-on-1 sessions with certified wellness coaches and health professionals'
  },
  { 
    id: 'exclusive_content', 
    name: 'Exclusive Content', 
    icon: 'Lock',
    description: 'Access premium meal plans, workout programs, and expert-curated content'
  },
  { 
    id: 'physical_rewards', 
    name: 'Physical Rewards', 
    icon: 'Gift',
    description: 'Branded merchandise, athletic wear, and wellness products shipped to you'
  },
] as const;

export const VALID_CATEGORIES = ['premium_features', 'wellness_courses', 'consultations', 'exclusive_content', 'physical_rewards'] as const;

export function isValidCategory(category: string): boolean {
  return (VALID_CATEGORIES as readonly string[]).includes(category);
}
