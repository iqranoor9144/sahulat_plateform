import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, Loader, StatusBadge, VerifiedBadge } from '../../components/common/UI';
import { StatCard } from '../../components/admin/StatCards';
import { fetchMine, fetchAvailable } from '../../redux/slices/bookingSlice';
import useProfile from './useProfile';

export default function ProviderDashboard() {
  const dispatch = useDispatch();
  const { items, available } = useSelector((s) => s.booking);
  const { profile } = useProfile();
  useEffect(() => { dispatch(fetchMine()); dispatch(fetchAvailable()); }, [dispatch]);
  if (profile === undefined) return <Loader />;
  const verified = profile?.verificationStatus === 'Verified';
  const mine = items.filter((b) => b.provider);
  return (
    <>
      <PageHeader title="Provider overview" action={verified && <VerifiedBadge />} />
      {!profile && <div className="card mb-6 border-marigold bg-marigold-soft p-5"><p className="font-bold">Complete your application to start getting jobs</p><p className="mt-1 text-sm">Upload your documents so an admin can verify you. <Link to="/provider/profile" className="font-semibold underline">Apply now</Link></p></div>}
      {profile && !verified && (
        <div className={`card mb-6 p-5 ${profile.verificationStatus === 'Rejected' ? 'border-danger bg-danger-soft' : 'border-marigold bg-marigold-soft'}`}>
          <p className="flex items-center gap-2 font-bold">Application <StatusBadge status={profile.verificationStatus} /></p>
          <p className="mt-1 text-sm">{profile.verificationStatus === 'Rejected' ? <>Reason: {profile.rejectionReason}. <Link to="/provider/profile" className="font-semibold underline">Fix and resubmit</Link></> : 'An admin is reviewing your documents. You will get a notification when it is done.'}</p>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="New jobs waiting" value={available.length} tone="text-leaf" />
        <StatCard label="Active jobs" value={mine.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length} />
        <StatCard label="Completed" value={mine.filter((b) => b.status === 'Completed').length} />
      </div>
      {verified && <Link to="/provider/alerts" className="btn-primary mt-6">See new jobs</Link>}
    </>
  );
}
