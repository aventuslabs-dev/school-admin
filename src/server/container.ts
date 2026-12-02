import { ClassService, PgClassRepository } from './classes';
import { createPool, getDatabaseUrl } from './db';
import { PgTeacherRepository, TeacherService } from './teachers';

type Services = { teachers: TeacherService; classes: ClassService };

// Cached on globalThis so dev hot-reloads and warm serverless invocations reuse one pool.
const cache = globalThis as typeof globalThis & { __schoolAdminServices?: Services };

/** Wires the pool, repositories and services together on first use (not at import/build time). */
export function getServices(): Services {
  if (!cache.__schoolAdminServices) {
    const pool = createPool(getDatabaseUrl());
    const teachers = new PgTeacherRepository(pool);
    cache.__schoolAdminServices = {
      teachers: new TeacherService(teachers),
      classes: new ClassService(new PgClassRepository(pool), teachers),
    };
  }
  return cache.__schoolAdminServices;
}
