import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import AuthShell from './AuthShell';
import { Field, ErrorNote } from '../../components/common/UI';
import { register as registerUser, clearError } from '../../redux/slices/authSlice';
import useAuth from '../../hooks/useAuth';
import { homeFor } from '../../utils/format';

export default function Register({ admin = false }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'customer' } });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthed, role } = useAuth();
  useEffect(() => { dispatch(clearError()); }, [dispatch]);
  useEffect(() => { if (isAuthed) navigate(homeFor(role), { replace: true }); }, [isAuthed, role, navigate]);
  const chosen = watch('role');

  const submit = (d) => dispatch(registerUser(admin ? { ...d, role: 'admin' } : d));
  return (
    <AuthShell title={admin ? 'Admin sign-up' : 'Create your account'} sub={admin ? 'You need an invite code from the Sahulat team.' : 'It takes a minute. Customers start with Rs 5,000 of demo wallet balance.'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        {!admin && (
          <fieldset>
            <legend className="label">I want to</legend>
            <div className="grid grid-cols-2 gap-2">
              {[['customer', 'Book services'], ['provider', 'Offer services']].map(([v, l]) => (
                <label key={v} className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-semibold ${chosen === v ? 'border-leaf bg-leaf-soft text-leaf-dark' : 'border-line bg-white'}`}>
                  <input type="radio" value={v} className="sr-only" {...register('role')} />{l}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Field label="Full name" error={errors.name?.message}><input className="input" autoComplete="name" {...register('name', { required: 'Enter your name' })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email?.message}><input className="input" type="email" autoComplete="email" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
          <Field label="Phone" error={errors.phone?.message}><input className="input" inputMode="tel" placeholder="03XX XXXXXXX" {...register('phone', { pattern: { value: /^[0-9+\s-]{10,15}$/, message: 'Enter a valid phone number' } })} /></Field>
        </div>
        <Field label="Password" error={errors.password?.message} hint="At least 6 characters">
          <input className="input" type="password" autoComplete="new-password" {...register('password', { required: 'Choose a password', minLength: { value: 6, message: 'Use at least 6 characters' } })} />
        </Field>
        {admin && <Field label="Invite code" error={errors.inviteCode?.message}><input className="input" {...register('inviteCode', { required: 'Enter your invite code' })} /></Field>}
        <ErrorNote msg={error} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-sm text-ink/70">Already registered? <Link className="font-semibold text-leaf" to="/login">Log in</Link></p>
    </AuthShell>
  );
}
