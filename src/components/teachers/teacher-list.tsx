'use client';

import type { TeacherDto } from '@/lib';
import { api } from '@/lib/api-client';
import { formatContactNumber } from '@/lib/format';
import { useAsync } from '@/lib/use-async';
import { type Column, DataTable } from '../data-table';
import { ButtonLink, PageHeader, PlusIcon } from '../ui';

const columns: Column<TeacherDto>[] = [
  { header: 'Name', width: '18.4%', cell: (t) => t.name },
  { header: 'Subject', width: '26.9%', cell: (t) => t.subject },
  { header: 'Email', width: '24.5%', cell: (t) => t.email },
  { header: 'Work Contact', cell: (t) => formatContactNumber(t.contactNumber) },
];

export function TeacherList() {
  const { reload, ...state } = useAsync(api.listTeachers);
  const addButton = (
    <ButtonLink href="/teachers/new">
      <PlusIcon />
      Add Teacher
    </ButtonLink>
  );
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
            <p className="text-base font-semibold">There are no existing teachers yet.</p>
            {addButton}
          </>
        }
      />
    </>
  );
}
