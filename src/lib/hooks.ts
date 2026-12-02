'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import type { z } from 'zod';
import { ApiError } from './api-client';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };

/** Loads data on mount; `reload` retries after an error. `load` must be a stable function. */
export function useAsync<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load().then(
      (data) => !cancelled && setState({ status: 'success', data }),
      (err: Error) => !cancelled && setState({ status: 'error', error: err.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, reload };
}

interface FormOptions<S extends z.ZodObject> {
  /** The same zod schema the API uses, so browser and server enforce identical rules. */
  schema: S;
  initial: Record<keyof z.input<S>, string>;
  /** UI wording for fields that are filled in but invalid (the schema's wording is API-oriented). */
  invalidMessages: Partial<Record<keyof z.input<S>, string>>;
  send: (input: z.infer<S>) => Promise<unknown>;
  /** Where to go after a successful submit. */
  redirectTo: string;
  /** Which field a server rejection belongs to, so it is shown inline instead of above the form. */
  fieldForError?: (err: ApiError) => keyof z.input<S> | null;
}

/** Form state, client-side validation, submission and server error display. */
export function useForm<S extends z.ZodObject>(options: FormOptions<S>) {
  type Field = keyof z.input<S>;
  const router = useRouter();
  const [values, setValues] = useState(options.initial);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** Props that connect an input to one form field. */
  const bind = (field: Field) => ({
    id: String(field),
    value: values[field],
    error: errors[field],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      setErrors((e) => ({ ...e, [field]: undefined }));
    },
  });

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const result = options.schema.safeParse(values);
    if (!result.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as Field;
        next[field] ??= values[field].trim()
          ? (options.invalidMessages[field] ?? issue.message)
          : 'This field is required.';
      }
      return setErrors(next);
    }

    setSubmitting(true);
    try {
      await options.send(result.data);
      router.push(options.redirectTo);
    } catch (err) {
      const field = err instanceof ApiError ? options.fieldForError?.(err) : null;
      const message = err instanceof Error ? err.message : 'Something went wrong';
      if (field) setErrors((e) => ({ ...e, [field]: message }));
      else setSubmitError(message);
      setSubmitting(false);
    }
  };

  return { bind, onSubmit, submitError, submitting };
}
