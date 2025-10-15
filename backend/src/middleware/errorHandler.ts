import type { NextFunction, Request, Response } from 'express';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Basic error normalization
  const isZodError = typeof err === 'object' && err !== null && 'issues' in (err as any);
  if (isZodError) {
    return res.status(400).json({ error: 'ValidationError', details: (err as any).issues });
  }

  const message = err instanceof Error ? err.message : 'Internal Server Error';
  const status = (err as any)?.statusCode ?? 500;
  return res.status(status).json({ error: message });
}
