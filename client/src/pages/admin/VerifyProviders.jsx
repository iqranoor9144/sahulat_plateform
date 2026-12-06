import { useEffect, useState } from 'react';
import { PageHeader, Loader, Empty, StatusBadge, ErrorNote } from '../../components/common/UI';
import api from '../../services/api';
import { errMsg, formatDate } from '../../utils/format';

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');

export default function VerifyProviders() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('Pending');
  const [err, setErr] = useState('');
  const load = () => api.get('/providers', { params: filter ? { status: filter } : {} }).then((r) => setList(r.data.profiles));
  useEffect(() => { setList(null); load(); }, [filter]);

  const review = async (id, status) => {
    let reason;
    if (status === 'Rejected') { reason = window.prompt('Why is this application rejected?'); if (!reason) return; }
    setErr('');
    try { await api.patch(`/providers/${id}/review`, { status, reason }); load(); } catch (e) { setErr(errMsg(e)); }
  };
  return (
    <>
      <PageHeader title="Verify providers" sub="Check the uploaded documents before approving." />
      <div className="mb-5 flex gap-2">{['Pending', 'Verified', 'Rejected', ''].map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${filter === f ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>{f || 'All'}</button>)}</div>
      <ErrorNote msg={err} />
      {!list ? <Loader /> : list.length === 0 ? <Empty title="Nothing to review" hint="New provider applications will appear here." /> : (
        <div className="mt-4 space-y-4">
          {list.map((p) => (
            <article key={p._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{p.user?.name}</h3>
                  <p className="text-sm text-ink/60">{p.user?.email}{p.user?.phone ? `, ${p.user.phone}` : ''}</p>
                  <p className="mt-2 text-sm">{p.category} in {p.area}. Applied {formatDate(p.createdAt)}</p>
                  {p.skills && <p className="text-sm text-ink/70">Skills: {p.skills}</p>}
                  {p.bio && <p className="mt-1 text-sm text-ink/70">{p.bio}</p>}
                </div>
                <StatusBadge status={p.verificationStatus} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">{p.documents.map((d, i) => <li key={i}><a target="_blank" rel="noreferrer" className="btn-ghost !py-1.5" href={d.url.startsWith('/') ? API_ORIGIN + d.url : d.url}>{d.name}</a></li>)}</ul>
              {p.rejectionReason && <p className="mt-3 text-sm text-danger">Rejected: {p.rejectionReason}</p>}
              {p.verificationStatus !== 'Verified' && <div className="mt-4 flex gap-2"><button className="btn-primary" onClick={() => review(p._id, 'Verified')}>Verify provider</button>{p.verificationStatus === 'Pending' && <button className="btn-danger" onClick={() => review(p._id, 'Rejected')}>Reject</button>}</div>}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
