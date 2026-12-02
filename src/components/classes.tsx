'use client';

import Link from 'next/link';
import { api, type ApiError } from '@/lib/api-client';
import { useAsync, useForm } from '@/lib/hooks';
import { CLASS_LEVELS, type ClassDto, createClassSchema } from '@/lib/schemas';
import { type Column, ListPage } from './list-page';
import { FormLayout, PageHeader, SelectField, TextField } from './ui';

const columns: Column<ClassDto>[] = [
  { header: 'Class Level', width: '23.4%', cell: (c) => c.level },
  { header: 'Class Name', width: '23.4%', cell: (c) => c.name },
  { header: 'Form Teacher', cell: (c) => c.formTeacher.name },
];

/** Shows a server rejection under the field it concerns: unknown/taken teacher, or duplicate name. */
function fieldForError(err: ApiError): 'teacherEmail' | 'name' | null {
  if (/form teacher|no teacher found/i.test(err.message)) return 'teacherEmail';
  return err.status === 409 ? 'name' : null;
}

export function ClassList() {
  return (
    <ListPage
      title="Classes"
      noun="Class"
      addHref="/classes/new"
      load={api.listClasses}
      columns={columns}
      rowKey={(c) => c.name}
      indexWidth="6.9%"
    />
  );
}

export function ClassForm() {
  const { state: teachers, reload } = useAsync(api.listTeachers);
  const { bind, ...form } = useForm({
    schema: createClassSchema,
    initial: { level: '', name: '', teacherEmail: '' },
    invalidMessages: {
      level: 'Please select a class level.',
      name: 'This class name is invalid.',
      teacherEmail: 'Please assign a form teacher.',
    },
    send: api.createClass,
    redirectTo: '/classes',
    fieldForError,
  });

  const teacherOptions =
    teachers.status === 'success' ? teachers.data.map((t) => ({ value: t.email, label: t.name })) : [];

  const teacherHint =
    teachers.status === 'error' ? (
      <span className="text-red-600">
        Could not load teachers.{' '}
        <button type="button" className="underline" onClick={reload}>
          Retry
        </button>
      </span>
    ) : teachers.status === 'success' && teachers.data.length === 0 ? (
      <>
        No existing teachers.{' '}
        <Link href="/teachers/new" className="font-medium text-brand-600 underline">
          Add a teacher
        </Link>
      </>
    ) : null;

  return (
    <>
      <PageHeader title="Add Class" />
      <FormLayout {...form} backHref="/classes" submitLabel="Add Class">
        <SelectField label="Class Level" placeholder="Select a level" options={CLASS_LEVELS} {...bind('level')} />
        <TextField label="Class Name" placeholder="Class Name" {...bind('name')} />
        <SelectField
          label="Form Teacher"
          placeholder={teachers.status === 'loading' ? 'Loading teachers…' : 'Assign a form teacher'}
          options={teacherOptions}
          disabled={teacherOptions.length === 0}
          hint={teacherHint}
          {...bind('teacherEmail')}
        />
      </FormLayout>
    </>
  );
}
