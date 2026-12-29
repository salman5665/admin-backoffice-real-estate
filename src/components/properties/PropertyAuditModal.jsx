'use client';

import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  formatArea,
  formatDateTime,
  formatEnumLabel,
  formatPropertyPrice,
} from '@/lib/formatters';

function ChangeDiffPills({ changes }) {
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

export function PropertyAuditModal({ open, propertyId, onClose }) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !propertyId) return;
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/properties/${propertyId}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json?.error?.message || 'Unable to load property history');
        }
        if (!cancelled) {
          setProperty(json.data.property);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load history');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [open, propertyId]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={property ? `${property.code} — Audit Trail` : 'Property Audit Trail'}
      subtitle={property ? `${property.title} (${property.locality}, ${property.city})` : ''}
      maxWidth="max-w-2xl"
    >
      {loading ? (
        <div className="space-y-3 py-4" role="status" aria-busy="true">
          <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700"
        >
          {error}
        </div>
      ) : property ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-4">
            <div>
              <p className="text-slate-500">Status</p>
              <div className="mt-1">
                <Badge tone={property.status}>{formatEnumLabel(property.status)}</Badge>
              </div>
            </div>
            <div>
              <p className="text-slate-500">Price</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatPropertyPrice(property.price, property.listingType)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Size</p>
              <p className="mt-1 font-medium text-slate-800">{formatArea(property.areaSqFt)}</p>
            </div>
            <div>
              <p className="text-slate-500">Agent</p>
              <p className="mt-1 font-medium text-slate-800">{property.agentName}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <History className="h-3.5 w-3.5" />
              Change Log ({property.auditLogs?.length || 0})
            </h3>

            {!property.auditLogs || property.auditLogs.length === 0 ? (
              <p className="rounded-lg border border-slate-200 p-4 text-center text-xs text-slate-500">
                No audit entries recorded for this listing yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {property.auditLogs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone={log.action}>{formatEnumLabel(log.action)}</Badge>
                        <span className="font-semibold text-slate-800">{log.actorName}</span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-700">{log.summary}</p>
                    <ChangeDiffPills changes={log.changes} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-3">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
