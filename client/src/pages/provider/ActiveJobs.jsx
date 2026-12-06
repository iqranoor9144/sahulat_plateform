import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, Empty, Loader } from '../../components/common/UI';
import BookingCard from '../../components/booking/BookingCard';
import { fetchMine } from '../../redux/slices/bookingSlice';

export default function ActiveJobs() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.booking);
  const [showDone, setShowDone] = useState(false);
  useEffect(() => { dispatch(fetchMine()); }, [dispatch]);
  const jobs = items.filter((b) => b.provider && (showDone ? ['Completed', 'Cancelled'].includes(b.status) : !['Completed', 'Cancelled'].includes(b.status)));
  return (
    <>
      <PageHeader title="My jobs" sub="Move each job forward. The customer sees every step live."
        action={<button className="btn-ghost" onClick={() => setShowDone(!showDone)}>{showDone ? 'Show active jobs' : 'Show finished jobs'}</button>} />
      {loading && !items.length ? <Loader /> : jobs.length === 0 ? <Empty title={showDone ? 'No finished jobs yet' : 'No active jobs'} hint="Accept a job from Job alerts to see it here." />
        : <div className="space-y-4">{jobs.map((b) => <BookingCard key={b._id} booking={b} role="provider" />)}</div>}
    </>
  );
}
