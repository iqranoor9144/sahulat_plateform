import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, Loader } from '../../components/common/UI';
import { StatCard, BarList } from '../../components/admin/StatCards';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';

const STATUS_COLOR = { Requested: '#F2B134', Accepted: '#0F7B6C', 'On the way': '#2D74C4', 'In Progress': '#7152C9', Completed: '#0A5C50', Cancelled: '#C8443A' };

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data.stats)); }, []);
  if (!s) return <Loader />;
  return (
    <>
      <PageHeader title="Marketplace dashboard" sub="Revenue is simulated from wallet payments." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue (simulated)" value={formatCurrency(s.revenue)} tone="text-leaf" />
        <StatCard label="Total bookings" value={s.total} />
        <StatCard label="Verified providers" value={s.providers} />
        <Link to="/admin/providers"><StatCard label="Waiting for verification" value={s.pendingProviders} tone={s.pendingProviders ? 'text-[#B27500]' : ''} /></Link>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <BarList title="Bookings by status" rows={s.byStatus} colorFor={(k) => STATUS_COLOR[k]} />
        <BarList title="Bookings by category" rows={s.byCategory} />
        <BarList title="Bookings by area" rows={s.byArea} />
      </div>
    </>
  );
}
