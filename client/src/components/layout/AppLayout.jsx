import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import useSocket from '../../hooks/useSocket';
import { logout } from '../../redux/slices/authSlice';
import { markRead, markAllRead, clearToast } from '../../redux/slices/notificationSlice';
import { formatCurrency, formatDate } from '../../utils/format';

const NAV = {
  customer: [['/', 'Home', true], ['/book', 'Book a service'], ['/bookings', 'My bookings'], ['/wallet', 'Wallet']],
  provider: [['/provider', 'Overview', true], ['/provider/alerts', 'Job alerts'], ['/provider/jobs', 'My jobs'], ['/provider/profile', 'Verification']],
  admin: [['/admin', 'Dashboard', true], ['/admin/providers', 'Verify providers'], ['/admin/reports', 'Bookings and reports']],
};

function Bell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { items, unreadCount } = useSelector((s) => s.notification);
  const [open, setOpen] = useState(false);
  const click = (n) => {
    if (!n.isRead) dispatch(markRead(n._id));
    if (n.booking) navigate({ customer: '/bookings', provider: '/provider/jobs', admin: '/admin/reports' }[role]);
    setOpen(false);
  };
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="btn-ghost relative !px-3" aria-label={`Notifications, ${unreadCount} unread`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">{unreadCount}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-line bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-sm font-semibold">Notifications</p>
            {unreadCount > 0 && <button className="text-xs font-semibold text-leaf" onClick={() => dispatch(markAllRead())}>Mark all as read</button>}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink/60">No notifications yet. Updates on your bookings will show up here.</li>}
            {items.map((n) => (
              <li key={n._id}>
                <button onClick={() => click(n)} className={`block w-full border-b border-line px-4 py-3 text-left text-sm last:border-0 hover:bg-paper ${n.isRead ? 'text-ink/60' : 'font-medium'}`}>
                  {!n.isRead && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-leaf" />}{n.message}
                  <span className="mt-0.5 block text-xs font-normal text-ink/50">{formatDate(n.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AppLayout() {
  const { user, token, role } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useSelector((s) => s.notification.toast);
  useSocket(token);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => dispatch(clearToast()), 4000);
    return () => clearTimeout(t);
  }, [toast, dispatch]);

  const out = () => { dispatch(logout()); navigate('/login'); };

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="bg-ink text-white md:sticky md:top-0 md:h-screen">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <p className="font-display text-2xl font-extrabold">Sahulat<span className="text-marigold">.</span></p>
          <p className="text-xs capitalize text-white/60 md:mt-1">{role} account</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3" aria-label="Main">
          {NAV[role].map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10'}`}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
          <p className="text-sm text-ink/70">Salam, <span className="font-semibold text-ink">{user.name}</span></p>
          <div className="flex items-center gap-2">
            {role === 'customer' && <button onClick={() => navigate('/wallet')} className="btn-ghost !py-2">{formatCurrency(user.walletBalance)}</button>}
            <Bell />
            <button onClick={out} className="btn-ghost !py-2">Log out</button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-6 md:py-8"><Outlet /></main>
      </div>
      {toast && <div role="status" className="fixed bottom-5 right-5 z-40 max-w-sm rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg">{toast}</div>}
    </div>
  );
}
