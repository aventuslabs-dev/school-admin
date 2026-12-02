import type { ClassDto, CreateClassInput } from '@/lib';
import { BadRequestError, ConflictError, UniqueViolationError } from '../errors';
import type { TeacherRepository } from '../teachers/teacher.repository';
import {
  CLASS_FORM_TEACHER_CONSTRAINT,
  CLASS_NAME_CONSTRAINT,
  type ClassRepository,
  type SchoolClass,
} from './class.repository';

export class ClassService {
  constructor(
    private readonly classes: ClassRepository,
    private readonly teachers: TeacherRepository,
  ) {}

  async list(): Promise<ClassDto[]> {
    const classes = await this.classes.findAll();
    return classes.map(toClassDto);
  }

  async create(input: CreateClassInput): Promise<ClassDto> {
    const teacher = await this.teachers.findByEmail(input.teacherEmail);
    if (!teacher) {
      throw new BadRequestError(`No teacher found with email ${input.teacherEmail}`);
    }

    try {
      const created = await this.classes.create({
        level: input.level,
        name: input.name,
        formTeacherId: teacher.id,
      });
      return toClassDto(created);
    } catch (err) {
      if (err instanceof UniqueViolationError) {
        if (err.constraint === CLASS_FORM_TEACHER_CONSTRAINT) {
          throw new ConflictError(
            `${teacher.name} (${teacher.email}) is already the form teacher of another class`,
          );
        }
        if (err.constraint === CLASS_NAME_CONSTRAINT) {
          throw new ConflictError(`A class named ${input.name} already exists`);
        }
      }
      throw err;
    }
  }
}

function toClassDto({ level, name, formTeacher }: SchoolClass): ClassDto {
  return { level, name, formTeacher: { name: formTeacher.name } };
}
