// Validation rules and API types, shared by the browser forms and the server.
import { z } from 'zod';

/** Subjects offered by the "Add Teacher" dropdown. The API accepts any subject. */
export const SUBJECTS = [
  'English Language',
  'Mother Tongue Language',
  'Mathematics',
  'Science',
  'Art',
  'Music',
  'Physical Education',
  'Social Studies',
  'Character and Citizenship Education',
];

export const CLASS_LEVELS = ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'] as const;

const text = (field: string, max = 100) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .max(max, `${field} must be at most ${max} characters`);

const email = (field: string) =>
  text(field, 254).toLowerCase().pipe(z.email(`${field} must be a valid email address`));

export const createTeacherSchema = z.object({
  name: text('Name'),
  subject: text('Subject'),
  email: email('Email'),
  // Phone-like text: digits, spaces, "+", "-" and brackets, with at least one digit.
  contactNumber: text('Contact number', 20).regex(
    /^(?=.*\d)[\d\s+()-]+$/,
    'Contact number may only contain digits, spaces, "+", "-" and brackets',
  ),
});

export const createClassSchema = z.object({
  level: z.enum(CLASS_LEVELS, { error: `Level must be one of: ${CLASS_LEVELS.join(', ')}` }),
  name: text('Class name'),
  teacherEmail: email('Teacher email'),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type CreateClassInput = z.infer<typeof createClassSchema>;

// Response shapes, exactly as defined in the API spec.
export type TeacherDto = CreateTeacherInput;
export type ClassDto = { level: string; name: string; formTeacher: { name: string } };
export type ListResponse<T> = { data: T[] };
export type ErrorResponse = { error: string };
