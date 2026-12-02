'use client';

import type { ClassDto } from '@/lib';
import { api } from '@/lib/api-client';
import { useAsync } from '@/lib/use-async';
import { type Column, DataTable } from '../data-table';
import { ButtonLink, PageHeader, PlusIcon } from '../ui';

const columns: Column<ClassDto>[] = [
  { header: 'Class Level', width: '23.4%', cell: (c) => c.level },
  { header: 'Class Name', width: '23.4%', cell: (c) => c.name },
  { header: 'Form Teacher', cell: (c) => c.formTeacher.name },
];

export function ClassList() {
  const { reload, ...state } = useAsync(api.listClasses);
  const addButton = (
    <ButtonLink href="/classes/new">
      <PlusIcon />
      Add Class
    </ButtonLink>
  );
  const hasRows = state.status === 'success' && state.data.length > 0;

  return (
    <>
      <PageHeader title="Classes" action={hasRows && addButton} />
      <DataTable
        caption="Classes"
        columns={columns}
        state={state}
        onRetry={reload}
        rowKey={(c) => c.name}
        indexWidth="6.9%"
        empty={
          <>
            <p className="text-base font-semibold">There are no existing classes yet.</p>
            {addButton}
          </>
        }
      />
    </>
  );
}
