import { NextResponse } from 'next/server';
import { logger, LogContext } from './logger';

export interface ErrorInfo {
  message: string;
  stack?: string;
  name?: string;
  code?: string;
  statusCode?: number;
  context?: LogContext;
}

export class ErrorTracker {
  private static instance: ErrorTracker;
  private errorCounts: Map<string, number> = new Map();
  private errorHistory: ErrorInfo[] = [];
  private maxHistorySize = 100;

  private constructor() {}

  static getInstance(): ErrorTracker {
    if (!ErrorTracker.instance) {
      ErrorTracker.instance = new ErrorTracker();
    }
    return ErrorTracker.instance;
  }

  trackError(error: Error | ErrorInfo, context?: LogContext): void {
    const errorInfo: ErrorInfo = error instanceof Error
      ? {
          message: error.message,
          stack: error.stack,
          name: error.name,
          context,
        }
      : error;

    // Increment error count
    const errorKey = errorInfo.message || 'unknown';
    this.errorCounts.set(errorKey, (this.errorCounts.get(errorKey) || 0) + 1);

    // Add to history
    this.errorHistory.push(errorInfo);
    if (this.errorHistory.length > this.maxHistorySize) {
      this.errorHistory.shift();
    }

    // Log error
    logger.error('Error tracked', errorInfo, context);

    // Check for error threshold and alert
    this.checkErrorThreshold(errorKey);
  }

  private checkErrorThreshold(errorKey: string): void {
    const count = this.errorCounts.get(errorKey) || 0;
    const threshold = 10; // Alert after 10 occurrences of same error

    if (count === threshold) {
      this.sendAlert(errorKey, count);
    }
  }

  private sendAlert(errorKey: string, count: number): void {
    logger.warn('Error threshold exceeded', {
      errorKey,
      count,
      timestamp: new Date().toISOString(),
    });

    // In production, you would send this to your alerting system
    // e.g., Sentry, PagerDuty, Slack webhook, etc.
    if (process.env.NODE_ENV === 'production') {
      // Send alert to monitoring service
      this.sendToMonitoringService(errorKey, count);
    }
  }

  private sendToMonitoringService(errorKey: string, count: number): void {
    // Placeholder for sending to external monitoring service
    // Example: Sentry.captureMessage(...)
    console.log(`[ALERT] Error "${errorKey}" occurred ${count} times`);
  }

  getErrorCounts(): Map<string, number> {
    return new Map(this.errorCounts);
  }

  getErrorHistory(): ErrorInfo[] {
    return [...this.errorHistory];
  }

  clearErrorHistory(): void {
    this.errorHistory = [];
    this.errorCounts.clear();
  }
}

export const errorTracker = ErrorTracker.getInstance();

// Custom error classes
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401, 'AUTH_ERROR');
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 403, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.name = 'RateLimitError';
  }
}

// Error handler middleware
export function handleApiError(error: Error | AppError): NextResponse {
  const isAppError = error instanceof AppError;
  const statusCode = isAppError ? error.statusCode : 500;
  const message = error.message || 'Internal Server Error';
  const code = isAppError ? error.code : 'INTERNAL_ERROR';

  // Track the error
  errorTracker.trackError(error);

  return NextResponse.json(
    {
      error: message,
      code,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    },
    {
      status: statusCode,
    }
  );
}
