import type { ReactNode } from "react";
import { Empty, ErrorState, Spinner } from "../states";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl sm:text-3xl">{title}</h1>{children}</div>;
}

export const Panel = ({ title, children }: { title?: string; children: ReactNode }) => (
  <section className="min-w-0 rounded-box border border-line bg-white p-4">
    {title && <h2 className="mb-3 text-lg sm:text-lg">{title}</h2>}
    {children}
  </section>
);

export const Stats = ({ items }: { items: [string, string | number][] }) => (
  <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
    {items.map(([name, value]) => (
      <div key={name} className="rounded-box border border-line bg-white p-4">
        <dt className="text-sm text-muted">{name}</dt>
        <dd className="mt-1 font-display text-2xl font-bold text-leaf">{value}</dd>
      </div>
    ))}
  </dl>
);

export interface Column<T> { header: string; cell: (row: T) => ReactNode }

/** A table on wide screens and stacked cards on phones. */
export function DataTable<T extends { _id: string }>({ columns, rows, empty }: { columns: Column<T>[]; rows: T[]; empty: string }) {
  if (!rows.length) return <Empty title={empty} />;
  return (
    <div className="rounded-box md:overflow-x-auto md:border md:border-line md:bg-white">
      <table className="w-full text-left text-sm max-md:block">
        <thead className="bg-leaf/5 max-md:hidden">
          <tr>{columns.map((c) => <th key={c.header} className="px-3 py-3 font-semibold whitespace-nowrap">{c.header}</th>)}</tr>
        </thead>
        <tbody className="max-md:grid max-md:gap-3">
          {rows.map((row) => (
            <tr key={row._id} className="border-t border-line max-md:block max-md:rounded-box max-md:border max-md:bg-white max-md:p-3">
              {columns.map((c) => (
                <td key={c.header} className="px-3 py-3 align-middle max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:text-right">
                  <span className="text-left font-semibold md:hidden">{c.header}</span>
                  <span>{c.cell(row)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared loading and error handling around fetched data. */
export function Loaded<T>({ state, children }: { state: { data?: T; error?: string; loading: boolean; reload: () => void }; children: (data: T) => ReactNode }) {
  // Keep showing the previous data while reloading, so dialogs and forms are not reset.
  if (state.data) return <>{children(state.data)}</>;
  if (state.error) return <ErrorState message={state.error} retry={state.reload} />;
  return <Spinner />;
}
