import { STATUS_FLOW } from '../../utils/format';

export default function AuthShell({ title, sub, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <p className="font-display text-3xl font-extrabold">Sahulat<span className="text-marigold">.</span></p>
        <div>
          <h2 className="max-w-md text-5xl font-extrabold leading-[1.05]">Ghar ki har zarurat, ek jagah.</h2>
          <p className="mt-4 max-w-md text-white/70">Book an electrician, a doctor visit or a tutor, pay from your wallet and watch the job move live.</p>
          <ol className="mt-10 max-w-xs">
            {STATUS_FLOW.map((s, i) => (
              <li key={s} className="relative flex gap-3 pb-4 last:pb-0">
                {i < 4 && <span className={`absolute left-[7px] top-4 h-full w-0.5 ${i < 2 ? 'bg-marigold' : 'bg-white/20'}`} />}
                <span className={`relative z-10 mt-1 h-4 w-4 rounded-full border-2 ${i < 3 ? 'border-marigold bg-marigold' : 'border-white/30'} ${i === 2 ? 'pulse-ring' : ''}`} />
                <span className={`text-sm ${i < 3 ? 'text-white' : 'text-white/40'}`}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-xs text-white/50">FemHack 2026 task build. Payments are simulated.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <p className="mb-6 font-display text-2xl font-extrabold lg:hidden">Sahulat<span className="text-marigold">.</span></p>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-ink/60">{sub}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
