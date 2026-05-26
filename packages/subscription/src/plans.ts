export type PlanType = "starter" | "pro" | "enterprise";

export interface Plan {
  id: PlanType;
  name: string;
  price: number;
  credits: number; // -1 for unlimited
  quality: "720p" | "1080p" | "4K";
  features: string[];
  maxVideoLength: number; // in minutes
  maxFileSize: number; // in MB
  prioritySupport: boolean;
  apiAccess: boolean;
  customBranding: boolean;
}

export const PLANS: Record<PlanType, Plan> = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 0,
    credits: 5,
    quality: "720p",
    features: [
      "5 credits per month",
      "720p exports",
      "Basic AI features",
      "Email support",
    ],
    maxVideoLength: 10,
    maxFileSize: 500,
    prioritySupport: false,
    apiAccess: false,
    customBranding: false,
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 29,
    credits: 100,
    quality: "1080p",
    features: [
      "100 credits per month",
      "1080p exports",
      "All AI features",
      "Priority support",
      "Beat detection",
      "Scene detection",
      "Smart cropping",
    ],
    maxVideoLength: 60,
    maxFileSize: 2000,
    prioritySupport: true,
    apiAccess: false,
    customBranding: false,
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price: 99,
    credits: -1, // unlimited
    quality: "4K",
    features: [
      "Unlimited credits",
      "4K exports",
      "All AI features",
      "Dedicated support",
      "Custom branding",
      "API access",
      "Team collaboration",
      "Priority rendering",
    ],
    maxVideoLength: -1, // unlimited
    maxFileSize: -1, // unlimited
    prioritySupport: true,
    apiAccess: true,
    customBranding: true,
  },
};

export function getPlan(planId: PlanType): Plan {
  return PLANS[planId];
}

export function getAllPlans(): Plan[] {
  return Object.values(PLANS);
}
