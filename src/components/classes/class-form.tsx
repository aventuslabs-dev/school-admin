'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { CLASS_LEVELS, createClassSchema } from '@/lib';
import { api, ApiError } from '@/lib/api-client';
import { useAsync } from '@/lib/use-async';
import { useForm } from '@/lib/use-form';
import { Field, FormLayout, PageHeader, Select, TextInput } from '../ui';

const levelOptions = CLASS_LEVELS.map((l) => ({ value: l, label: l }));

/** Which form field a server-side rejection belongs to, so it can be shown inline. */
function fieldForApiError(err: ApiError): 'name' | 'teacherEmail' | null {
  if (err.status === 409) return /form teacher/i.test(err.message) ? 'teacherEmail' : 'name';
  if (err.status === 400 && /no teacher found/i.test(err.message)) return 'teacherEmail';
  return null;
}

export function ClassForm() {
  const router = useRouter();
  const teachers = useAsync(api.listTeachers);
  const { values, errors, setField, setFieldError, validate } = useForm(
    createClassSchema,
    { level: '', name: '', teacherEmail: '' },
    {
      level: 'Please select a class level.',
      name: 'This class name is invalid.',
      teacherEmail: 'Please assign a form teacher.',
    },
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const teacherOptions =
    teachers.status === 'success' ? teachers.data.map((t) => ({ value: t.email, label: t.name })) : [];
  const noTeachers = teachers.status === 'success' && teachers.data.length === 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    const input = validate();
    if (!input) return;

    setSubmitting(true);
    try {
      await api.createClass(input);
      router.push('/classes');
    } catch (err) {
      const field = err instanceof ApiError ? fieldForApiError(err) : null;
      if (field) {
        setFieldError(field, (err as ApiError).message);
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
      }
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader title="Add Class" />
      <FormLayout
        onSubmit={handleSubmit}
        error={submitError}
        backHref="/classes"
        submitLabel="Add Class"
        submitting={submitting}
      >
        <Field id="level" label="Class Level" error={errors.level}>
          <Select
            id="level"
            placeholder="Select a level"
            options={levelOptions}
            value={values.level}
            invalid={!!errors.level}
            onChange={(e) => setField('level', e.target.value)}
          />
        </Field>
        <Field id="name" label="Class Name" error={errors.name}>
          <TextInput
            id="name"
            placeholder="Class Name"
            value={values.name}
            invalid={!!errors.name}
            onChange={(e) => setField('name', e.target.value)}
          />
        </Field>
        <Field
          id="teacherEmail"
          label="Form Teacher"
          error={errors.teacherEmail}
          hint={
            teachers.status === 'error' ? (
              <span className="text-red-600">
                Could not load teachers.{' '}
                <button type="button" className="underline" onClick={teachers.reload}>
                  Retry
                </button>
              </span>
            ) : noTeachers ? (
              <>
                No existing teachers.{' '}
                <Link href="/teachers/new" className="font-medium text-brand-600 underline">
                  Add a teacher
                </Link>
              </>
            ) : undefined
          }
        >
          <Select
            id="teacherEmail"
            placeholder={teachers.status === 'loading' ? 'Loading teachers…' : 'Assign a form teacher'}
            options={teacherOptions}
            value={values.teacherEmail}
            invalid={!!errors.teacherEmail}
            disabled={teacherOptions.length === 0}
            onChange={(e) => setField('teacherEmail', e.target.value)}
          />
        </Field>
      </FormLayout>
    </>
  );
}
