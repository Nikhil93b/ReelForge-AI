import { logger } from './logger';

type ShutdownHandler = () => Promise<void> | void;

class GracefulShutdown {
  private handlers: ShutdownHandler[] = [];
  private isShuttingDown = false;

  register(handler: ShutdownHandler): void {
    this.handlers.push(handler);
  }

  async shutdown(signal: string): Promise<void> {
    if (this.isShuttingDown) {
      logger.warn('Shutdown already in progress');
      return;
    }

    this.isShuttingDown = true;
    logger.info(`Received ${signal}, starting graceful shutdown`);

    // Set timeout for shutdown
    const shutdownTimeout = 30000; // 30 seconds
    const timeoutPromise = new Promise<void>((_, reject) => {
      setTimeout(() => reject(new Error('Shutdown timeout')), shutdownTimeout);
    });

    try {
      await Promise.race([
        this.runHandlers(),
        timeoutPromise,
      ]);
      
      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown', error);
      process.exit(1);
    }
  }

  private async runHandlers(): Promise<void> {
    for (const handler of this.handlers) {
      try {
        await handler();
      } catch (error) {
        logger.error('Error in shutdown handler', error);
      }
    }
  }
}

export const gracefulShutdown = new GracefulShutdown();

// Register signal handlers
if (typeof process !== 'undefined') {
  process.on('SIGTERM', () => gracefulShutdown.shutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown.shutdown('SIGINT'));
}

// Example shutdown handlers
gracefulShutdown.register(async () => {
  logger.info('Closing database connections');
  // Close Prisma connection
  const { prisma } = await import('@/lib/prisma');
  await prisma.$disconnect();
});

gracefulShutdown.register(async () => {
  logger.info('Flushing caches');
  // Clear any in-memory caches
  const { caches } = await import('./cache');
  Object.values(caches).forEach(cache => cache.clear());
});

gracefulShutdown.register(() => {
  logger.info('Stopping HTTP server');
  // Server will be stopped by process.exit
});
