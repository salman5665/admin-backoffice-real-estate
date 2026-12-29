'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  History,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDateTime, formatEnumLabel } from '@/lib/formatters';

function ChangeDiffBadges({ changes }) {
  if (!changes) return null;
  const before = changes.before || {};
  const after = changes.after || {};
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  if (keys.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {keys.map((key) => (
        <span
          key={key}
          className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
        >
          <span className="font-medium text-slate-500">{key}:</span>
          {before[key] !== undefined ? (
            <span className="line-through text-rose-600">{String(before[key])}</span>
          ) : null}
          {before[key] !== undefined && after[key] !== undefined ? <span>→</span> : null}
          {after[key] !== undefined ? (
            <span className="font-semibold text-emerald-700">{String(after[key])}</span>
          ) : null}
        </span>
      ))}
    </div>
  );
}

export function AuditHistoryView() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchLogs = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
        });
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (actionFilter) params.set('action', actionFilter);

        const res = await fetch(`/api/audit-logs?${params.toString()}`, { signal });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json?.error?.message || 'Unable to load audit logs');
        }

        setItems(json.data.items);
        setPagination(json.data.pagination);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Network error while fetching audit history');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, pageSize, debouncedSearch, actionFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchLogs(controller.signal);
    return () => controller.abort();
  }, [fetchLogs]);

  function handleReset() {
    setPage(1);
    setSearch('');
    setDebouncedSearch('');
    setActionFilter('');
  }

  const startItem = pagination.totalItems === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const endItem = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Audit History</h2>
            <p className="text-xs text-slate-500">
              Complete log of property creations, edits, bulk status updates, archives, and deletions
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchLogs()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search audit history"
              placeholder="Search by property code, title, actor, or summary..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              className="h-9.5 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <select
            aria-label="Filter by audit action"
            value={actionFilter}
            onChange={(e) => {
              setPage(1);
              setActionFilter(e.target.value);
            }}
            className="h-9.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
          >
            <option value="">All Actions</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="BULK_STATUS_UPDATE">Bulk Status Update</option>
            <option value="BULK_ARCHIVE">Bulk Archive</option>
            <option value="DELETE">Delete</option>
          </select>

          {search || actionFilter ? (
            <Button variant="outline" size="md" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-2xs"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">Unable to load audit logs</h3>
          <p className="mt-1 text-xs text-slate-500">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => fetchLogs()}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading audit history"
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <History className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">No audit entries found</h3>
          <p className="mt-1 text-xs text-slate-500">
            No history records matched your current filter criteria.
          </p>
          {search || actionFilter ? (
            <Button variant="outline" size="sm" className="mt-4" onClick={handleReset}>
              Clear filters
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <ul className="divide-y divide-slate-100">
            {items.map((log) => (
              <li key={log.id} className="p-4 transition-colors hover:bg-slate-50/60">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={log.action}>{formatEnumLabel(log.action)}</Badge>
                    <span className="font-mono text-xs font-semibold text-emerald-700">
                      {log.propertyCode}
                    </span>
                    <span className="text-sm font-medium text-slate-900">{log.propertyTitle}</span>
                  </div>
                  <span className="text-xs text-slate-500">{formatDateTime(log.createdAt)}</span>
                </div>

                <p className="mt-1.5 text-xs text-slate-700">{log.summary}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  By <span className="font-medium text-slate-700">{log.actorName}</span> ({log.actorRole})
                </p>

                <ChangeDiffBadges changes={log.changes} />
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row">
            <p className="text-xs text-slate-600">
              Showing <span className="font-semibold text-slate-900">{startItem}</span>–
              <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
              <span className="font-semibold text-slate-900">{pagination.totalItems}</span> events
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs text-slate-600">
                Rows:
                <select
                  aria-label="Audit rows per page"
                  value={pagination.pageSize}
                  onChange={(e) => {
                    setPage(1);
                    setPageSize(Number(e.target.value));
                  }}
                  className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </label>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <span className="px-2 text-xs font-medium text-slate-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
