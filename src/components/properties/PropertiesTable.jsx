'use client';

import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  History,
  Pencil,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatArea, formatEnumLabel, formatPropertyPrice } from '@/lib/formatters';

export function PropertiesTable({
  items = [],
  pagination,
  loading,
  error,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onRetry,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onEditProperty,
  onViewAudit,
}) {
  const selectAllRef = useRef(null);
  const allOnPageSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.id));
  const someOnPageSelected =
    items.some((item) => selectedIds.includes(item.id)) && !allOnPageSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someOnPageSelected;
    }
  }, [someOnPageSelected]);

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-2xs"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-slate-900">Unable to load properties</h2>
        <p className="mt-1 text-xs text-slate-500">{error}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading property listings"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
      >
        <div className="divide-y divide-slate-100 p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 py-3.5">
              <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
              <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-200 sm:block" />
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Building2 className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-slate-900">No properties found</h2>
        <p className="mt-1 text-xs text-slate-500">
          No listings matched your current search or filter criteria.
        </p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onResetFilters}>
          Clear all filters
        </Button>
      </div>
    );
  }

  const startItem = (pagination.page - 1) * pagination.pageSize + 1;
  const endItem = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="w-10 px-4 py-3">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  aria-label="Select all properties on this page"
                  checked={allOnPageSelected}
                  onChange={onToggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
              </th>
              <th className="px-4 py-3">Property</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price &amp; Size</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Agent / Owner</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <tr
                  key={item.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.code}`}
                      checked={isSelected}
                      onChange={() => onToggleSelect(item.id)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-emerald-700">
                        {item.code}
                      </span>
                      <span className="font-medium text-slate-900">{item.title}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.locality}, {item.city}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={item.listingType}>{formatEnumLabel(item.listingType)}</Badge>
                      <span className="text-xs text-slate-600">
                        {formatEnumLabel(item.propertyType)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {formatPropertyPrice(item.price, item.listingType)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatArea(item.areaSqFt)}
                      {item.bedrooms > 0 ? ` · ${item.bedrooms} BHK` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={item.status}>{formatEnumLabel(item.status)}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-slate-800">{item.agentName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Owner: {item.ownerName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`History for ${item.code}`}
                        onClick={() => onViewAudit(item)}
                      >
                        <History className="h-3.5 w-3.5" />
                        History
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Edit ${item.code}`}
                        onClick={() => onEditProperty(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-slate-200 md:hidden">
        {items.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`space-y-2.5 p-4 ${isSelected ? 'bg-emerald-50/50' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    aria-label={`Select ${item.code}`}
                    checked={isSelected}
                    onChange={() => onToggleSelect(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700"
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold text-emerald-700">
                      {item.code}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">
                      {item.locality}, {item.city}
                    </p>
                  </div>
                </div>
                <Badge tone={item.status}>{formatEnumLabel(item.status)}</Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900">
                  {formatPropertyPrice(item.price, item.listingType)}
                </span>
                <span className="text-slate-500">
                  {formatEnumLabel(item.listingType)} · {formatArea(item.areaSqFt)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">Agent: {item.agentName}</span>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" onClick={() => onViewAudit(item)}>
                    <History className="h-3.5 w-3.5" />
                    History
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => onEditProperty(item)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Server-Side Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row">
        <p className="text-xs text-slate-600">
          Showing <span className="font-semibold text-slate-900">{startItem}</span>–
          <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
          <span className="font-semibold text-slate-900">{pagination.totalItems}</span> properties
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-slate-600">
            Rows:
            <select
              aria-label="Rows per page"
              value={pagination.pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700"
            >
              <option value={5}>5</option>
              <option value={8}>8</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </label>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => onPageChange(pagination.page - 1)}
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
              onClick={() => onPageChange(pagination.page + 1)}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
