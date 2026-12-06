export const StatCard = ({ label, value, tone = '' }) => (
  <div className="card p-4">
    <p className="text-sm text-ink/60">{label}</p>
    <p className={`mt-1 font-display text-3xl font-extrabold ${tone}`}>{value}</p>
  </div>
);

// Horizontal bars, no chart library needed
export const BarList = ({ title, rows, colorFor }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-ink/60">No bookings yet.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r._id}>
            <div className="mb-1 flex justify-between text-sm"><span>{r._id}</span><span className="font-semibold">{r.count}</span></div>
            <div className="h-2.5 rounded-full bg-paper"><div className="h-2.5 rounded-full" style={{ width: `${(r.count / max) * 100}%`, background: colorFor?.(r._id) || '#0F7B6C' }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
};
