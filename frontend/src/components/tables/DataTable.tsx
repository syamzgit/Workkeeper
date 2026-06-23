import { ReactNode, useMemo, useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { Skeleton } from "@/components/UI";

// ── Types ─────────────────────────────────────────────────────
type DataRow = Record<string, unknown>;

interface Column<T extends object> {
  key: string;
  label: string;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  keyField: Extract<keyof T, string>;
  emptyMessage?: string;
  pageSize?: number;
  loading?: boolean;
}

// ── Component ─────────────────────────────────────────────────
export const DataTable = <T extends object>({
  columns,
  data,
  keyField,
  emptyMessage = "No data found",
  pageSize = 10,
  loading = false,
}: DataTableProps<T>) => {
  const [sortKey, setSortKey] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);

  // ── Sort ──
  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = (a as DataRow)[sortKey];
      const bv = (b as DataRow)[sortKey];
      if (av == null || bv == null) return 0;
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  // ── Paginate ──
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice(page * pageSize, (page + 1) * pageSize);

  // Reset to page 0 when data changes
  if (page >= totalPages && page !== 0) setPage(0);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-dark-700">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-dark-800/80">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3"><Skeleton variant="text" className="h-3 w-16" /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 dark:border-dark-700/50">
                {columns.map((col, ci) => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {ci === 0 && <Skeleton variant="circle" className="h-8 w-8 shrink-0" />}
                      <Skeleton variant="text" className={`h-4 ${ci === 0 ? "w-32" : "w-20"}`} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ── Empty state ──
  if (data.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-dark-700">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-dark-800/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                  className={`
                    px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider
                    ${col.sortable ? "cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200 transition-colors" : ""}
                  `}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      sortKey === col.key
                        ? sortDir === "asc"
                          ? <ChevronUp className="h-3.5 w-3.5 text-primary-500" />
                          : <ChevronDown className="h-3.5 w-3.5 text-primary-500" />
                        : <ChevronsUpDown className="h-3.5 w-3.5 opacity-30" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-dark-700/50">
            {paginated.map((row, index) => {
              const rowRecord = row as DataRow;
              const rowKey = rowRecord[keyField];
              return (
                <tr
                  key={typeof rowKey === "string" || typeof rowKey === "number" ? rowKey : index}
                  className="bg-white dark:bg-dark-800 hover:bg-gray-50/50 dark:hover:bg-dark-700/50 transition-colors duration-100"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      {col.render ? col.render(row) : String(rowRecord[col.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <p className="text-gray-500 dark:text-gray-400">
            Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, sorted.length)} of {sorted.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                  i === page
                    ? "bg-primary-600 text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page === totalPages - 1}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
