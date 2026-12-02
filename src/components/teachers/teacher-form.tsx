'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { createTeacherSchema, SUBJECTS } from '@/lib';
import { api } from '@/lib/api-client';
import { useForm } from '@/lib/use-form';
import { Alert, Button, ButtonLink, Card, Field, PageHeader, Select, TextInput } from '../ui';

const subjectOptions = SUBJECTS.map((s) => ({ value: s, label: s }));

export function TeacherForm() {
  const router = useRouter();
  const { values, errors, setField, validate } = useForm(createTeacherSchema, {
    name: '',
    subject: '',
    email: '',
    contactNumber: '',
  });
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
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader title="Add Teacher" />
      <Card className="max-w-xl p-6">
        {submitError && <Alert>{submitError}</Alert>}
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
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
              maxLength={8}
              value={values.contactNumber}
              invalid={!!errors.contactNumber}
              onChange={(e) => setField('contactNumber', e.target.value)}
            />
          </Field>
          <div className="flex justify-between gap-3 pt-2">
            <ButtonLink href="/teachers" variant="secondary">
              Back
            </ButtonLink>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add Teacher'}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
