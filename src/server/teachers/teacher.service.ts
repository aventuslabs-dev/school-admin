import type { CreateTeacherInput, TeacherDto } from '@/lib';
import { ConflictError, UniqueViolationError } from '../errors';
import {
  TEACHER_EMAIL_CONSTRAINT,
  type Teacher,
  type TeacherRepository,
} from './teacher.repository';

export class TeacherService {
  constructor(private readonly teachers: TeacherRepository) {}

  async list(): Promise<TeacherDto[]> {
    const teachers = await this.teachers.findAll();
    return teachers.map(toTeacherDto);
  }

  async register(input: CreateTeacherInput): Promise<TeacherDto> {
    try {
      return toTeacherDto(await this.teachers.create(input));
    } catch (err) {
      if (err instanceof UniqueViolationError && err.constraint === TEACHER_EMAIL_CONSTRAINT) {
        throw new ConflictError(`A teacher with email ${input.email} already exists`);
      }
      throw err;
    }
  }
}

function toTeacherDto({ name, subject, email, contactNumber }: Teacher): TeacherDto {
  return { name, subject, email, contactNumber };
}
