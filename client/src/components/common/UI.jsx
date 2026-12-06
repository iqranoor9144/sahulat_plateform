export const STATUS_STYLE = {
  Requested: 'bg-marigold-soft text-[#8A5B00]',
  Accepted: 'bg-leaf-soft text-leaf-dark',
  'On the way': 'bg-[#DDEBFA] text-[#1D5391]',
  'In Progress': 'bg-[#E8E2F7] text-[#52389A]',
  Completed: 'bg-leaf text-white',
  Cancelled: 'bg-danger-soft text-danger',
  Pending: 'bg-marigold-soft text-[#8A5B00]',
  Verified: 'bg-leaf text-white',
  Rejected: 'bg-danger-soft text-danger',
  Paid: 'bg-leaf-soft text-leaf-dark',
  Unpaid: 'bg-paper text-ink/70 border border-line',
};
export const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] || 'bg-paper'}`}>{status}</span>
);
export const VerifiedBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-leaf px-2 py-0.5 text-xs font-semibold text-white">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5 9-10" /></svg>Verified
  </span>
);
export const Field = ({ label, error, children, hint }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {hint && !error && <p className="mt-1 text-xs text-ink/60">{hint}</p>}
    {error && <p role="alert" className="mt-1 text-xs text-danger">{error}</p>}
  </div>
);
export const Loader = ({ text = 'Loading' }) => (
  <div className="flex items-center gap-2 py-10 text-sm text-ink/60" role="status">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" />{text}
  </div>
);
export const Empty = ({ title, hint, children }) => (
  <div className="card px-6 py-12 text-center">
    <p className="font-display text-lg font-bold">{title}</p>
    {hint && <p className="mx-auto mt-1 max-w-sm text-sm text-ink/60">{hint}</p>}
    {children && <div className="mt-4">{children}</div>}
  </div>
);
export const PageHeader = ({ title, sub, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
      {sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}
    </div>
    {action}
  </div>
);
export const ErrorNote = ({ msg }) => (msg ? <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{msg}</p> : null);
