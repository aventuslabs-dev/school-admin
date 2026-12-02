import pg from 'pg';
import { UniqueViolationError } from '../errors';

/** The subset of a pg Pool/Client the repositories need, so tests can swap it out. */
export type Queryable = Pick<pg.Pool, 'query'>;

export function createPool(connectionString: string): pg.Pool {
  // Serverless functions each hold their own pool, so keep it small.
  return new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000 });
}

const PG_UNIQUE_VIOLATION = '23505';

/** Runs a write and converts Postgres unique violations into a domain error. */
export async function withUniqueViolation<T>(write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (err) {
    if (isPgError(err) && err.code === PG_UNIQUE_VIOLATION && err.constraint) {
      throw new UniqueViolationError(err.constraint);
    }
    throw err;
  }
}

function isPgError(err: unknown): err is { code?: string; constraint?: string } {
  return typeof err === 'object' && err !== null && 'code' in err;
}
