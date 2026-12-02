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

/**
 * Connection string for migrations. Prefers a direct (unpooled) connection,
 * because the session-level advisory lock and multi-statement transactions
 * used by migrations aren't reliable through a transaction-mode pooler.
 */
export function getMigrationDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  return env.DATABASE_URL_UNPOOLED || env.POSTGRES_URL_NON_POOLING || getDatabaseUrl(env);
}
