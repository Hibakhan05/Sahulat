import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Eye, EyeOff, LoaderCircle, UserRound } from 'lucide-react';
import api from '../api/client.js';
import { applyValidationErrors, errorMessage } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Button, Card, Field, Input, PageHeader } from '../components/ui.jsx';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const imageLimit = 2 * 1024 * 1024;

function PasswordField({ label, autoComplete, error, hint, register, name, rules }) {
  const [visible, setVisible] = useState(false);
  const inputId = `profile-${name}`;

  return (
    <div className="block space-y-2">
      <label htmlFor={inputId} className="text-sm font-medium text-sageSoft">{label}</label>
      <div className="relative">
        <Input
          id={inputId}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          className="pr-11"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...register(name, rules)}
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
      {!error && hint && <span id={`${inputId}-hint`} className="block text-xs text-muted">{hint}</span>}
    </div>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState(user?.profilePictureUrl || '');
  const [pictureError, setPictureError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, setError, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      area: user?.area || '',
      currentPassword: '',
      newPassword: ''
    }
  });
  const newPassword = watch('newPassword');

  useEffect(() => {
    reset({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      area: user?.area || '',
      currentPassword: '',
      newPassword: ''
    });
    if (!picture) setPreview(user?.profilePictureUrl || '');
  }, [user, reset]);

  useEffect(() => {
    if (!preview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function choosePicture(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!imageTypes.includes(file.type)) {
      setPictureError('Choose a JPG, PNG, or WebP image.');
      setPicture(null);
      setPreview(user?.profilePictureUrl || '');
      event.target.value = '';
      return;
    }
    if (file.size > imageLimit) {
      setPictureError('Profile picture must be 2 MB or smaller.');
      setPicture(null);
      setPreview(user?.profilePictureUrl || '');
      event.target.value = '';
      return;
    }
    setPictureError('');
    setPicture(file);
    setPreview(URL.createObjectURL(file));
  }

  async function submit(values) {
    setSaving(true);
    setFormError('');
    const formData = new FormData();
    ['name', 'email', 'phone', 'area'].forEach((field) => formData.append(field, values[field] || ''));
    if (values.currentPassword) formData.append('currentPassword', values.currentPassword);
    if (values.newPassword) formData.append('newPassword', values.newPassword);
    if (picture) formData.append('profilePicture', picture);

    try {
      const { data } = await api.patch('auth/me', formData);
      updateUser(data.data.user);
      setPicture(null);
      setPreview(data.data.user.profilePictureUrl || '');
      reset({
        name: data.data.user.name,
        email: data.data.user.email,
        phone: data.data.user.phone || '',
        area: data.data.user.area || '',
        currentPassword: '',
        newPassword: ''
      });
      toast('Profile updated.', 'success');
    } catch (requestError) {
      const hasFieldErrors = applyValidationErrors(requestError, setError);
      if (!hasFieldErrors) setFormError(errorMessage(requestError, 'Could not update your profile.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow="Account" title="Your profile" description={`Manage your ${user?.role || ''} account details.`} />
      <Card className="border-t border-border pt-6">
        <form className="space-y-5" onSubmit={handleSubmit(submit)}>
          {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}

          <div>
            <p className="mb-3 text-sm font-medium text-sageSoft">Profile picture</p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-surface2 text-sage">
                {preview
                  ? <img src={preview} alt="Profile preview" className="h-full w-full object-cover" />
                  : <UserRound size={28} />}
              </div>
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-ivory hover:bg-surface2">
                  <Camera size={15} /> Replace image
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onClick={(event) => { event.currentTarget.value = ''; }} onChange={choosePicture} />
                </label>
                <p className="mt-2 text-xs text-muted">JPG, PNG, or WebP up to 2 MB.</p>
                {pictureError && <p className="mt-1 text-xs text-danger">{pictureError}</p>}
              </div>
            </div>
          </div>

          <Field label="Full name" error={errors.name}>
            <Input autoComplete="name" {...register('name', { required: 'Name is required.', minLength: { value: 2, message: 'Name must have at least 2 characters.' }, maxLength: { value: 100, message: 'Name is too long.' } })} />
          </Field>
          <Field label="Email" error={errors.email}>
            <Input type="email" autoComplete="email" {...register('email', { required: 'Email is required.' })} />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <Input autoComplete="tel" {...register('phone', { maxLength: { value: 30, message: 'Phone is too long.' } })} />
          </Field>
          <Field label="Area" error={errors.area}>
            <Input autoComplete="address-level2" {...register('area', { maxLength: { value: 100, message: 'Area is too long.' } })} />
          </Field>

          <div className="border-t border-border pt-5">
            <p className="mb-4 text-sm font-medium text-sageSoft">Change password</p>
            <div className="space-y-4">
              <PasswordField
                label="Current password"
                autoComplete="current-password"
                error={errors.currentPassword}
                register={register}
                name="currentPassword"
                rules={{ validate: (value) => !newPassword || Boolean(value) || 'Enter your current password to change it.' }}
              />
              <PasswordField
                label="New password"
                autoComplete="new-password"
                error={errors.newPassword}
                hint="Leave blank to keep your current password."
                register={register}
                name="newPassword"
                rules={{
                    validate: (value) => !value || (value.length >= 8 && value.length <= 72) || 'Use 8 to 72 characters.'
                }}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? <><LoaderCircle size={16} className="animate-spin" /> Saving…</> : 'Save changes'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
