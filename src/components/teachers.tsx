'use client';

import { api } from '@/lib/api-client';
import { useForm } from '@/lib/hooks';
import { createTeacherSchema, SUBJECTS, type TeacherDto } from '@/lib/schemas';
import { type Column, ListPage } from './list-page';
import { FormLayout, PageHeader, SelectField, TextField } from './ui';

/** Shows 8-digit Singapore numbers as "6736 3939"; anything else as entered. */
const formatPhone = (n: string) => (/^\d{8}$/.test(n) ? `${n.slice(0, 4)} ${n.slice(4)}` : n);

const columns: Column<TeacherDto>[] = [
  { header: 'Name', width: '18.4%', cell: (t) => t.name },
  { header: 'Subject', width: '26.9%', cell: (t) => t.subject },
  { header: 'Email', width: '24.5%', cell: (t) => t.email },
  { header: 'Work Contact', cell: (t) => formatPhone(t.contactNumber) },
];

export function TeacherList() {
  return (
    <ListPage
      title="Teachers"
      noun="Teacher"
      addHref="/teachers/new"
      load={api.listTeachers}
      columns={columns}
      rowKey={(t) => t.email}
    />
  );
}

export function TeacherForm() {
  const { bind, ...form } = useForm({
    schema: createTeacherSchema,
    initial: { name: '', subject: '', email: '', contactNumber: '' },
    invalidMessages: {
      name: 'This name is invalid.',
      subject: 'Please select a subject.',
      email: 'This email address is invalid.',
      contactNumber: 'This work contact number is invalid.',
    },
    send: api.createTeacher,
    redirectTo: '/teachers',
    fieldForError: (err) => (err.status === 409 ? 'email' : null), // duplicate email
  });

  return (
    <>
      <PageHeader title="Add Teacher" />
      <FormLayout {...form} backHref="/teachers" submitLabel="Add Teacher">
        <TextField label="Name" placeholder="Name" autoComplete="name" {...bind('name')} />
        <SelectField label="Subject" placeholder="Select a subject" options={SUBJECTS} {...bind('subject')} />
        <TextField
          label="Email Address"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          {...bind('email')}
        />
        <TextField
          label="Work Contact Number"
          type="tel"
          placeholder="Work contact number"
          {...bind('contactNumber')}
        />
      </FormLayout>
    </>
  );
}
