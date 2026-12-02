import type { ReactNode } from 'react';
import { Button, Card } from './ui';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
}

type TableState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T[] };

/**
 * Table with a leading "#" column plus loading, error and empty states.
 */
export function DataTable<T>({
  columns,
  state,
  onRetry,
  empty,
  rowKey,
  caption,
}: {
  columns: Column<T>[];
  state: TableState<T>;
  onRetry: () => void;
  empty: ReactNode;
  rowKey: (row: T) => string;
  caption: string;
}) {
  if (state.status === 'loading') {
    return <Card className="p-10 text-center text-sm text-slate-500">Loading…</Card>;
  }
  if (state.status === 'error') {
    return (
      <Card className="space-y-3 p-10 text-center">
        <p className="text-sm text-red-600">{state.error}</p>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </Card>
    );
  }
  if (state.data.length === 0) {
    return <Card className="space-y-4 p-10 text-center">{empty}</Card>;
  }

  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th scope="col" className="w-12 px-4 py-3">
              #
            </th>
            {columns.map((c) => (
              <th key={c.header} scope="col" className="px-4 py-3">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {state.data.map((row, index) => (
            <tr key={rowKey(row)} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-slate-500">{index + 1}</td>
              {columns.map((c) => (
                <td key={c.header} className="px-4 py-3">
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
