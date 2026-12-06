import { formatCurrency, formatDate } from '../../utils/format';

export default function ReceiptView({ r }) {
  const rows = [
    ['Service', `${r.service} (${r.category})`], ['Booked by', r.customer?.name], ['Provider', r.provider?.name || 'Not assigned'],
    ['Location', `${r.address}, ${r.area}`], ['Scheduled for', formatDate(r.scheduledAt)], ['Booking status', r.status],
    ['Payment reference', r.reference], ['Paid on', formatDate(r.paidAt)],
  ];
  return (
    <div className="card mx-auto max-w-xl overflow-hidden print:border-0">
      <div className="bg-ink px-6 py-5 text-white">
        <p className="font-display text-xl font-extrabold">Sahulat<span className="text-marigold">.</span> receipt</p>
        <p className="mt-1 text-sm text-white/70">Tracking number {r.trackingNumber}</p>
      </div>
      <dl className="divide-y divide-line px-6">
        {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>))}
      </dl>
      <div className="flex items-center justify-between bg-leaf-soft px-6 py-4">
        <span className="font-semibold">Total paid (simulated)</span>
        <span className="font-display text-2xl font-extrabold text-leaf-dark">{formatCurrency(r.amount)}</span>
      </div>
    </div>
  );
}
