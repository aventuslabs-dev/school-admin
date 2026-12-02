import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ClassService, PgClassRepository } from '@/server/classes';
import { HttpError } from '@/server/http';
import { migrate } from '@/server/migrate';
import { PgTeacherRepository, TeacherService } from '@/server/teachers';
import { ken, mary } from './fakes';

/**
 * Runs the real SQL against Postgres. Opt-in, because it needs a database:
 *   TEST_DATABASE_URL=postgres://... npm test
 * WARNING: it truncates the teachers and classes tables.
 */
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('Postgres repositories', () => {
  let pool: pg.Pool;
  let teachers: TeacherService;
  let classes: ClassService;

  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: url });
    await migrate(pool);
    const teacherRepo = new PgTeacherRepository(pool);
    teachers = new TeacherService(teacherRepo);
    classes = new ClassService(new PgClassRepository(pool), teacherRepo);
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE classes, teachers RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await pool?.end();
  });

  it('migrations are idempotent', async () => {
    expect(await migrate(pool)).toEqual([]);
  });

  it('stores and lists teachers', async () => {
    await teachers.create(mary);
    await teachers.create(ken);
    expect(await teachers.list()).toEqual([mary, ken]);
  });

  it('enforces unique teacher emails', async () => {
    await teachers.create(mary);
    await expect(teachers.create({ ...ken, email: mary.email })).rejects.toMatchObject({ status: 409 });
  });

  it('creates and lists classes with their form teacher', async () => {
    await teachers.create(mary);
    await classes.create({ level: 'Primary 1', name: 'Class 1A', teacherEmail: mary.email });
    expect(await classes.list()).toEqual([
      { level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } },
    ]);
  });

  it('enforces one class per form teacher, even under concurrent requests', async () => {
    await teachers.create(mary);
    const attempts = await Promise.allSettled([
      classes.create({ level: 'Primary 1', name: 'Class 1A', teacherEmail: mary.email }),
      classes.create({ level: 'Primary 2', name: 'Class 2A', teacherEmail: mary.email }),
    ]);
    expect(attempts.filter((a) => a.status === 'fulfilled')).toHaveLength(1);
    const rejected = attempts.find((a) => a.status === 'rejected') as PromiseRejectedResult;
    expect(rejected.reason).toBeInstanceOf(HttpError);
    expect(rejected.reason).toMatchObject({ status: 409 });
  });

  it('enforces case-insensitive unique class names', async () => {
    await teachers.create(mary);
    await teachers.create(ken);
    await classes.create({ level: 'Primary 1', name: 'Class 1A', teacherEmail: mary.email });
    await expect(
      classes.create({ level: 'Primary 1', name: 'CLASS 1A', teacherEmail: ken.email }),
    ).rejects.toThrow('A class named CLASS 1A already exists');
  });
});
