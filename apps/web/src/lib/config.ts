// Environment-specific configuration

export enum Environment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
  TEST = 'test',
}

export const config = {
  env: (process.env.NODE_ENV || 'development') as Environment,
  
  // API Configuration
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
  },
  
  // Database Configuration
  database: {
    url: process.env.DATABASE_URL,
    poolSize: parseInt(process.env.DATABASE_POOL_SIZE || '10', 10),
  },
  
  // Redis Configuration
  redis: {
    url: process.env.QUEUE_REDIS_URL || 'redis://localhost:6379',
    maxRetries: parseInt(process.env.REDIS_MAX_RETRIES || '3', 10),
  },
  
  // Storage Configuration
  storage: {
    region: process.env.S3_REGION || 'us-east-1',
    bucket: process.env.S3_BUCKET_NAME || 'reelforge-uploads',
    endpoint: process.env.S3_ENDPOINT,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  
  // AI Worker Configuration
  aiWorker: {
    url: process.env.AI_WORKER_URL || 'http://localhost:8000',
    renderWorkerUrl: process.env.RENDER_WORKER_URL || 'http://localhost:8000',
    timeout: parseInt(process.env.AI_WORKER_TIMEOUT || '300000', 10), // 5 minutes
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.NEXTAUTH_SECRET || 'development-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  // Rate Limiting Configuration
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  
  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    enablePerformanceLogging: process.env.ENABLE_PERFORMANCE_LOGGING !== 'false',
  },
  
  // Monitoring Configuration
  monitoring: {
    enabled: process.env.MONITORING_ENABLED === 'true',
    sentryDsn: process.env.SENTRY_DSN,
  },
  
  // Feature Flags
  features: {
    emailNotifications: process.env.FEATURE_EMAIL_NOTIFICATIONS === 'true',
    socialSharing: process.env.FEATURE_SOCIAL_SHARING !== 'false',
    creditSystem: process.env.FEATURE_CREDIT_SYSTEM !== 'false',
  },
  
  // Validation
  isDevelopment: (process.env.NODE_ENV as string) === 'development',
  isStaging: (process.env.NODE_ENV as string) === 'staging',
  isProduction: (process.env.NODE_ENV as string) === 'production',
  isTest: (process.env.NODE_ENV as string) === 'test',
};

export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (config.isProduction) {
    if (!config.database.url) {
      errors.push('DATABASE_URL is required in production');
    }
    if (!config.jwt.secret || config.jwt.secret === 'development-secret-key-change-in-production') {
      errors.push('NEXTAUTH_SECRET must be set in production');
    }
    if (!config.storage.accessKeyId || !config.storage.secretAccessKey) {
      errors.push('S3 credentials are required in production');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
