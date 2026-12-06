import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import api from '../api/client.js';
import { applyValidationErrors, errorMessage } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { roleHome } from '../components/Navbar.jsx';
import { Button, Card, Field, Input, Select } from '../components/ui.jsx';

function AuthShell({ eyebrow, title, subtitle, children, footnote }) {
  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold text-ivory">
          <img
            src="/brand/sahulat-calligraphy.png"
            alt="Sahulat calligraphy"
            className="h-9 w-16 object-contain"
          /><span className="text-sage">.</span>
        </Link>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-sage"><ArrowLeft size={15} /> Home</Link>
      </div>
      <div className="mx-auto grid max-w-5xl gap-10 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:py-16">
        <div className="hidden lg:block">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-sage">{eyebrow}</p>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight text-ivory">{title}</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted">{subtitle}</p>
          <div className="mt-9 flex items-center gap-3 text-sm text-sageSoft">
            <span className="h-px w-12 bg-sage/50" /> Care for the everyday.
          </div>
        </div>
        <Card className="mx-auto w-full max-w-xl p-6 sm:p-9">
          <div className="mb-7 lg:hidden">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-sage">{eyebrow}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-ivory">{title}</h1>
            <p className="mt-2 text-sm text-muted">{subtitle}</p>
          </div>
          {children}
          {footnote && <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">{footnote}</div>}
        </Card>
      </div>
    </div>
  );
}

function PasswordInput({ register, error, label = 'Password', autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false);
  const inputId = 'auth-password';

  return (
    <div className="block space-y-2">
      <label htmlFor={inputId} className="text-sm font-medium text-sageSoft">{label}</label>
      <div className="relative">
        <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <Input
          id={inputId}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          className="pl-10 pr-11"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...register('password', {
            required: 'Password is required.',
            minLength: { value: 8, message: 'Use at least 8 characters.' },
            maxLength: { value: 72, message: 'Password is too long.' }
          })}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-sage"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <span id={`${inputId}-error`} className="block text-xs text-danger">{error.message}</span>}
    </div>
  );
}

export function LoginPage() {
  const { register, handleSubmit, setError, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(values) {
    setBusy(true);
    setFormError('');
    try {
      const { data } = await api.post('auth/login', values);
      login(data.data);
      navigate(roleHome(data.data.user.role), { replace: true });
    } catch (error) {
      const hasFieldErrors = applyValidationErrors(error, setError);
      if (!hasFieldErrors) setFormError(errorMessage(error, 'Could not sign in.'));
      toast(errorMessage(error, 'Could not sign in.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Your day, in good hands."
      subtitle="Sign in to pick up where you left off and keep every service in one place."
      footnote={<>New to Sahulat? <Link to="/register" className="font-semibold text-sage hover:text-ivory">Create an account</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit(submit)}>
        {formError && <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm text-danger">{formError}</p>}
        <Field label="Email address" error={errors.email}>
          <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email', { required: 'Email is required.' })} />
        </Field>
        <PasswordInput register={register} error={errors.password} />
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, handleSubmit, watch, setError, formState: { errors } } = useForm({ defaultValues: { role: 'customer' } });
  const navigate = useNavigate();
  const toast = useToast();
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const role = watch('role');

  async function submit(values) {
    setBusy(true);
    setFormError('');
    try {
      await api.post('auth/register', values);
      toast('Account created. Sign in to continue.', 'success');
      navigate('/login');
    } catch (error) {
      const hasFieldErrors = applyValidationErrors(error, setError);
      if (!hasFieldErrors) setFormError(errorMessage(error, 'Could not create account.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Get started"
      title="Make room for life."
      subtitle="Create a customer account to book services, or join as a provider and manage local jobs."
      footnote={<>Already have an account? <Link to="/login" className="font-semibold text-sage hover:text-ivory">Sign in</Link></>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {formError && <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm text-danger">{formError}</p>}
        <Field label="I am joining as" error={errors.role}>
          <Select {...register('role', { required: true })}>
            <option value="customer">Customer</option>
            <option value="provider">Service provider</option>
          </Select>
        </Field>
        <Field label="Full name" error={errors.name}>
          <Input autoComplete="name" {...register('name', { required: 'Name is required.' })} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email', { required: 'Email is required.' })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone (optional)" error={errors.phone}>
            <Input autoComplete="tel" {...register('phone')} />
          </Field>
          <Field label="Area (optional)" error={errors.area}>
            <Input placeholder="e.g. DHA" {...register('area')} />
          </Field>
        </div>
        <PasswordInput register={register} error={errors.password} label="Password" autoComplete="new-password" />
        {role === 'provider' && <p className="text-xs leading-5 text-muted">After registering, complete your profile and submit verification documents.</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
    </AuthShell>
  );
}

export function AdminRegisterPage() {
  const { register, handleSubmit, setError, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(values) {
    setBusy(true);
    setFormError('');
    try {
      await api.post('auth/register-admin', values);
      navigate('/login');
    } catch (error) {
      const hasFieldErrors = applyValidationErrors(error, setError);
      if (!hasFieldErrors) setFormError(errorMessage(error, 'Could not register admin.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Restricted access"
      title="Admin registration."
      subtitle="Admin access requires a valid, unused invite code."
      footnote={<>Already registered? <Link to="/login" className="font-semibold text-sage hover:text-ivory">Sign in</Link></>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {formError && <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm text-danger">{formError}</p>}
        <Field label="Full name" error={errors.name}>
          <Input autoComplete="name" {...register('name', { required: 'Name is required.' })} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email', { required: 'Email is required.' })} />
        </Field>
        <PasswordInput register={register} error={errors.password} label="Password" autoComplete="new-password" />
        <Field label="Admin invite code" error={errors.inviteCode}>
          <Input autoComplete="off" {...register('inviteCode', { required: 'Invite code is required.' })} />
        </Field>
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Verifying invite…' : 'Create admin account'}</Button>
      </form>
    </AuthShell>
  );
}
