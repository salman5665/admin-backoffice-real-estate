'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatEnumLabel } from '@/lib/formatters';

export function BulkConfirmModal({
  open,
  pendingAction,
  selectedProperties = [],
  onClose,
  onConfirmed,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!open || !pendingAction) return null;

  const count = selectedProperties.length;
  const isDelete = pendingAction.action === 'DELETE';
  const isArchive = pendingAction.action === 'ARCHIVE';

  const actionTitle = isDelete
    ? `Delete ${count} ${count === 1 ? 'property' : 'properties'}?`
    : isArchive
      ? `Archive ${count} ${count === 1 ? 'property' : 'properties'}?`
      : `Update status to "${formatEnumLabel(pendingAction.status)}"?`;

  const actionDescription = isDelete
    ? 'This will permanently remove the selected property listings. An audit log snapshot will remain in Audit History.'
    : isArchive
      ? 'Selected properties will be moved to Archived status and recorded in Audit History.'
      : `Selected properties will be updated to ${formatEnumLabel(pendingAction.status)} and recorded in Audit History.`;

  async function handleConfirm() {
    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/properties/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: selectedProperties.map((p) => p.id),
          action: pendingAction.action,
          ...(pendingAction.status ? { status: pendingAction.status } : {}),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || 'Bulk action failed');
      }

      onConfirmed(json.data);
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Unable to execute bulk action');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title={actionTitle}
      subtitle="Please confirm this bulk operation before changes are saved."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {errorMessage}
          </div>
        ) : null}

        <div
          className={`flex items-start gap-3 rounded-lg border p-3 text-xs ${
            isDelete
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{actionDescription}</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Selected Listings ({count})
          </p>
          <ul className="max-h-36 space-y-1.5 overflow-y-auto text-xs">
            {selectedProperties.slice(0, 6).map((prop) => (
              <li key={prop.id} className="flex items-center justify-between gap-2 text-slate-700">
                <span className="truncate">
                  <span className="font-mono font-semibold text-emerald-700">{prop.code}</span>{' '}
                  {prop.title}
                </span>
                <span className="shrink-0 text-[11px] text-slate-500">
                  {formatEnumLabel(prop.status)}
                </span>
              </li>
            ))}
            {count > 6 ? (
              <li className="text-[11px] font-medium text-slate-500">
                ...and {count - 6} more listings
              </li>
            ) : null}
          </ul>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant={isDelete ? 'danger' : 'primary'}
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting
              ? 'Applying...'
              : isDelete
                ? `Confirm Delete (${count})`
                : `Confirm Update (${count})`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
