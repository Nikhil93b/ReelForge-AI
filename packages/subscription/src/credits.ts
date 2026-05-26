import { Plan, PlanType } from "./plans";

export type CreditTransactionType = "purchase" | "usage" | "refund" | "bonus" | "expiration";

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: CreditTransactionType;
  description: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  expiresAt?: Date;
}

export interface CreditBalance {
  userId: string;
  balance: number;
  pendingUsage: number;
  available: number;
}

export class CreditService {
  /**
   * Calculate credit cost for a render job
   */
  static calculateRenderCost(
    duration: number, // in seconds
    quality: "720p" | "1080p" | "4K",
    features: string[],
  ): number {
    let baseCost = 1; // Base cost per render

    // Duration multiplier (every 30 seconds adds 0.5 credits)
    const durationMultiplier = Math.ceil(duration / 30) * 0.5;
    baseCost += durationMultiplier;

    // Quality multiplier
    const qualityMultiplier = {
      "720p": 1,
      "1080p": 1.5,
      "4K": 3,
    };
    baseCost *= qualityMultiplier[quality];

    // Feature costs
    const featureCosts: Record<string, number> = {
      "smart-crop": 0.5,
      "beat-sync": 0.5,
      "scene-detection": 0.5,
      "subtitles": 0.25,
    };

    for (const feature of features) {
      if (featureCosts[feature]) {
        baseCost += featureCosts[feature];
      }
    }

    return Math.ceil(baseCost * 10) / 10; // Round to 1 decimal
  }

  /**
   * Get monthly credit allocation for a plan
   */
  static getMonthlyAllocation(plan: PlanType): number {
    const allocations: Record<PlanType, number> = {
      starter: 5,
      pro: 100,
      enterprise: -1, // unlimited
    };

    return allocations[plan];
  }

  /**
   * Check if user has enough credits
   */
  static hasEnoughCredits(
    balance: number,
    cost: number,
    plan: PlanType,
  ): boolean {
    if (plan === "enterprise") {
      return true; // Unlimited credits
    }
    return balance >= cost;
  }

  /**
   * Calculate credit expiration date
   */
  static calculateExpirationDate(allocationDate: Date): Date {
    const expiration = new Date(allocationDate);
    expiration.setMonth(expiration.getMonth() + 1);
    return expiration;
  }

  /**
   * Process credit usage
   */
  static processUsage(
    currentBalance: number,
    cost: number,
    plan: PlanType,
  ): number {
    if (plan === "enterprise") {
      return currentBalance; // Unlimited, don't deduct
    }
    return Math.max(0, currentBalance - cost);
  }

  /**
   * Add credits to balance
   */
  static addCredits(
    currentBalance: number,
    amount: number,
    plan: PlanType,
  ): number {
    if (plan === "enterprise") {
      return -1; // Unlimited
    }
    return currentBalance + amount;
  }

  /**
   * Calculate credit usage statistics
   */
  static calculateUsageStats(transactions: CreditTransaction[]): {
    totalUsed: number;
    totalPurchased: number;
    totalRefunded: number;
    totalBonus: number;
  } {
    return transactions.reduce(
      (stats, tx) => {
        switch (tx.type) {
          case "usage":
            stats.totalUsed += Math.abs(tx.amount);
            break;
          case "purchase":
            stats.totalPurchased += tx.amount;
            break;
          case "refund":
            stats.totalRefunded += tx.amount;
            break;
          case "bonus":
            stats.totalBonus += tx.amount;
            break;
        }
        return stats;
      },
      {
        totalUsed: 0,
        totalPurchased: 0,
        totalRefunded: 0,
        totalBonus: 0,
      },
    );
  }

  /**
   * Validate credit transaction
   */
  static validateTransaction(transaction: Partial<CreditTransaction>): string[] {
    const errors: string[] = [];

    if (!transaction.userId) {
      errors.push("User ID is required");
    }

    if (transaction.amount === undefined || transaction.amount === null) {
      errors.push("Amount is required");
    }

    if (!transaction.type) {
      errors.push("Transaction type is required");
    }

    if (!transaction.description) {
      errors.push("Description is required");
    }

    return errors;
  }
}
