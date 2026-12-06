import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageHeader, Field, ErrorNote, Loader, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';
import { errMsg } from '../../utils/format';
import useProfile from './useProfile';

const CATS = ['Home Services', 'Health', 'Bills', 'Tutoring'];
const AREAS = ['Gulshan-e-Iqbal', 'DHA', 'Clifton', 'North Nazimabad', 'Korangi', 'Saddar', 'Malir', 'Gulistan-e-Jauhar'];
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');

export default function Profile() {
  const { profile, reload } = useProfile();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  if (profile === undefined) return <Loader />;
  const locked = profile?.verificationStatus === 'Verified' || profile?.verificationStatus === 'Pending';

  const submit = async (d) => {
    setBusy(true); setErr('');
    const fd = new FormData();
    ['category', 'area', 'skills', 'bio'].forEach((k) => fd.append(k, d[k] || ''));
    [...d.documents].forEach((f) => fd.append('documents', f));
    try { await api.post('/providers/apply', fd); setDone(true); reload(); } catch (e) { setErr(errMsg(e)); }
    setBusy(false);
  };
  return (
    <>
      <PageHeader title="Provider verification" sub="Customers see a Verified badge once an admin approves your documents." action={profile && <StatusBadge status={profile.verificationStatus} />} />
      {profile?.rejectionReason && <div className="mb-5"><ErrorNote msg={`Rejected: ${profile.rejectionReason}`} /></div>}
      {profile && (
        <section className="card mb-6 p-5 text-sm">
          <p><span className="text-ink/60">Category: </span>{profile.category} · <span className="text-ink/60">Area: </span>{profile.area}</p>
          <p className="mt-2 text-ink/60">Submitted documents</p>
          <ul className="mt-1 list-inside list-disc">{profile.documents.map((d, i) => <li key={i}><a className="font-medium text-leaf underline" target="_blank" rel="noreferrer" href={d.url.startsWith('/') ? API_ORIGIN + d.url : d.url}>{d.name}</a></li>)}</ul>
        </section>
      )}
      {done && !err && <p role="status" className="mb-5 rounded-lg bg-leaf-soft px-3 py-2 text-sm text-leaf-dark">Application sent. We will notify you after review.</p>}
      {!locked && (
        <form onSubmit={handleSubmit(submit)} className="card grid gap-5 p-5 md:grid-cols-2 md:p-6" noValidate>
          <Field label="Service category" error={errors.category?.message}><select className="input" {...register('category', { required: 'Choose a category' })}><option value="">Select</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Main area" error={errors.area?.message}><select className="input" {...register('area', { required: 'Choose an area' })}><option value="">Select</option>{AREAS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <div className="md:col-span-2"><Field label="Skills" hint="For example: AC repair, wiring, geyser installation"><input className="input" {...register('skills')} /></Field></div>
          <div className="md:col-span-2"><Field label="About you"><textarea rows="3" className="input" {...register('bio')} /></Field></div>
          <div className="md:col-span-2"><Field label="Documents" error={errors.documents?.message} hint="CNIC, certificates or licence. JPG, PNG or PDF, up to 5 MB each, max 5 files.">
            <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="input" {...register('documents', { validate: (f) => f?.length > 0 || 'Upload at least one document' })} />
          </Field></div>
          <div className="md:col-span-2"><ErrorNote msg={err} /></div>
          <div className="md:col-span-2"><button className="btn-primary" disabled={busy}>{busy ? 'Uploading' : profile ? 'Resubmit application' : 'Send application'}</button></div>
        </form>
      )}
    </>
  );
}
