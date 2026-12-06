import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { StatusBadge, ErrorNote } from '../common/UI';
import StatusTimeline from './StatusTimeline';
import { changeStatus } from '../../redux/slices/bookingSlice';
import { payBooking } from '../../redux/slices/walletSlice';
import { formatCurrency, formatDate, NEXT_STATUS } from '../../utils/format';

export default function BookingCard({ booking: b, role }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  // One idempotency key per payment attempt: a retry after a network error reuses it, so it can never charge twice
  const payKey = useRef(crypto.randomUUID());

  const run = async (action) => {
    setBusy(true); setErr('');
    const r = await dispatch(action);
    if (r.error) setErr(r.payload || 'Something went wrong');
    return r;
  };
  const pay = async () => { const r = await run(payBooking({ bookingId: b._id, key: payKey.current })); if (!r.error) payKey.current = crypto.randomUUID(); setBusy(false); };
  const move = async (status) => { await run(changeStatus({ id: b._id, status })); setBusy(false); };

  const canCancel = (role === 'customer' && ['Requested', 'Accepted'].includes(b.status)) || (role === 'provider' && ['Accepted', 'On the way'].includes(b.status));
  const next = role === 'provider' ? NEXT_STATUS[b.status] : null;

  return (
    <article className="card p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display text-sm font-bold text-leaf">{b.trackingNumber}</p>
          <h3 className="text-lg font-bold">{b.service}</h3>
          <p className="text-sm text-ink/60">{b.category} in {b.area}</p>
        </div>
        <div className="flex items-center gap-2"><StatusBadge status={b.status} /><StatusBadge status={b.paymentStatus} /></div>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div><dt className="inline text-ink/60">When: </dt><dd className="inline">{formatDate(b.scheduledAt)}</dd></div>
        <div><dt className="inline text-ink/60">Price: </dt><dd className="inline font-semibold">{formatCurrency(b.price)}</dd></div>
        <div className="sm:col-span-2"><dt className="inline text-ink/60">Address: </dt><dd className="inline">{b.address}</dd></div>
        {role === 'customer' && <div><dt className="inline text-ink/60">Provider: </dt><dd className="inline">{b.provider?.name || 'Waiting for a provider'}</dd></div>}
        {role === 'provider' && <div><dt className="inline text-ink/60">Customer: </dt><dd className="inline">{b.customer?.name}{b.customer?.phone ? `, ${b.customer.phone}` : ''}</dd></div>}
        {b.notes && <div className="sm:col-span-2"><dt className="inline text-ink/60">Notes: </dt><dd className="inline">{b.notes}</dd></div>}
      </dl>
      <ErrorNote msg={err} />
      <div className="mt-4 flex flex-wrap gap-2">
        {role === 'customer' && b.paymentStatus === 'Unpaid' && b.status !== 'Cancelled' && <button disabled={busy} onClick={pay} className="btn-primary">Pay {formatCurrency(b.price)} from wallet</button>}
        {b.paymentStatus === 'Paid' && <Link to={`/receipt/${b._id}`} className="btn-ghost">View receipt</Link>}
        {next && <button disabled={busy} onClick={() => move(next)} className="btn-primary">Mark as {next}</button>}
        {canCancel && <button disabled={busy} onClick={() => window.confirm('Cancel this booking?') && move('Cancelled')} className="btn-danger">Cancel booking</button>}
        <button onClick={() => setOpen(!open)} className="btn-ghost" aria-expanded={open}>{open ? 'Hide progress' : 'Track progress'}</button>
      </div>
      {open && <div className="mt-5 border-t border-line pt-5"><StatusTimeline booking={b} /></div>}
    </article>
  );
}
