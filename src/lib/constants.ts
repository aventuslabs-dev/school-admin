/**
 * Subjects offered by the school. The Figma "Add Teacher" screen uses a
 * dropdown, so the API only accepts values from this list.
 */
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
] as const;

export type Subject = (typeof SUBJECTS)[number];

/** Class levels offered by the school (primary school only). */
export const CLASS_LEVELS = [
  'Primary 1',
  'Primary 2',
  'Primary 3',
  'Primary 4',
  'Primary 5',
  'Primary 6',
] as const;

export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;

/** Singapore phone number: 8 digits, starting with 6 (landline), 8 or 9 (mobile). */
export const CONTACT_NUMBER_PATTERN = /^[689]\d{7}$/;
