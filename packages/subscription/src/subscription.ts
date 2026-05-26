import { Plan, PlanType, PLANS } from "./plans";

export type SubscriptionStatus = "active" | "past_due" | "canceled" | "trialing";

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
  razorpaySubscriptionId?: string;
}

export interface CreateSubscriptionInput {
  userId: string;
  plan: PlanType;
  paymentMethod: "stripe" | "razorpay";
  paymentProviderId: string;
}

export interface UpdateSubscriptionInput {
  subscriptionId: string;
  plan?: PlanType;
  cancelAtPeriodEnd?: boolean;
}

export class SubscriptionService {
  /**
   * Calculate the end date for a subscription
   */
  static calculateEndDate(startDate: Date, plan: PlanType): Date {
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);
    return endDate;
  }

  /**
   * Check if a subscription is active
   */
  static isActive(subscription: Subscription): boolean {
    const now = new Date();
    return (
      subscription.status === "active" &&
      subscription.endDate > now &&
      !subscription.cancelAtPeriodEnd
    );
  }

  /**
   * Check if a subscription is in grace period
   */
  static isInGracePeriod(subscription: Subscription): boolean {
    const now = new Date();
    const gracePeriodEnd = new Date(subscription.endDate);
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 7); // 7 day grace period

    return subscription.status === "past_due" && now < gracePeriodEnd;
  }

  /**
   * Get the plan for a subscription
   */
  static getPlan(subscription: Subscription): Plan {
    return PLANS[subscription.plan];
  }

  /**
   * Check if user can upgrade to a plan
   */
  static canUpgrade(currentPlan: PlanType, targetPlan: PlanType): boolean {
    const planOrder: PlanType[] = ["starter", "pro", "enterprise"];
    const currentIndex = planOrder.indexOf(currentPlan);
    const targetIndex = planOrder.indexOf(targetPlan);
    return targetIndex > currentIndex;
  }

  /**
   * Check if user can downgrade to a plan
   */
  static canDowngrade(currentPlan: PlanType, targetPlan: PlanType): boolean {
    const planOrder: PlanType[] = ["starter", "pro", "enterprise"];
    const currentIndex = planOrder.indexOf(currentPlan);
    const targetIndex = planOrder.indexOf(targetPlan);
    return targetIndex < currentIndex;
  }

  /**
   * Calculate prorated amount for plan change
   */
  static calculateProratedAmount(
    currentPlan: PlanType,
    newPlan: PlanType,
    daysRemaining: number,
  ): number {
    const currentPlanData = PLANS[currentPlan];
    const newPlanData = PLANS[newPlan];

    const dailyRateCurrent = currentPlanData.price / 30;
    const dailyRateNew = newPlanData.price / 30;

    const remainingValue = dailyRateCurrent * daysRemaining;
    const newValue = dailyRateNew * daysRemaining;

    return Math.max(0, newValue - remainingValue);
  }

  /**
   * Validate subscription data
   */
  static validateSubscription(data: Partial<Subscription>): string[] {
    const errors: string[] = [];

    if (!data.userId) {
      errors.push("User ID is required");
    }

    if (!data.plan || !PLANS[data.plan]) {
      errors.push("Valid plan is required");
    }

    if (!data.startDate) {
      errors.push("Start date is required");
    }

    if (!data.endDate) {
      errors.push("End date is required");
    }

    if (data.startDate && data.endDate && data.startDate >= data.endDate) {
      errors.push("End date must be after start date");
    }

    return errors;
  }
}
