import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, Loader, Empty } from '../../components/common/UI';
import BookingCard from '../../components/booking/BookingCard';
import { fetchMine } from '../../redux/slices/bookingSlice';

const TABS = ['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

export default function MyBookings() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.booking);
  const [tab, setTab] = useState('All');
  useEffect(() => { dispatch(fetchMine()); }, [dispatch]);
  const shown = tab === 'All' ? items : items.filter((b) => b.status === tab);
  return (
    <>
      <PageHeader title="My bookings" sub="Status changes appear here live, no refresh needed." action={<Link to="/book" className="btn-primary">New booking</Link>} />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium ${tab === t ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>{t}</button>)}
      </div>
      {loading && !items.length ? <Loader /> : shown.length === 0
        ? <Empty title="No bookings here" hint="When you book a service it will show up in this list."><Link to="/book" className="btn-primary">Book a service</Link></Empty>
        : <div className="space-y-4">{shown.map((b) => <BookingCard key={b._id} booking={b} role="customer" />)}</div>}
    </>
  );
}
