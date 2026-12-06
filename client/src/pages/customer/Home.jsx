import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, Loader } from '../../components/common/UI';
import BookingCard from '../../components/booking/BookingCard';
import { fetchMine } from '../../redux/slices/bookingSlice';

const CATS = [['Home Services', 'AC, plumbing, electrician, cleaning'], ['Health', 'Doctor visits, lab samples, physio'], ['Bills', 'Bill pickup and meter checks'], ['Tutoring', 'Maths, English, Quran at home']];

export default function Home() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.booking);
  useEffect(() => { dispatch(fetchMine()); }, [dispatch]);
  const active = items.filter((b) => !['Completed', 'Cancelled'].includes(b.status));
  return (
    <>
      <PageHeader title="What do you need today?" sub="Pick a category to book a verified provider." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CATS.map(([c, d]) => (
          <Link key={c} to={`/book?category=${encodeURIComponent(c)}`} className="card p-5 transition-colors hover:border-leaf">
            <h2 className="text-lg font-bold">{c}</h2><p className="mt-1 text-sm text-ink/60">{d}</p>
          </Link>
        ))}
      </div>
      <h2 className="mb-3 mt-10 text-xl font-bold">In progress</h2>
      {loading && !items.length ? <Loader /> : active.length === 0
        ? <div className="card p-8 text-center text-sm text-ink/60">Nothing in progress. <Link to="/book" className="font-semibold text-leaf">Book your first service</Link></div>
        : <div className="space-y-4">{active.map((b) => <BookingCard key={b._id} booking={b} role="customer" />)}</div>}
    </>
  );
}
