declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    PORT?: string;
    NODE_ENV?: 'development' | 'test' | 'production';
    NEON_JWKS_URL?: string;
    NEON_ISSUER?: string;
    NEON_AUDIENCE?: string;
  }
}
