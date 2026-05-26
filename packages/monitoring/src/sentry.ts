import * as Sentry from "@sentry/nextjs";
import { BrowserTracing } from "@sentry/nextjs";

export interface SentryConfig {
  dsn: string;
  environment: string;
  tracesSampleRate?: number;
  replaysSessionSampleRate?: number;
  replaysOnErrorSampleRate?: number;
}

export class SentryService {
  /**
   * Initialize Sentry for Next.js
   */
  static init(config: SentryConfig): void {
    Sentry.init({
      dsn: config.dsn,
      environment: config.environment,
      tracesSampleRate: config.tracesSampleRate || 0.1,
      replaysSessionSampleRate: config.replaysSessionSampleRate || 0.1,
      replaysOnErrorSampleRate: config.replaysOnErrorSampleRate || 1.0,
      integrations: [
        new BrowserTracing({
          tracePropagationTargets: ["localhost", /^https:\/\/yourdomain\.com/],
        }),
        new Sentry.Replay({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
      beforeSend(event, hint) {
        // Filter out sensitive data
        if (event.request) {
          delete event.request.cookies;
          if (event.request.headers) {
            delete event.request.headers["authorization"];
            delete event.request.headers["cookie"];
          }
        }
        return event;
      },
    });
  }

  /**
   * Capture an exception
   */
  static captureException(error: Error, context?: Record<string, any>): void {
    Sentry.captureException(error, {
      extra: context,
    });
  }

  /**
   * Capture a message
   */
  static captureMessage(message: string, level: Sentry.SeverityLevel = "info", context?: Record<string, any>): void {
    Sentry.captureMessage(message, level, {
      extra: context,
    });
  }

  /**
   * Set user context
   */
  static setUser(user: { id: string; email?: string; username?: string }): void {
    Sentry.setUser(user);
  }

  /**
   * Clear user context
   */
  static clearUser(): void {
    Sentry.setUser(null);
  }

  /**
   * Add breadcrumb
   */
  static addBreadcrumb(breadcrumb: {
    category: string;
    message: string;
    level?: Sentry.SeverityLevel;
    data?: Record<string, any>;
  }): void {
    Sentry.addBreadcrumb(breadcrumb);
  }

  /**
   * Start a performance transaction
   */
  static startTransaction(name: string, op: string): Sentry.Transaction | undefined {
    return Sentry.startTransaction({
      name,
      op,
    });
  }

  /**
   * Set tag
   */
  static setTag(key: string, value: string): void {
    Sentry.setTag(key, value);
  }

  /**
   * Set context
   */
  static setContext(key: string, context: Record<string, any>): void {
    Sentry.setContext(key, context);
  }
}
