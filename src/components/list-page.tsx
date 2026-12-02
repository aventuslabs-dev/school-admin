'use client';

import type { ReactNode } from 'react';
import { useAsync } from '@/lib/hooks';
import { Button, ButtonLink, Card, PageHeader, PlusIcon } from './ui';

export interface Column<T> {
  header: string;
  /** CSS width, matching the column positions in the design. */
  width?: string;
  cell: (row: T) => ReactNode;
}

/** A page with a title, an "Add …" button and a numbered table, plus loading, error and empty states. */
export function ListPage<T>(props: {
  title: string;
  noun: string;
  addHref: string;
  load: () => Promise<T[]>;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  indexWidth?: string;
}) {
  const { state, reload } = useAsync(props.load);
  const addButton = (
    <ButtonLink href={props.addHref}>
      <PlusIcon />
      Add {props.noun}
    </ButtonLink>
  );

  return (
    <>
      <PageHeader title={props.title} action={state.status === 'success' && state.data.length > 0 && addButton} />
      {state.status === 'loading' ? (
        <Placeholder>
          <p className="text-[#737373]">Loading…</p>
        </Placeholder>
      ) : state.status === 'error' ? (
        <Placeholder>
          <p className="text-[#e5242a]">{state.error}</p>
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        </Placeholder>
      ) : state.data.length === 0 ? (
        <Placeholder>
          <p className="font-semibold">There are no existing {props.title.toLowerCase()} yet.</p>
          {addButton}
        </Placeholder>
      ) : (
        <Table rows={state.data} {...props} />
      )}
    </>
  );
}

function Placeholder({ children }: { children: ReactNode }) {
  return (
    <Card className="flex min-h-[633px] flex-col items-center justify-center gap-6 p-8 text-center">{children}</Card>
  );
}

function Table<T>({ title, rows, columns, rowKey, indexWidth = '6%' }: {
  title: string;
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  indexWidth?: string;
}) {
  return (
    <Card className="overflow-x-auto p-8">
      <table className="w-full min-w-[640px] table-fixed text-left text-sm">
        <caption className="sr-only">{title}</caption>
        <colgroup>
          <col style={{ width: indexWidth }} />
          {columns.map((c) => (
            <col key={c.header} style={{ width: c.width }} />
          ))}
        </colgroup>
        <thead className="bg-[#f5f5f5]">
          <tr className="h-[51px]">
            {['#', ...columns.map((c) => c.header)].map((header) => (
              <th key={header} scope="col" className="px-4 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row)} className="h-[52px] border-b border-line">
              <td className="px-4">{index + 1}</td>
              {columns.map((c) => (
                <td key={c.header} className="truncate px-4">
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
