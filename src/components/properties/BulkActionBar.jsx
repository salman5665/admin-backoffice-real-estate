'use client';

import { useState } from 'react';
import { Archive, CheckSquare, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function BulkActionBar({ selectedCount, onRequestAction, onClearSelection }) {
  const [targetStatus, setTargetStatus] = useState('UNDER_OFFER');

  if (selectedCount === 0) return null;

  return (
    <section
      role="region"
      aria-label="Bulk actions"
      className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-2.5">
        <CheckSquare className="h-4 w-4 text-emerald-700" />
        <p className="text-sm font-semibold text-emerald-950">
          {selectedCount} {selectedCount === 1 ? 'property' : 'properties'} selected
        </p>
        <button
          type="button"
          onClick={onClearSelection}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Bulk target status"
            value={targetStatus}
            onChange={(e) => setTargetStatus(e.target.value)}
            className="h-8 rounded-lg border border-emerald-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
          >
            <option value="AVAILABLE">Available</option>
            <option value="UNDER_OFFER">Under Offer</option>
            <option value="RENTED">Rented</option>
            <option value="SOLD">Sold</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onRequestAction({ action: 'UPDATE_STATUS', status: targetStatus })}
          >
            Apply Status
          </Button>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onRequestAction({ action: 'ARCHIVE' })}
        >
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>

        <Button
          variant="danger"
          size="sm"
          onClick={() => onRequestAction({ action: 'DELETE' })}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>
    </section>
  );
}
