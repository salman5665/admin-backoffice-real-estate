'use client';

const TONE_CLASSES = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  UNDER_OFFER: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  RENTED: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  SOLD: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  ARCHIVED: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  RENT: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  SALE: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  CREATE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  UPDATE: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  BULK_STATUS_UPDATE: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  BULK_ARCHIVE: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  DELETE: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[tone] || TONE_CLASSES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
