import { getDatabaseUrl } from '../src/server/config';
import { migrate } from '../src/server/db/migrate';
import { createPool } from '../src/server/db/pool';

const pool = createPool(getDatabaseUrl());
try {
  const applied = await migrate(pool);
  console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'Database is up to date');
} finally {
  await pool.end();
}
