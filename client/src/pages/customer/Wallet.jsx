import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, ErrorNote } from '../../components/common/UI';
import { fetchWallet, topUp } from '../../redux/slices/walletSlice';
import useAuth from '../../hooks/useAuth';
import { formatCurrency, formatDate } from '../../utils/format';

export default function Wallet() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { transactions } = useSelector((s) => s.wallet);
  const [amount, setAmount] = useState(1000);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef(crypto.randomUUID());
  useEffect(() => { dispatch(fetchWallet()); }, [dispatch]);

  const add = async () => {
    setBusy(true); setErr('');
    const r = await dispatch(topUp({ amount: Number(amount), key: key.current }));
    if (r.error) setErr(r.payload); else { key.current = crypto.randomUUID(); dispatch(fetchWallet()); }
    setBusy(false);
  };
  return (
    <>
      <PageHeader title="Sahulat Wallet" sub="Demo money only. No real payment is taken." />
      <div className="grid gap-5 md:grid-cols-[1fr_1.4fr]">
        <section className="card p-6">
          <p className="text-sm text-ink/60">Available balance</p>
          <p className="font-display text-4xl font-extrabold">{formatCurrency(user.walletBalance)}</p>
          <label className="label mt-6" htmlFor="amt">Add demo money</label>
          <div className="flex flex-wrap gap-2">{[500, 1000, 2000, 5000].map((a) => <button key={a} onClick={() => setAmount(a)} className={`rounded-full border px-3 py-1 text-sm ${amount === a ? 'border-leaf bg-leaf-soft' : 'border-line'}`}>{a}</button>)}</div>
          <input id="amt" type="number" min="100" max="50000" className="input mt-3" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="mt-3"><ErrorNote msg={err} /></div>
          <button className="btn-primary mt-3 w-full" disabled={busy} onClick={add}>Add {formatCurrency(amount)}</button>
        </section>
        <section className="card overflow-hidden">
          <h2 className="border-b border-line px-5 py-3 text-lg font-bold">Transactions</h2>
          {transactions.length === 0 ? <p className="px-5 py-10 text-center text-sm text-ink/60">No transactions yet. Top-ups and payments will be listed here.</p> : (
            <ul className="divide-y divide-line">
              {transactions.map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div>
                    <p className="font-medium">{t.type === 'topup' ? 'Wallet top-up' : `Payment for ${t.booking?.trackingNumber || 'booking'}`}</p>
                    <p className="text-xs text-ink/60">{formatDate(t.createdAt)} · {t.reference || t.status}</p>
                  </div>
                  <p className={`font-semibold ${t.status === 'failed' ? 'text-ink/40 line-through' : t.type === 'topup' ? 'text-leaf' : ''}`}>{t.type === 'topup' ? '+' : '-'}{formatCurrency(t.amount)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
