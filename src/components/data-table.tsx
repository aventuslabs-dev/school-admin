import type { ReactNode } from 'react';
import { Button, Card } from './ui';

export interface Column<T> {
  header: string;
  /** Column width as a CSS length, matching the design's column positions. */
  width?: string;
  cell: (row: T) => ReactNode;
}

type TableState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T[] };

function Placeholder({ children }: { children: ReactNode }) {
  return (
    <Card className="flex min-h-[633px] flex-col items-center justify-center gap-6 p-8 text-center">
      {children}
    </Card>
  );
}

/** Table with a leading "#" column plus loading, error and empty states. */
export function DataTable<T>({
  columns,
  state,
  onRetry,
  empty,
  rowKey,
  caption,
  indexWidth = '6%',
}: {
  indexWidth?: string;
  columns: Column<T>[];
  state: TableState<T>;
  onRetry: () => void;
  empty: ReactNode;
  rowKey: (row: T) => string;
  caption: string;
}) {
  if (state.status === 'loading') {
    return (
      <Placeholder>
        <p className="text-base text-[#737373]">Loading…</p>
      </Placeholder>
    );
  }
  if (state.status === 'error') {
    return (
      <Placeholder>
        <p className="text-base text-[#e5242a]">{state.error}</p>
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </Placeholder>
    );
  }
  if (state.data.length === 0) {
    return <Placeholder>{empty}</Placeholder>;
  }

  return (
    <Card className="overflow-x-auto p-8">
      <table className="w-full min-w-[640px] table-fixed text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          <col style={{ width: indexWidth }} />
          {columns.map((c) => (
            <col key={c.header} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead className="bg-[#f5f5f5]">
          <tr className="h-[51px]">
            <th scope="col" className="px-4 font-semibold">
              #
            </th>
            {columns.map((c) => (
              <th key={c.header} scope="col" className="px-4 font-semibold">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {state.data.map((row, index) => (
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
