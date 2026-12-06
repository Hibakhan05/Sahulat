import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { BriefcaseBusiness, CalendarDays, FileText, MapPin, ShieldCheck, UploadCloud } from 'lucide-react';
import api from '../api/client.js';
import { applyValidationErrors, errorMessage } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Field, Input, PageHeader, Select, Spinner, StatusBadge, Textarea } from '../components/ui.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

export function ProviderApplyPage() {
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm();

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError('');
    try {
      const { data } = await api.get('providers/me');
      const currentProfile = data.data.profile;
      setProfile(currentProfile);
      reset({ category: currentProfile.category, bio: currentProfile.bio || '' });
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        setProfile(null);
      } else {
        setProfileError(errorMessage(requestError, 'Could not load your profile.'));
      }
    } finally {
      setProfileLoading(false);
    }
  }, [reset]);

  useEffect(() => { loadProfile(); }, [loadProfile]);
  useEffect(() => {
    api.get('services')
      .then(({ data }) => setCategories([...new Set(data.data.services.map((service) => service.category))]))
      .catch((requestError) => setCategoryError(errorMessage(requestError, 'Could not load service categories.')));
  }, []);

  const categoryOptions = [...new Set([...categories, ...(profile?.category ? [profile.category] : [])])];

  function chooseFiles(event) {
    const chosen = Array.from(event.target.files || []);
    if (chosen.length > 3) {
      setFileError('Choose no more than 3 documents.');
      setFiles([]);
      return;
    }
    if (chosen.some((file) => file.size > maxFileSize)) {
      setFileError('Each file must be 5 MB or smaller.');
      setFiles([]);
      return;
    }
    if (chosen.some((file) => !allowedTypes.includes(file.type))) {
      setFileError('Only PDF, JPEG, or PNG files are accepted.');
      setFiles([]);
      return;
    }
    setFiles(chosen);
    setFileError('');
  }

  async function submit(values) {
    if (fileError) return;
    setBusy(true);
    setFormError('');
    const formData = new FormData();
    formData.append('category', values.category);
    if (values.bio) formData.append('bio', values.bio);
    files.forEach((file) => formData.append('documents', file));

    try {
      const { data } = await api.post('providers/apply', formData);
      setProfile(data.data.profile);
      toast('Your application was sent for review.', 'success');
    } catch (requestError) {
      const fieldErrors = applyValidationErrors(requestError, setError);
      if (!fieldErrors) setFormError(errorMessage(requestError, 'Could not submit application.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Provider workspace" title="Provider profile" description="Share your service category and documents for verification." />
      {profileError && <div className="mb-5"><ErrorState message={profileError} onRetry={loadProfile} /></div>}
      {profile && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">
          <div className="flex items-center gap-3">
            <span className="text-sage"><ShieldCheck size={19} /></span>
            <div><p className="font-semibold text-ivory">{profile.category}</p><p className="mt-1 text-xs text-muted">Current application status</p></div>
          </div>
          <StatusBadge status={profile.status} />
          {profile.rejectionReason && <p className="w-full border-l-2 border-danger/60 py-2 pl-3 text-sm text-danger">Reason: {profile.rejectionReason}</p>}
          {profile.documents?.length > 0 && (
            <div className="flex w-full flex-wrap gap-2">
              {profile.documents.map((document) => (
                <a key={document.publicId} href={document.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-sage hover:bg-surface2">
                  <FileText size={14} /> View submitted document
                </a>
              ))}
            </div>
          )}
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-[1fr_.7fr]">
        <Card className="py-2 sm:py-4">
          <h2 className="mb-5 text-lg font-semibold text-ivory">{profile ? 'Update your application' : 'Apply to become a provider'}</h2>
          <form className="space-y-4" onSubmit={handleSubmit(submit)}>
            {formError && <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">{formError}</p>}
            <Field label="Service category" error={errors.category}>
              {categoryOptions.length > 0 ? (
                <Select {...register('category', { required: 'Category is required.' })}>
                  <option value="">Choose the category that matches your service</option>
                  {categoryOptions.map((category) => <option key={category}>{category}</option>)}
                </Select>
              ) : (
                <Input placeholder="Enter the exact service category" {...register('category', { required: 'Category is required.' })} />
              )}
            </Field>
            {categoryError && <p className="text-xs text-warning">{categoryError} Enter the exact category shown in Services.</p>}
            <Field label="Short bio" error={errors.bio}>
              <Textarea placeholder="Tell customers about your experience." {...register('bio', { maxLength: { value: 2000, message: 'Bio is too long.' } })} />
            </Field>
            <Field label="Verification documents" error={fileError} hint="Up to 3 files · PDF, JPG or PNG · 5 MB max per file">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface2 px-4 py-7 text-center hover:border-sage/50">
                <UploadCloud size={22} className="mb-2 text-sage" />
                <span className="text-sm font-medium text-ivory">{files.length ? `${files.length} file(s) selected` : 'Choose documents'}</span>
                <span className="mt-1 text-xs text-muted">Documents are uploaded securely for review.</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" multiple className="sr-only" onChange={chooseFiles} />
              </label>
            </Field>
            {files.length > 0 && <ul className="space-y-1 text-xs text-muted">{files.map((file) => <li key={`${file.name}-${file.size}`}>{file.name}</li>)}</ul>}
            <Button type="submit" disabled={busy || profileLoading}>{busy ? 'Submitting…' : 'Submit for verification'}</Button>
          </form>
        </Card>
        <Card className="h-fit border-t border-border pt-5 sm:pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-sage">What happens next</p>
          <div className="mt-5 space-y-5">
            {[
              ['01', 'Submit your profile', 'Choose your main service category and attach clear documents.'],
              ['02', 'Admin review', 'Your application stays pending until an admin reviews it.'],
              ['03', 'Start receiving jobs', 'Verified providers can accept matching requests in real time.']
            ].map(([number, title, text]) => (
              <div key={number} className="flex gap-3">
                <span className="font-mono text-xs text-sage">{number}</span>
                <div><p className="text-sm font-medium text-ivory">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{text}</p></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

function JobCard({ booking, isMine }) {
  return (
    <Link to={`/jobs/${booking._id}`} className="block min-w-0 py-4 transition-colors hover:bg-white/[.02]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><p className="break-words font-semibold text-ivory">{booking.service?.name || 'Service request'}</p><p className="mt-1 break-all font-mono text-xs text-sage">{booking.trackingNo}</p></div>
        <StatusBadge status={booking.status} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{booking.area}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{formatDate(booking.scheduledAt, { time: true })}</span>
        <span>{formatMoney(booking.price)}</span>
        {isMine && <Badge>Assigned to you</Badge>}
      </div>
    </Link>
  );
}

export function JobsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('open');
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingResponse, profileResponse] = await Promise.all([
        api.get('bookings'),
        api.get('providers/me').catch(() => null)
      ]);
      setBookings(bookingResponse.data.data.bookings);
      setVerified(profileResponse?.data.data.profile.status === 'verified');
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load jobs.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const update = () => load();
    window.addEventListener('sahulat:booking-new', update);
    window.addEventListener('sahulat:booking-status', update);
    return () => {
      window.removeEventListener('sahulat:booking-new', update);
      window.removeEventListener('sahulat:booking-status', update);
    };
  }, [load]);

  const jobs = useMemo(() => bookings.map((booking) => {
    const providerId = booking.provider?._id || booking.provider?.id;
    const isMine = providerId === user.id;
    return { booking, isMine };
  }).filter(({ booking, isMine }) => filter === 'open'
    ? !booking.provider && booking.status === 'Requested'
    : isMine), [bookings, filter, user.id]);

  return (
    <>
      <PageHeader eyebrow="Provider workspace" title="Job board" description="Open requests for your category and area, plus the work already assigned to you." action={<Badge tone={verified ? 'success' : 'warning'}>{verified ? 'Verified provider' : 'Verification pending'}</Badge>} />
      {!verified && <div className="mb-5 border-l-2 border-warning/60 py-2 pl-3 text-sm text-warning">You can browse your profile, but only verified providers can accept jobs. <Link to="/provider/apply" className="underline">View application</Link></div>}
      <div className="mb-5 flex gap-2">
        <button onClick={() => setFilter('open')} className={`rounded-full border px-4 py-2 text-xs font-semibold ${filter === 'open' ? 'border-sage bg-sage text-onAccent' : 'border-border text-muted'}`}>Open requests</button>
        <button onClick={() => setFilter('mine')} className={`rounded-full border px-4 py-2 text-xs font-semibold ${filter === 'mine' ? 'border-sage bg-sage text-onAccent' : 'border-border text-muted'}`}>My jobs</button>
      </div>
      {loading ? <Spinner label="Loading the job board…" /> : error ? <ErrorState message={error} onRetry={load} /> : jobs.length === 0 ? (
        <EmptyState title={filter === 'open' ? 'No matching open jobs' : 'No assigned jobs yet'} description={filter === 'open' ? 'New requests for your category and area will appear here.' : 'Accepted jobs will appear here as you begin working.'} />
      ) : <div className="divide-y divide-border border-t border-border">{jobs.map(({ booking, isMine }) => <JobCard key={booking._id} booking={booking} isMine={isMine} />)}</div>}
    </>
  );
}

const nextProviderStatus = {
  Requested: ['Accepted', 'Accept job'],
  Accepted: ['On the way', 'Mark on the way'],
  'On the way': ['In Progress', 'Start work'],
  'In Progress': ['Completed', 'Complete job']
};

export function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingResponse, historyResponse, profileResponse] = await Promise.all([
        api.get(`bookings/${id}`),
        api.get(`bookings/${id}/history`),
        api.get('providers/me').catch(() => null)
      ]);
      setBooking(bookingResponse.data.data.booking);
      setHistory(historyResponse.data.data.history);
      setVerified(profileResponse?.data.data.profile.status === 'verified');
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load this job.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const update = (event) => {
      if (event.detail.bookingId === id) load();
    };
    window.addEventListener('sahulat:booking-status', update);
    return () => window.removeEventListener('sahulat:booking-status', update);
  }, [id, load]);

  async function advance() {
    const [status] = nextProviderStatus[booking.status] || [];
    if (!status) return;
    setBusy(true);
    try {
      await api.patch(`bookings/${id}/status`, { status });
      toast(`Booking updated to ${status}.`, 'success');
      await load();
    } catch (requestError) {
      toast(errorMessage(requestError, 'Could not update this job.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner label="Loading job…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!booking) return null;

  const action = nextProviderStatus[booking.status];
  const assignedToMe = booking.provider?._id === user.id || booking.provider?.id === user.id;

  return (
    <>
      <PageHeader eyebrow="Job details" title={booking.service?.name || 'Service request'} description={<span className="font-mono text-sage">{booking.trackingNo}</span>} action={<StatusBadge status={booking.status} />} />
      <div className="grid gap-5 lg:grid-cols-[1fr_.7fr]">
        <Card className="py-2 sm:py-4">
          <div className="grid gap-5 sm:grid-cols-2">
            <div><p className="text-xs text-muted">Area</p><p className="mt-1 inline-flex items-center gap-2 text-sm text-ivory"><MapPin size={14} className="text-sage" />{booking.area}</p></div>
            <div><p className="text-xs text-muted">Scheduled</p><p className="mt-1 text-sm text-ivory">{formatDate(booking.scheduledAt, { time: true })}</p></div>
            <div className="min-w-0"><p className="text-xs text-muted">Address</p><p className="mt-1 break-words text-sm text-ivory">{booking.address}</p></div>
            <div><p className="text-xs text-muted">Customer price</p><p className="mt-1 text-sm text-sage">{formatMoney(booking.price)}</p></div>
          </div>
          {booking.notes && <div className="mt-6 border-t border-border pt-5"><p className="text-xs text-muted">Customer notes</p><p className="mt-2 text-sm text-sageSoft">{booking.notes}</p></div>}
          <div className="mt-7 border-t border-border pt-5">
            <h2 className="font-semibold text-ivory">Status history</h2>
            <div className="mt-4 space-y-3">
              {history.map((item) => <div key={item._id} className="flex justify-between gap-3 text-sm"><span className="text-sageSoft">{item.to}</span><span className="text-xs text-muted">{formatDate(item.at, { time: true })}</span></div>)}
            </div>
          </div>
        </Card>
        <Card className="h-fit border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="flex items-center gap-3"><span className="text-sage"><BriefcaseBusiness size={18} /></span><div><p className="font-semibold text-ivory">Next step</p><p className="text-xs text-muted">{assignedToMe ? 'This job is assigned to you.' : 'Review the open request.'}</p></div></div>
          {!verified && <p className="mt-5 border-l-2 border-warning/60 py-2 pl-3 text-xs leading-5 text-warning">Provider verification is required before accepting or updating jobs.</p>}
          <Button className="mt-5 w-full" disabled={!verified || !action || busy || (booking.status !== 'Requested' && !assignedToMe)} onClick={advance}>
            {busy ? 'Updating…' : action?.[1] || 'No further action'}
          </Button>
          <Link to="/jobs" className="mt-3 block text-center text-xs text-muted hover:text-sage">Back to job board</Link>
        </Card>
      </div>
    </>
  );
}
