'use client';

import { Plus, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function PropertyFiltersBar({
  filters,
  cities = [],
  onFilterChange,
  onReset,
  onAddClick,
}) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.status) ||
    Boolean(filters.listingType) ||
    Boolean(filters.propertyType) ||
    Boolean(filters.city);

  return (
    <section
      aria-label="Search and filter properties"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            aria-label="Search properties"
            placeholder="Search by code (PROP-101), title, locality, agent, or owner..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="h-9.5 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveFilters ? (
            <Button variant="outline" size="md" onClick={onReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          ) : null}
          <Button variant="primary" size="md" onClick={onAddClick}>
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="UNDER_OFFER">Under Offer</option>
          <option value="RENTED">Rented</option>
          <option value="SOLD">Sold</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <select
          aria-label="Filter by listing type"
          value={filters.listingType}
          onChange={(e) => onFilterChange('listingType', e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="">Rent &amp; Sale</option>
          <option value="RENT">For Rent</option>
          <option value="SALE">For Sale</option>
        </select>

        <select
          aria-label="Filter by property type"
          value={filters.propertyType}
          onChange={(e) => onFilterChange('propertyType', e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="">All Property Types</option>
          <option value="APARTMENT">Apartment</option>
          <option value="VILLA">Villa</option>
          <option value="COMMERCIAL">Commercial</option>
          <option value="PLOT">Plot</option>
        </select>

        <select
          aria-label="Filter by city"
          value={filters.city}
          onChange={(e) => onFilterChange('city', e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="">All Cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort properties"
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            onFilterChange('sort', { sortBy, sortOrder });
          }}
          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="price:desc">Price: High to Low</option>
          <option value="price:asc">Price: Low to High</option>
          <option value="areaSqFt:desc">Largest Area First</option>
          <option value="code:asc">Code (A → Z)</option>
        </select>
      </div>
    </section>
  );
}
