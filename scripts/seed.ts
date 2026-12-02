import { getMigrationDatabaseUrl as getDatabaseUrl } from '../src/server/config';
import { migrate } from '../src/server/db/migrate';
import { createPool } from '../src/server/db/pool';

/** Loads the sample data from the API spec. Safe to run more than once. */
const pool = createPool(getDatabaseUrl());
try {
  await migrate(pool);
  await pool.query(`
    INSERT INTO teachers (name, subject, email, contact_number) VALUES
      ('Mary', 'Mathematics', 'teachermary@gmail.com', '68129414'),
      ('Ken', 'Mother Tongue Language', 'teacherken@gmail.com', '61824191')
    ON CONFLICT (email) DO NOTHING
  `);
  await pool.query(`
    INSERT INTO classes (level, name, form_teacher_id)
    SELECT v.level, v.name, t.id
    FROM (VALUES
      ('Primary 1', 'Class 1A', 'teachermary@gmail.com'),
      ('Primary 2', 'Class 2B', 'teacherken@gmail.com')
    ) AS v(level, name, email)
    JOIN teachers t ON t.email = v.email
    ON CONFLICT DO NOTHING
  `);
  console.log('Seed data loaded');
} finally {
  await pool.end();
}
