import type { CreateTeacherInput } from '@/lib';
import {
  CLASS_FORM_TEACHER_CONSTRAINT,
  CLASS_NAME_CONSTRAINT,
  type ClassRepository,
  type NewClass,
  type SchoolClass,
} from '@/server/classes/class.repository';
import { ClassService } from '@/server/classes/class.service';
import { UniqueViolationError } from '@/server/errors';
import {
  TEACHER_EMAIL_CONSTRAINT,
  type Teacher,
  type TeacherRepository,
} from '@/server/teachers/teacher.repository';
import { TeacherService } from '@/server/teachers/teacher.service';

/** In-memory repositories that enforce the same unique constraints as the SQL schema. */
export class InMemoryTeacherRepository implements TeacherRepository {
  readonly rows: Teacher[] = [];

  async findAll() {
    return [...this.rows];
  }

  async findByEmail(email: string) {
    return this.rows.find((t) => t.email === email) ?? null;
  }

  async create(input: CreateTeacherInput) {
    if (this.rows.some((t) => t.email === input.email)) {
      throw new UniqueViolationError(TEACHER_EMAIL_CONSTRAINT);
    }
    const teacher = { id: this.rows.length + 1, ...input };
    this.rows.push(teacher);
    return teacher;
  }
}

export class InMemoryClassRepository implements ClassRepository {
  readonly rows: SchoolClass[] = [];

  constructor(private readonly teachers: InMemoryTeacherRepository) {}

  async findAll() {
    return [...this.rows];
  }

  async create(input: NewClass) {
    if (this.rows.some((c) => c.formTeacher.id === input.formTeacherId)) {
      throw new UniqueViolationError(CLASS_FORM_TEACHER_CONSTRAINT);
    }
    if (this.rows.some((c) => c.name.toLowerCase() === input.name.toLowerCase())) {
      throw new UniqueViolationError(CLASS_NAME_CONSTRAINT);
    }
    const teacher = this.teachers.rows.find((t) => t.id === input.formTeacherId)!;
    const created: SchoolClass = {
      id: this.rows.length + 1,
      level: input.level,
      name: input.name,
      formTeacher: { id: teacher.id, name: teacher.name },
    };
    this.rows.push(created);
    return created;
  }
}

export function createTestServices() {
  const teacherRepo = new InMemoryTeacherRepository();
  const classRepo = new InMemoryClassRepository(teacherRepo);
  return {
    teacherRepo,
    classRepo,
    teacherService: new TeacherService(teacherRepo),
    classService: new ClassService(classRepo, teacherRepo),
  };
}

export function jsonRequest(url: string, body: unknown, init: RequestInit = {}) {
  return new Request(`http://localhost${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    ...init,
  });
}

export const mary: CreateTeacherInput = {
  name: 'Mary',
  subject: 'Mathematics',
  email: 'teachermary@gmail.com',
  contactNumber: '68129414',
};

export const ken: CreateTeacherInput = {
  name: 'Ken',
  subject: 'Mother Tongue Language',
  email: 'teacherken@gmail.com',
  contactNumber: '61824191',
};
