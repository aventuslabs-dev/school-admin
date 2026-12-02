import { type Queryable, withUniqueViolation } from '../db/pool';

export interface SchoolClass {
  id: number;
  level: string;
  name: string;
  formTeacher: { id: number; name: string };
}

export interface NewClass {
  level: string;
  name: string;
  formTeacherId: number;
}

export interface ClassRepository {
  findAll(): Promise<SchoolClass[]>;
  /** @throws UniqueViolationError on a duplicate class name or form teacher. */
  create(input: NewClass): Promise<SchoolClass>;
}

export const CLASS_NAME_CONSTRAINT = 'classes_name_key';
export const CLASS_FORM_TEACHER_CONSTRAINT = 'classes_form_teacher_id_key';

interface ClassRow {
  id: number;
  level: string;
  name: string;
  teacherId: number;
  teacherName: string;
}

export class PgClassRepository implements ClassRepository {
  constructor(private readonly db: Queryable) {}

  async findAll(): Promise<SchoolClass[]> {
    const { rows } = await this.db.query<ClassRow>(
      `SELECT c.id, c.level, c.name, t.id AS "teacherId", t.name AS "teacherName"
       FROM classes c
       JOIN teachers t ON t.id = c.form_teacher_id
       ORDER BY c.id`,
    );
    return rows.map(toSchoolClass);
  }

  async create(input: NewClass): Promise<SchoolClass> {
    return withUniqueViolation(async () => {
      const { rows } = await this.db.query<ClassRow>(
        `WITH inserted AS (
           INSERT INTO classes (level, name, form_teacher_id)
           VALUES ($1, $2, $3)
           RETURNING id, level, name, form_teacher_id
         )
         SELECT i.id, i.level, i.name, t.id AS "teacherId", t.name AS "teacherName"
         FROM inserted i
         JOIN teachers t ON t.id = i.form_teacher_id`,
        [input.level, input.name, input.formTeacherId],
      );
      return toSchoolClass(rows[0]!);
    });
  }
}

function toSchoolClass(row: ClassRow): SchoolClass {
  return {
    id: row.id,
    level: row.level,
    name: row.name,
    formTeacher: { id: row.teacherId, name: row.teacherName },
  };
}
