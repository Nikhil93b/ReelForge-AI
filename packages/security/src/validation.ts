import { z } from "zod";

// Common validation schemas
export const emailSchema = z.string().email("Invalid email address");
export const passwordSchema = z.string().min(8, "Password must be at least 8 characters");
export const urlSchema = z.string().url("Invalid URL");
export const uuidSchema = z.string().uuid("Invalid UUID");

// User validation schemas
export const userCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: emailSchema,
  password: passwordSchema,
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: emailSchema.optional(),
});

// Project validation schemas
export const projectCreateSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
});

// Upload validation schemas
export const uploadInitiateSchema = z.object({
  filename: z.string().min(1).max(255),
  fileSize: z.number().max(2 * 1024 * 1024 * 1024), // 2GB max
  mimeType: z.enum(["video/mp4", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/webm"]),
});

// Render job validation schemas
export const renderJobCreateSchema = z.object({
  uploadId: uuidSchema,
  config: z.object({
    quality: z.enum(["720p", "1080p", "4K"]),
    smartCrop: z.boolean().default(true),
    beatSync: z.boolean().default(true),
    burnSubtitles: z.boolean().default(true),
    subtitleStyle: z.record(z.any()).optional(),
  }),
});

// Subscription validation schemas
export const subscriptionCreateSchema = z.object({
  plan: z.enum(["starter", "pro", "enterprise"]),
  paymentMethod: z.enum(["stripe", "razorpay"]),
  paymentProviderId: z.string(),
});

// Credit validation schemas
export const creditPurchaseSchema = z.object({
  amount: z.number().positive().min(1),
  paymentMethod: z.enum(["stripe", "razorpay"]),
});

// Validation helper function
export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors = result.error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
  return { success: false, errors };
}
