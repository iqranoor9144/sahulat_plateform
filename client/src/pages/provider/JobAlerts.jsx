import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, Empty, ErrorNote } from '../../components/common/UI';
import { fetchAvailable, changeStatus } from '../../redux/slices/bookingSlice';
import { formatCurrency, formatDate } from '../../utils/format';

export default function JobAlerts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { available } = useSelector((s) => s.booking);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  useEffect(() => { dispatch(fetchAvailable()); }, [dispatch]);

  const accept = async (id) => {
    setBusy(id); setErr('');
    const r = await dispatch(changeStatus({ id, status: 'Accepted' }));
    setBusy('');
    if (r.error) { setErr(r.payload); dispatch(fetchAvailable()); } else navigate('/provider/jobs');
  };
  return (
    <>
      <PageHeader title="Job alerts" sub="New requests in your category appear here the moment they are booked." />
      <ErrorNote msg={err} />
      {available.length === 0 ? <Empty title="No open jobs right now" hint="Keep this page open. New jobs show up instantly. Only verified providers receive alerts." /> : (
        <div className="mt-4 space-y-4">
          {available.map((b) => (
            <article key={b._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-display text-sm font-bold text-leaf">{b.trackingNumber}</p>
                <h3 className="text-lg font-bold">{b.service}</h3>
                <p className="text-sm text-ink/60">{b.area}, {formatDate(b.scheduledAt)}</p>
                <p className="mt-1 text-sm">{b.address}</p>
              </div>
              <div className="text-right"><p className="font-display text-2xl font-extrabold">{formatCurrency(b.price)}</p><button disabled={busy === b._id} onClick={() => accept(b._id)} className="btn-primary mt-2">Accept job</button></div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
