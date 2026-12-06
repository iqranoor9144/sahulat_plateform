import { useEffect, useState } from 'react';
import { PageHeader, Loader, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';
import { formatCurrency, formatDate, STATUS_FLOW } from '../../utils/format';

const CATS = ['Home Services', 'Health', 'Bills', 'Tutoring'];
const AREAS = ['Gulshan-e-Iqbal', 'DHA', 'Clifton', 'North Nazimabad', 'Korangi', 'Saddar', 'Malir', 'Gulistan-e-Jauhar'];

export default function Reports() {
  const [f, setF] = useState({ q: '', status: '', category: '', area: '', from: '', to: '' });
  const [rows, setRows] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      api.get('/admin/bookings', { params }).then((r) => setRows(r.data.bookings));
    }, 250); // debounce typing
    return () => clearTimeout(t);
  }, [f]);

  const exportCsv = () => {
    const head = ['Tracking', 'Service', 'Category', 'Area', 'Customer', 'Provider', 'Status', 'Payment', 'Price', 'Created'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [head, ...rows.map((b) => [b.trackingNumber, b.service, b.category, b.area, b.customer?.name, b.provider?.name, b.status, b.paymentStatus, b.price, new Date(b.createdAt).toISOString()])].map((r) => r.map(esc).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'sahulat-bookings.csv';
    a.click();
  };
  return (
    <>
      <PageHeader title="Bookings and reports" sub="Search and filter every booking on the platform." action={<button className="btn-ghost" disabled={!rows?.length} onClick={exportCsv}>Export CSV</button>} />
      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="Search tracking number, service or address" aria-label="Search" value={f.q} onChange={set('q')} />
        <select className="input" aria-label="Status" value={f.status} onChange={set('status')}><option value="">All statuses</option>{[...STATUS_FLOW, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" aria-label="Category" value={f.category} onChange={set('category')}><option value="">All categories</option>{CATS.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" aria-label="Area" value={f.area} onChange={set('area')}><option value="">All areas</option>{AREAS.map((s) => <option key={s}>{s}</option>)}</select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <label className="flex items-center gap-2 text-sm">From <input type="date" className="input" value={f.from} onChange={set('from')} /></label>
          <label className="flex items-center gap-2 text-sm">To <input type="date" className="input" value={f.to} onChange={set('to')} /></label>
          <button className="btn-ghost" onClick={() => setF({ q: '', status: '', category: '', area: '', from: '', to: '' })}>Clear filters</button>
        </div>
      </div>
      {!rows ? <Loader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-paper text-ink/60"><tr>{['Tracking', 'Service', 'Area', 'Customer', 'Provider', 'Status', 'Price', 'Created'].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan="8" className="px-4 py-10 text-center text-ink/60">No bookings match these filters.</td></tr>}
              {rows.map((b) => (
                <tr key={b._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-semibold text-leaf">{b.trackingNumber}</td><td className="px-4 py-3">{b.service}</td><td className="px-4 py-3">{b.area}</td>
                  <td className="px-4 py-3">{b.customer?.name}</td><td className="px-4 py-3">{b.provider?.name || '-'}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td><td className="px-4 py-3">{formatCurrency(b.price)}</td><td className="px-4 py-3 text-ink/60">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
