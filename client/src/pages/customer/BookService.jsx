import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { PageHeader, Field, ErrorNote, Loader } from '../../components/common/UI';
import { catalogApi } from '../../services/bookingService';
import { createBooking } from '../../redux/slices/bookingSlice';
import { formatCurrency } from '../../utils/format';

export default function BookService() {
  const [params] = useSearchParams();
  const [cat, setCat] = useState(null);
  const [err, setErr] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({ defaultValues: { category: params.get('category') || '' } });
  useEffect(() => { catalogApi().then(setCat); }, []);
  if (!cat) return <Loader />;

  const category = watch('category');
  const service = watch('service');
  const price = cat.catalog[category]?.find((s) => s.name === service)?.price;

  const submit = async (d) => {
    setErr('');
    const r = await dispatch(createBooking({ ...d, scheduledAt: new Date(d.scheduledAt).toISOString() }));
    if (r.error) setErr(r.payload); else navigate('/bookings');
  };
  return (
    <>
      <PageHeader title="Book a service" sub="Verified providers in your category get an alert straight away." />
      <form onSubmit={handleSubmit(submit)} className="card grid gap-5 p-5 md:grid-cols-2 md:p-6" noValidate>
        <Field label="Category" error={errors.category?.message}>
          <select className="input" {...register('category', { required: 'Choose a category', onChange: () => setValue('service', '') })}>
            <option value="">Select a category</option>{Object.keys(cat.catalog).map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Service" error={errors.service?.message}>
          <select className="input" disabled={!category} {...register('service', { required: 'Choose a service' })}>
            <option value="">Select a service</option>{(cat.catalog[category] || []).map((s) => <option key={s.name} value={s.name}>{s.name}, {formatCurrency(s.price)}</option>)}
          </select>
        </Field>
        <Field label="Area" error={errors.area?.message}>
          <select className="input" {...register('area', { required: 'Choose your area' })}><option value="">Select an area</option>{cat.areas.map((a) => <option key={a}>{a}</option>)}</select>
        </Field>
        <Field label="Date and time" error={errors.scheduledAt?.message}>
          <input type="datetime-local" className="input" {...register('scheduledAt', { required: 'Choose a date and time', validate: (v) => new Date(v) > new Date() || 'Choose a time in the future' })} />
        </Field>
        <div className="md:col-span-2"><Field label="Full address" error={errors.address?.message}><input className="input" placeholder="House, street, landmark" {...register('address', { required: 'Enter your address' })} /></Field></div>
        <div className="md:col-span-2"><Field label="Notes for the provider (optional)"><textarea rows="3" className="input" {...register('notes')} /></Field></div>
        <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
          <p className="text-sm">{price ? <>Price: <span className="font-display text-xl font-extrabold">{formatCurrency(price)}</span></> : <span className="text-ink/60">Choose a service to see the price</span>}</p>
          <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Sending request' : 'Request booking'}</button>
        </div>
        <div className="md:col-span-2"><ErrorNote msg={err} /></div>
      </form>
    </>
  );
}
