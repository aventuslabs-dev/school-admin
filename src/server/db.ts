// Postgres: connection settings, pool and unique-violation mapping.
import pg from 'pg';

/** The part of a pg Pool the repositories use, so tests can swap it out. */
export type Queryable = Pick<pg.Pool, 'query'>;

/** `DATABASE_URL`, or `POSTGRES_URL` as injected by Vercel's Neon integration. */
export function getDatabaseUrl(env = process.env): string {
  const url = env.DATABASE_URL || env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL (or POSTGRES_URL) environment variable is not set');
  return url;
}

/** Migrations prefer a direct connection: advisory locks aren't reliable through a pooler. */
export const getMigrationDatabaseUrl = (env = process.env) =>
  env.DATABASE_URL_UNPOOLED || env.POSTGRES_URL_NON_POOLING || getDatabaseUrl(env);

// Serverless functions each hold their own pool, so keep it small.
export const createPool = (connectionString: string) =>
  new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000 });

/**
 * Thrown when a write breaks a UNIQUE constraint. The database is the single source of truth
 * for uniqueness (no check-then-insert race); services turn this into a readable 409.
 */
export class UniqueViolationError extends Error {
  constructor(readonly constraint: string) {
    super(`Unique constraint violated: ${constraint}`);
  }
}

export async function withUniqueViolation<T>(write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (err) {
    const { code, constraint } = (err ?? {}) as { code?: string; constraint?: string };
    if (code === '23505' && constraint) throw new UniqueViolationError(constraint);
    throw err;
  }
}
