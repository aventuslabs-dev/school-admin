'use client';

import { useState } from 'react';
import type { z } from 'zod';

type FieldErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Minimal form state backed by the same zod schema the API uses, so the
 * browser and server enforce identical rules.
 */
export function useForm<S extends z.ZodObject>(schema: S, initial: Record<keyof z.input<S>, string>) {
  type Values = typeof initial;
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldErrors<Values>>({});

  const setField = (field: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /** Returns parsed data, or null after recording the first error per field. */
  const validate = (): z.infer<S> | null => {
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next: FieldErrors<Values> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof Values | undefined;
      if (field !== undefined && !next[field]) next[field] = issue.message;
    }
    setErrors(next);
    return null;
  };

  return { values, errors, setField, validate };
}
