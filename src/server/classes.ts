import type { ClassDto, CreateClassInput } from '@/lib/schemas';
import { type Queryable, UniqueViolationError, withUniqueViolation } from './db';
import { HttpError } from './http';
import type { TeacherRepository } from './teachers';

export interface SchoolClass {
  id: number;
  level: string;
  name: string;
  formTeacher: { id: number; name: string };
}

export type NewClass = { level: string; name: string; formTeacherId: number };

// ---------- Repository: SQL only ----------

export interface ClassRepository {
  findAll(): Promise<SchoolClass[]>;
  /** @throws UniqueViolationError on a duplicate class name or form teacher. */
  create(input: NewClass): Promise<SchoolClass>;
}

export const CLASS_NAME_CONSTRAINT = 'classes_name_key';
export const CLASS_FORM_TEACHER_CONSTRAINT = 'classes_form_teacher_id_key';

type ClassRow = { id: number; level: string; name: string; teacherId: number; teacherName: string };

const SELECT_WITH_TEACHER = (from: string) => `
  SELECT c.id, c.level, c.name, t.id AS "teacherId", t.name AS "teacherName"
  FROM ${from} c JOIN teachers t ON t.id = c.form_teacher_id`;

export class PgClassRepository implements ClassRepository {
  constructor(private readonly db: Queryable) {}

  async findAll() {
    const { rows } = await this.db.query<ClassRow>(`${SELECT_WITH_TEACHER('classes')} ORDER BY c.id`);
    return rows.map(toSchoolClass);
  }

  create({ level, name, formTeacherId }: NewClass) {
    return withUniqueViolation(async () => {
      const { rows } = await this.db.query<ClassRow>(
        `WITH inserted AS (
           INSERT INTO classes (level, name, form_teacher_id) VALUES ($1, $2, $3) RETURNING *
         ) ${SELECT_WITH_TEACHER('inserted')}`,
        [level, name, formTeacherId],
      );
      return toSchoolClass(rows[0]!);
    });
  }
}

const toSchoolClass = ({ id, level, name, teacherId, teacherName }: ClassRow): SchoolClass => ({
  id,
  level,
  name,
  formTeacher: { id: teacherId, name: teacherName },
});

// ---------- Service: business rules ----------

export class ClassService {
  constructor(
    private readonly classes: ClassRepository,
    private readonly teachers: TeacherRepository,
  ) {}

  async list(): Promise<ClassDto[]> {
    return (await this.classes.findAll()).map(toDto);
  }

  async create({ level, name, teacherEmail }: CreateClassInput): Promise<ClassDto> {
    const teacher = await this.teachers.findByEmail(teacherEmail);
    if (!teacher) throw new HttpError(400, `No teacher found with email ${teacherEmail}`);

    try {
      return toDto(await this.classes.create({ level, name, formTeacherId: teacher.id }));
    } catch (err) {
      if (err instanceof UniqueViolationError && err.constraint === CLASS_FORM_TEACHER_CONSTRAINT) {
        throw new HttpError(409, `${teacher.name} (${teacher.email}) is already the form teacher of another class`);
      }
      if (err instanceof UniqueViolationError && err.constraint === CLASS_NAME_CONSTRAINT) {
        throw new HttpError(409, `A class named ${name} already exists`);
      }
      throw err;
    }
  }
}

const toDto = ({ level, name, formTeacher }: SchoolClass): ClassDto => ({
  level,
  name,
  formTeacher: { name: formTeacher.name },
});
