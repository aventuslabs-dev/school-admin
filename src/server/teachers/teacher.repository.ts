import type { CreateTeacherInput } from '@/lib';
import { type Queryable, withUniqueViolation } from '../db/pool';

export interface Teacher {
  id: number;
  name: string;
  subject: string;
  email: string;
  contactNumber: string;
}

export interface TeacherRepository {
  findAll(): Promise<Teacher[]>;
  findByEmail(email: string): Promise<Teacher | null>;
  /** @throws UniqueViolationError when the email is already registered. */
  create(input: CreateTeacherInput): Promise<Teacher>;
}

export const TEACHER_EMAIL_CONSTRAINT = 'teachers_email_key';

const COLUMNS = 'id, name, subject, email, contact_number AS "contactNumber"';

export class PgTeacherRepository implements TeacherRepository {
  constructor(private readonly db: Queryable) {}

  async findAll(): Promise<Teacher[]> {
    const { rows } = await this.db.query<Teacher>(`SELECT ${COLUMNS} FROM teachers ORDER BY id`);
    return rows;
  }

  async findByEmail(email: string): Promise<Teacher | null> {
    const { rows } = await this.db.query<Teacher>(
      `SELECT ${COLUMNS} FROM teachers WHERE email = $1`,
      [email],
    );
    return rows[0] ?? null;
  }

  async create(input: CreateTeacherInput): Promise<Teacher> {
    return withUniqueViolation(async () => {
      const { rows } = await this.db.query<Teacher>(
        `INSERT INTO teachers (name, subject, email, contact_number)
         VALUES ($1, $2, $3, $4)
         RETURNING ${COLUMNS}`,
        [input.name, input.subject, input.email, input.contactNumber],
      );
      return rows[0]!;
    });
  }
}
