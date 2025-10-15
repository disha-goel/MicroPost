import type { NextFunction, Request, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const JWKS_URL = process.env.NEON_JWKS_URL; // e.g., https://auth.neon.tech/.well-known/jwks.json
const ISSUER = process.env.NEON_ISSUER; // e.g., https://auth.neon.tech/
const AUDIENCE = process.env.NEON_AUDIENCE; // optional audience check

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
if (JWKS_URL) {
  try {
    jwks = createRemoteJWKSet(new URL(JWKS_URL));
  } catch {
    // ignore bad URL; middleware will operate in pass-through mode
  }
}

export async function neonAuth(req: Request, _res: Response, next: NextFunction) {
  req.auth = null;
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return next();
  const token = auth.substring('Bearer '.length);
  if (!jwks) return next();

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    const sub = typeof payload.sub === 'string' ? payload.sub : undefined;
    const iss = typeof payload.iss === 'string' ? payload.iss : ISSUER;
    if (sub) {
      req.auth = {
        sub,
        provider: iss,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        ...payload,
      } as any;
    }
  } catch {
    // invalid token -> proceed unauthenticated
  }
  next();
}
