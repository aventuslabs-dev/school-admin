'use client';

import type { TeacherDto } from '@/lib';
import { api } from '@/lib/api-client';
import { useAsync } from '@/lib/use-async';
import { type Column, DataTable } from '../data-table';
import { ButtonLink, PageHeader } from '../ui';

const columns: Column<TeacherDto>[] = [
  { header: 'Name', cell: (t) => t.name },
  { header: 'Subject', cell: (t) => t.subject },
  { header: 'Email', cell: (t) => t.email },
  { header: 'Work Contact', cell: (t) => t.contactNumber },
];

export function TeacherList() {
  const { reload, ...state } = useAsync(api.listTeachers);
  const addButton = <ButtonLink href="/teachers/new">+ Add Teacher</ButtonLink>;
  const hasRows = state.status === 'success' && state.data.length > 0;

  return (
    <>
      <PageHeader title="Teachers" action={hasRows && addButton} />
      <DataTable
        caption="Teachers"
        columns={columns}
        state={state}
        onRetry={reload}
        rowKey={(t) => t.email}
        empty={
          <>
            <p className="text-slate-600">There are no existing teachers yet.</p>
            {addButton}
          </>
        }
      />
    </>
  );
}
