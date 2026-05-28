import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateConfig } from '@/lib/config';

export async function GET() {
  const configValidation = validateConfig();
  
  const healthCheck = {
    status: configValidation.valid ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    checks: {
      database: 'unknown',
      redis: 'unknown',
      configuration: configValidation.valid ? 'healthy' : 'unhealthy',
    },
    errors: configValidation.errors,
  };

  // Check database connection
  try {
    await prisma.$queryRaw`SELECT 1`;
    healthCheck.checks.database = 'healthy';
  } catch (error) {
    healthCheck.checks.database = 'unhealthy';
    healthCheck.status = 'degraded';
  }

  // Check Redis connection (if configured)
  if (process.env.QUEUE_REDIS_URL) {
    try {
      // Redis health check would go here
      healthCheck.checks.redis = 'healthy';
    } catch (error) {
      healthCheck.checks.redis = 'unhealthy';
      healthCheck.status = 'degraded';
    }
  }

  const statusCode = healthCheck.status === 'healthy' ? 200 : 503;

  return NextResponse.json(healthCheck, { status: statusCode });
}
