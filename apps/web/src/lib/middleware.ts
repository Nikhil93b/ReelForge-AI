import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId, logApiRequest } from './logger';

export function withLogging(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const requestId = generateRequestId();
    const startTime = performance.now();
    const method = req.method;
    const path = req.nextUrl.pathname;

    try {
      const response = await handler(req);
      const duration = performance.now() - startTime;
      
      logApiRequest(method, path, duration, response.status);
      
      response.headers.set('x-request-id', requestId);
      response.headers.set('x-response-time', `${duration.toFixed(2)}ms`);
      
      return response;
    } catch (error) {
      const duration = performance.now() - startTime;
      
      logger.error('API Request Failed', error, {
        requestId,
        method,
        path,
        duration: `${duration.toFixed(2)}ms`,
      });
      
      logApiRequest(method, path, duration, 500);
      
      return NextResponse.json(
        { error: 'Internal Server Error', requestId },
        { status: 500 }
      );
    }
  };
}
