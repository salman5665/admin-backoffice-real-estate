'use client';

export function PropertyStatsBar({ statusSummary = {} }) {
  const available = statusSummary.AVAILABLE || 0;
  const underOffer = statusSummary.UNDER_OFFER || 0;
  const closed = (statusSummary.RENTED || 0) + (statusSummary.SOLD || 0);
  const archived = statusSummary.ARCHIVED || 0;
  const total = available + underOffer + closed + archived;

  const cards = [
    { label: 'Total Inventory', value: total, hint: 'All agency records', accent: 'text-slate-900' },
    { label: 'Available', value: available, hint: 'Ready for viewing', accent: 'text-emerald-700' },
    { label: 'Under Offer', value: underOffer, hint: 'Active negotiations', accent: 'text-amber-700' },
    { label: 'Rented / Sold', value: closed, hint: 'Closed deals', accent: 'text-indigo-700' },
  ];

  return (
    <section aria-label="Inventory summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <p className="text-xs font-medium text-slate-500">{card.label}</p>
          <p className={`mt-1 text-2xl font-bold tracking-tight ${card.accent}`}>{card.value}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">{card.hint}</p>
        </div>
      ))}
    </section>
  );
}
