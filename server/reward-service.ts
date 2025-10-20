import { storage } from './storage';
import { solanaService } from './solana';

export interface RewardActivityData {
  userId: string;
  activityType: string;
  metadata?: any; // Additional data (workout ID, duration, etc.)
  multiplier?: number; // Optional multiplier for dynamic rewards
}

export interface RewardResult {
  success: boolean;
  tokensEarned: number;
  newBalance: string;
  transactionId?: string;
  error?: string;
}

/**
 * Reward Service
 * Handles minting tokens to users for completing wellness activities
 */
class RewardService {
  /**
   * Reward a user for completing an activity
   */
  async rewardUser(data: RewardActivityData): Promise<RewardResult> {
    try {
      const { userId, activityType, metadata, multiplier } = data;

      // Get reward configuration for this activity type
      const rewardConfig = await storage.getRewardConfig(activityType);

      if (!rewardConfig || !rewardConfig.isActive) {
        return {
          success: false,
          tokensEarned: 0,
          newBalance: '0',
          error: `No active reward configuration for activity: ${activityType}`,
        };
      }

      // Calculate token amount
      let tokenAmount = rewardConfig.baseReward;

      // Apply multiplier if specified
      if (multiplier) {
        tokenAmount = Math.floor(tokenAmount * multiplier);
      }

      // Enforce min/max bounds
      if (rewardConfig.minReward) {
        tokenAmount = Math.max(tokenAmount, rewardConfig.minReward);
      }
      if (rewardConfig.maxReward) {
        tokenAmount = Math.min(tokenAmount, rewardConfig.maxReward);
      }

      // Get current balance
      let currentBalance = await storage.getTokenBalance(userId);
      if (!currentBalance) {
        // Create initial balance
        currentBalance = await storage.createTokenBalance({
          userId,
          balance: '0',
        });
      }

      const balanceBefore = currentBalance.balance;

      // Mint tokens to user
      const mintResult = await solanaService.mintTokensToUser(userId, tokenAmount);

      // Create transaction record
      const transaction = await storage.createTokenTransaction({
        userId,
        transactionType: 'earn',
        amount: solanaService.parseTokenAmount(tokenAmount),
        balanceBefore,
        balanceAfter: mintResult.newBalance,
        reason: activityType,
        metadata,
        solanaSignature: mintResult.signature,
        status: 'completed',
      });

      console.log(`💰 Rewarded ${tokenAmount} NICE tokens to user ${userId} for ${activityType}`);

      return {
        success: true,
        tokensEarned: tokenAmount,
        newBalance: mintResult.newBalance,
        transactionId: transaction.id,
      };
    } catch (error) {
      console.error('Error rewarding user:', error);
      return {
        success: false,
        tokensEarned: 0,
        newBalance: '0',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Spend tokens (for redemptions)
   */
  async spendTokens(
    userId: string,
    amount: number,
    reason: string,
    metadata?: any
  ): Promise<RewardResult> {
    try {
      // Get current balance
      const currentBalance = await storage.getTokenBalance(userId);
      
      if (!currentBalance) {
        return {
          success: false,
          tokensEarned: 0,
          newBalance: '0',
          error: 'User has no token balance',
        };
      }

      const currentBalanceBigInt = BigInt(currentBalance.balance);
      const spendAmountBigInt = BigInt(solanaService.parseTokenAmount(amount));

      // Check if user has enough balance
      if (currentBalanceBigInt < spendAmountBigInt) {
        return {
          success: false,
          tokensEarned: 0,
          newBalance: currentBalance.balance,
          error: 'Insufficient balance',
        };
      }

      // Calculate new balance
      const newBalanceBigInt = currentBalanceBigInt - spendAmountBigInt;
      const newBalance = newBalanceBigInt.toString();

      // Update balance
      await storage.updateTokenBalance(userId, newBalance);

      // Create transaction record
      const transaction = await storage.createTokenTransaction({
        userId,
        transactionType: 'spend',
        amount: spendAmountBigInt.toString(),
        balanceBefore: currentBalance.balance,
        balanceAfter: newBalance,
        reason,
        metadata,
        status: 'completed',
      });

      console.log(`💸 User ${userId} spent ${amount} NICE tokens for ${reason}`);

      return {
        success: true,
        tokensEarned: -amount, // Negative to indicate spending
        newBalance,
        transactionId: transaction.id,
      };
    } catch (error) {
      console.error('Error spending tokens:', error);
      return {
        success: false,
        tokensEarned: 0,
        newBalance: '0',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get user's token balance (formatted for display)
   */
  async getUserBalance(userId: string): Promise<{ balance: number; raw: string }> {
    const balanceRecord = await storage.getTokenBalance(userId);
    
    if (!balanceRecord) {
      return { balance: 0, raw: '0' };
    }

    return {
      balance: solanaService.formatTokenAmount(balanceRecord.balance),
      raw: balanceRecord.balance,
    };
  }

  /**
   * Get user's transaction history
   */
  async getUserTransactions(userId: string, limit?: number) {
    const transactions = await storage.getTokenTransactions(userId, limit);
    
    return transactions.map(tx => ({
      ...tx,
      amountFormatted: solanaService.formatTokenAmount(tx.amount),
      balanceBeforeFormatted: solanaService.formatTokenAmount(tx.balanceBefore),
      balanceAfterFormatted: solanaService.formatTokenAmount(tx.balanceAfter),
    }));
  }

  /**
   * Get user's earning stats
   */
  async getUserStats(userId: string) {
    const totalEarned = await storage.getTotalTokensEarned(userId);
    const totalSpent = await storage.getTotalTokensSpent(userId);
    const balance = await this.getUserBalance(userId);

    return {
      totalEarned: solanaService.formatTokenAmount(totalEarned),
      totalSpent: solanaService.formatTokenAmount(totalSpent),
      currentBalance: balance.balance,
      rawBalance: balance.raw,
    };
  }
}

// Create singleton instance
export const rewardService = new RewardService();

// Export spendTokens as a standalone function for use by other services
export async function spendTokens(
  userId: string,
  amount: number,
  reason: string,
  metadata?: any
): Promise<RewardResult> {
  return rewardService.spendTokens(userId, amount, reason, metadata);
}
