import { createPool, getMigrationDatabaseUrl } from '../src/server/db';
import { migrate } from '../src/server/migrate';

const pool = createPool(getMigrationDatabaseUrl());
try {
  const applied = await migrate(pool);
  console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'Database is up to date');
} finally {
  await pool.end();
}
