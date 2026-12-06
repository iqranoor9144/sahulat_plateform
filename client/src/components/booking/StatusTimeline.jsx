import { STATUS_FLOW, formatDate } from '../../utils/format';

// Vertical route line: the filled stretch is how far the job has travelled
export default function StatusTimeline({ booking }) {
  const hist = Object.fromEntries((booking.statusHistory || []).map((h) => [h.status, h]));
  const cancelled = booking.status === 'Cancelled';
  const idx = STATUS_FLOW.indexOf(booking.status);
  return (
    <ol className="relative">
      {STATUS_FLOW.map((s, i) => {
        const done = !cancelled ? i <= idx : Boolean(hist[s]);
        const current = !cancelled && i === idx && booking.status !== 'Completed';
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < STATUS_FLOW.length - 1 && <span className={`absolute left-[9px] top-5 h-full w-0.5 ${done && (cancelled ? Boolean(hist[STATUS_FLOW[i + 1]]) : i < idx) ? 'bg-leaf' : 'bg-line'}`} />}
            <span className={`relative z-10 mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ${done ? 'border-leaf bg-leaf' : 'border-line bg-white'} ${current ? 'pulse-ring' : ''}`} />
            <div>
              <p className={`text-sm font-semibold ${done ? '' : 'text-ink/40'}`}>{s}</p>
              {hist[s] && <p className="text-xs text-ink/60">{formatDate(hist[s].at)}{hist[s].note ? `, ${hist[s].note}` : ''}</p>}
            </div>
          </li>
        );
      })}
      {cancelled && (
        <li className="relative flex gap-3 pt-5">
          <span className="relative z-10 mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-danger bg-danger" />
          <div>
            <p className="text-sm font-semibold text-danger">Cancelled</p>
            <p className="text-xs text-ink/60">{formatDate(hist.Cancelled?.at)}{hist.Cancelled?.byRole ? `, by ${hist.Cancelled.byRole}` : ''}</p>
          </div>
        </li>
      )}
    </ol>
  );
}
