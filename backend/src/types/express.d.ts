import 'express';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: {
      sub: string; // user id from Neon Auth (subject)
  provider?: string; // issuer / provider id
      email?: string;
      [key: string]: unknown;
    } | null;
  }
}
