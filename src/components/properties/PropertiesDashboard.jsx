'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatEnumLabel } from '@/lib/formatters';
import { BulkActionBar } from './BulkActionBar';
import { BulkConfirmModal } from './BulkConfirmModal';
import { PropertiesTable } from './PropertiesTable';
import { PropertyAuditModal } from './PropertyAuditModal';
import { PropertyFiltersBar } from './PropertyFiltersBar';
import { PropertyFormModal } from './PropertyFormModal';
import { PropertyStatsBar } from './PropertyStatsBar';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  listingType: '',
  propertyType: '',
  city: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export function PropertiesDashboard() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 8,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [meta, setMeta] = useState({ cities: [], statusSummary: {} });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [pendingBulkAction, setPendingBulkAction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [auditPropertyId, setAuditPropertyId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchProperties = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
        });

        if (debouncedSearch) params.set('search', debouncedSearch);
        if (filters.status) params.set('status', filters.status);
        if (filters.listingType) params.set('listingType', filters.listingType);
        if (filters.propertyType) params.set('propertyType', filters.propertyType);
        if (filters.city) params.set('city', filters.city);

        const res = await fetch(`/api/properties?${params.toString()}`, { signal });
        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json?.error?.message || 'Failed to fetch properties');
        }

        setItems(json.data.items);
        setPagination(json.data.pagination);
        setMeta(json.data.meta);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Network error while fetching properties');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [
      page,
      pageSize,
      debouncedSearch,
      filters.status,
      filters.listingType,
      filters.propertyType,
      filters.city,
      filters.sortBy,
      filters.sortOrder,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProperties(controller.signal);
    return () => controller.abort();
  }, [fetchProperties]);

  const selectedProperties = useMemo(
    () => items.filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds]
  );

  function handleFilterChange(key, value) {
    setPage(1);
    setSelectedIds([]);
    if (key === 'sort') {
      setFilters((prev) => ({ ...prev, sortBy: value.sortBy, sortOrder: value.sortOrder }));
      return;
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setPage(1);
    setSelectedIds([]);
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  }

  function handleToggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleToggleSelectAll() {
    const pageIds = items.map((item) => item.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pageIds);
    }
  }

  function showToast(message) {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  }

  function handleSaved(savedProperty, wasEditing) {
    showToast(
      wasEditing
        ? `Updated ${savedProperty.code} (${savedProperty.title})`
        : `Created ${savedProperty.code} (${savedProperty.title})`
    );
    fetchProperties();
  }

  function handleBulkConfirmed(result) {
    setSelectedIds([]);
    if (result.action === 'DELETE') {
      showToast(`Deleted ${result.affectedCount} properties and recorded audit logs.`);
    } else if (result.action === 'ARCHIVE') {
      showToast(`Archived ${result.affectedCount} properties and recorded audit logs.`);
    } else {
      showToast(
        `Updated ${result.affectedCount} properties to ${formatEnumLabel(result.targetStatus)}.`
      );
    }
    fetchProperties();
  }

  return (
    <div className="space-y-5">
      {toastMessage ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {toastMessage}
        </div>
      ) : null}

      <PropertyStatsBar statusSummary={meta.statusSummary} />

      <PropertyFiltersBar
        filters={filters}
        cities={meta.cities}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        onAddClick={() => {
          setEditingProperty(null);
          setModalOpen(true);
        }}
      />

      <BulkActionBar
        selectedCount={selectedProperties.length}
        onRequestAction={(actionSpec) => setPendingBulkAction(actionSpec)}
        onClearSelection={() => setSelectedIds([])}
      />

      <PropertiesTable
        items={items}
        pagination={pagination}
        loading={loading}
        error={error}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onRetry={() => fetchProperties()}
        onResetFilters={handleResetFilters}
        onPageChange={(nextPage) => {
          setSelectedIds([]);
          setPage(nextPage);
        }}
        onPageSizeChange={(nextSize) => {
          setSelectedIds([]);
          setPage(1);
          setPageSize(nextSize);
        }}
        onEditProperty={(prop) => {
          setEditingProperty(prop);
          setModalOpen(true);
        }}
        onViewAudit={(prop) => setAuditPropertyId(prop.id)}
      />

      <PropertyFormModal
        open={modalOpen}
        property={editingProperty}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />

      <BulkConfirmModal
        open={Boolean(pendingBulkAction)}
        pendingAction={pendingBulkAction}
        selectedProperties={selectedProperties}
        onClose={() => setPendingBulkAction(null)}
        onConfirmed={handleBulkConfirmed}
      />

      <PropertyAuditModal
        open={Boolean(auditPropertyId)}
        propertyId={auditPropertyId}
        onClose={() => setAuditPropertyId(null)}
      />
    </div>
  );
}
