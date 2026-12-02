/**
 * Resolves the Postgres connection string. `DATABASE_URL` is preferred;
 * `POSTGRES_URL` is the name Vercel's Postgres (Neon) integration injects.
 */
export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const url = env.DATABASE_URL || env.POSTGRES_URL;
  if (!url) {
    throw new Error('DATABASE_URL (or POSTGRES_URL) environment variable is not set');
  }
  return url;
}
