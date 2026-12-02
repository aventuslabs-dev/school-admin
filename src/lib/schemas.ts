import { z } from 'zod';
import {
  CLASS_LEVELS,
  CONTACT_NUMBER_PATTERN,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  SUBJECTS,
} from './constants';

const requiredText = (field: string, max = MAX_NAME_LENGTH) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .max(max, `${field} must be at most ${max} characters`);

const email = (field: string) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .toLowerCase()
    .min(1, `${field} is required`)
    .max(MAX_EMAIL_LENGTH, `${field} must be at most ${MAX_EMAIL_LENGTH} characters`)
    .pipe(z.email(`${field} must be a valid email address`));

export const createTeacherSchema = z.object({
  name: requiredText('Name'),
  subject: z.enum(SUBJECTS, {
    error: `Subject must be one of: ${SUBJECTS.join(', ')}`,
  }),
  email: email('Email'),
  contactNumber: z
    .string({ error: 'Contact number is required' })
    .trim()
    .regex(
      CONTACT_NUMBER_PATTERN,
      'Contact number must be a valid 8-digit Singapore number (starting with 6, 8 or 9)',
    ),
});

export const createClassSchema = z.object({
  level: z.enum(CLASS_LEVELS, {
    error: `Level must be one of: ${CLASS_LEVELS.join(', ')}`,
  }),
  name: requiredText('Class name'),
  teacherEmail: email('Teacher email'),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type CreateClassInput = z.infer<typeof createClassSchema>;
