import type { CreateTeacherInput, TeacherDto } from '@/lib/schemas';
import { type Queryable, UniqueViolationError, withUniqueViolation } from './db';
import { HttpError } from './http';

export interface Teacher extends TeacherDto {
  id: number;
}

// ---------- Repository: SQL only ----------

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

  async findAll() {
    return (await this.db.query<Teacher>(`SELECT ${COLUMNS} FROM teachers ORDER BY id`)).rows;
  }

  async findByEmail(email: string) {
    const { rows } = await this.db.query<Teacher>(`SELECT ${COLUMNS} FROM teachers WHERE email = $1`, [email]);
    return rows[0] ?? null;
  }

  create({ name, subject, email, contactNumber }: CreateTeacherInput) {
    return withUniqueViolation(async () => {
      const { rows } = await this.db.query<Teacher>(
        `INSERT INTO teachers (name, subject, email, contact_number) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
        [name, subject, email, contactNumber],
      );
      return rows[0]!;
    });
  }
}

// ---------- Service: business rules ----------

export class TeacherService {
  constructor(private readonly teachers: TeacherRepository) {}

  async list(): Promise<TeacherDto[]> {
    return (await this.teachers.findAll()).map(toDto);
  }

  async create(input: CreateTeacherInput): Promise<TeacherDto> {
    try {
      return toDto(await this.teachers.create(input));
    } catch (err) {
      if (err instanceof UniqueViolationError && err.constraint === TEACHER_EMAIL_CONSTRAINT) {
        throw new HttpError(409, `A teacher with email ${input.email} already exists`);
      }
      throw err;
    }
  }
}

const toDto = ({ name, subject, email, contactNumber }: Teacher): TeacherDto => ({ name, subject, email, contactNumber });
