/**
 * Subjects suggested by the "Add Teacher" dropdown. The API accepts any
 * subject name; this list only drives the UI.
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

export const MAX_CONTACT_NUMBER_LENGTH = 20;

/** Phone-like text: digits, spaces, "+", "-" and brackets, containing at least one digit. */
export const CONTACT_NUMBER_PATTERN = /^(?=.*\d)[\d\s+()-]+$/;
