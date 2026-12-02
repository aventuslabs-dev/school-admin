'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { createTeacherSchema, SUBJECTS } from '@/lib';
import { api, ApiError } from '@/lib/api-client';
import { useForm } from '@/lib/use-form';
import { Field, FormLayout, PageHeader, Select, TextInput } from '../ui';

const subjectOptions = SUBJECTS.map((s) => ({ value: s, label: s }));

export function TeacherForm() {
  const router = useRouter();
  const { values, errors, setField, setFieldError, validate } = useForm(
    createTeacherSchema,
    { name: '', subject: '', email: '', contactNumber: '' },
    {
      name: 'This name is invalid.',
      subject: 'Please select a subject.',
      email: 'This email address is invalid.',
      contactNumber: 'This work contact number is invalid.',
    },
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    const input = validate();
    if (!input) return;

    setSubmitting(true);
    try {
      await api.createTeacher(input);
      router.push('/teachers');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldError('email', err.message); // duplicate email
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
      }
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader title="Add Teacher" />
      <FormLayout
        onSubmit={handleSubmit}
        error={submitError}
        backHref="/teachers"
        submitLabel="Add Teacher"
        submitting={submitting}
      >
        <Field id="name" label="Name" error={errors.name}>
          <TextInput
            id="name"
            placeholder="Name"
            autoComplete="name"
            value={values.name}
            invalid={!!errors.name}
            onChange={(e) => setField('name', e.target.value)}
          />
        </Field>
        <Field id="subject" label="Subject" error={errors.subject}>
          <Select
            id="subject"
            placeholder="Select a subject"
            options={subjectOptions}
            value={values.subject}
            invalid={!!errors.subject}
            onChange={(e) => setField('subject', e.target.value)}
          />
        </Field>
        <Field id="email" label="Email Address" error={errors.email}>
          <TextInput
            id="email"
            type="email"
            placeholder="Email address"
            autoComplete="email"
            value={values.email}
            invalid={!!errors.email}
            onChange={(e) => setField('email', e.target.value)}
          />
        </Field>
        <Field id="contactNumber" label="Work Contact Number" error={errors.contactNumber}>
          <TextInput
            id="contactNumber"
            type="tel"
            inputMode="numeric"
            placeholder="Work contact number"
            value={values.contactNumber}
            invalid={!!errors.contactNumber}
            onChange={(e) => setField('contactNumber', e.target.value)}
          />
        </Field>
      </FormLayout>
    </>
  );
}
