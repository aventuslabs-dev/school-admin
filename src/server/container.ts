import type pg from 'pg';
import { ClassService } from './classes/class.service';
import { PgClassRepository } from './classes/class.repository';
import { getDatabaseUrl } from './config';
import { createPool } from './db/pool';
import { PgTeacherRepository } from './teachers/teacher.repository';
import { TeacherService } from './teachers/teacher.service';

interface Services {
  teacherService: TeacherService;
  classService: ClassService;
}

// Cached on globalThis so dev hot-reloads and warm serverless invocations reuse one pool.
const globalForServices = globalThis as typeof globalThis & {
  __schoolAdminPool?: pg.Pool;
  __schoolAdminServices?: Services;
};

/** Wires repositories and services together on first use (not at import/build time). */
export function getServices(): Services {
  if (!globalForServices.__schoolAdminServices) {
    const pool = (globalForServices.__schoolAdminPool ??= createPool(getDatabaseUrl()));
    const teachers = new PgTeacherRepository(pool);
    const classes = new PgClassRepository(pool);
    globalForServices.__schoolAdminServices = {
      teacherService: new TeacherService(teachers),
      classService: new ClassService(classes, teachers),
    };
  }
  return globalForServices.__schoolAdminServices;
}
