import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Activity, BadgeCheck, Banknote, CalendarDays, Search, ShieldCheck, Users } from 'lucide-react';
import api from '../api/client.js';
import { applyValidationErrors, errorMessage } from '../api/errors.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, Field, Input, Modal, PageHeader, Select, Spinner, StatusBadge, Textarea } from '../components/ui.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

function StatCard({ label, value, icon: Icon, caption }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs text-muted">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-ivory">{value}</p>{caption && <p className="mt-2 text-xs text-muted">{caption}</p>}</div>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest/40 text-sage"><Icon size={18} /></span>
      </div>
    </Card>
  );
}

function BarGroup({ title, rows }) {
  const maximum = Math.max(...rows.map((row) => row.count), 1);
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-semibold text-ivory">{title}</h2>
      {rows.length === 0 ? <p className="mt-5 text-sm text-muted">No data yet.</p> : (
        <div className="mt-5 space-y-4">
          {rows.slice(0, 7).map((row) => (
            <div key={row._id}>
              <div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="truncate text-sageSoft">{row._id || 'Other'}</span><span className="shrink-0 text-muted">{row.count}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-surface2"><div className="h-full rounded-full bg-sage" style={{ width: `${Math.max(4, row.count / maximum * 100)}%` }} /></div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('admin/stats');
      setStats(data.data);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  const totalBookings = useMemo(() => (stats?.bookingsByStatus || []).reduce((sum, item) => sum + item.count, 0), [stats]);
  const requestedBookings = useMemo(
    () => stats?.bookingsByStatus.find((item) => item._id === 'Requested')?.count || 0,
    [stats]
  );

  return (
    <>
      <PageHeader
        eyebrow="Marketplace overview"
        title="Admin dashboard"
        description="A clear snapshot of new service requests, users, and provider applications."
        action={<div className="flex flex-wrap gap-2"><ButtonLink to="/admin/users" variant="secondary" size="sm">View users</ButtonLink><ButtonLink to="/admin/bookings" size="sm">Service requests</ButtonLink></div>}
      />
      {loading ? <Spinner label="Loading marketplace stats…" /> : error ? <ErrorState message={error} onRetry={load} /> : stats && (
        <>
          <div className="grid divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-5">
            <StatCard label="Total bookings" value={totalBookings} icon={CalendarDays} />
            <StatCard label="New service requests" value={requestedBookings} icon={Activity} caption="Waiting for a provider" />
            <StatCard label="Simulated revenue" value={formatMoney(stats.simulatedRevenue)} icon={Banknote} caption="Paid bookings only" />
            <StatCard label="Registered users" value={stats.totals.users} icon={Users} caption={`${stats.totals.providers} providers`} />
            <StatCard label="Pending applications" value={stats.totals.pendingProviders} icon={ShieldCheck} caption="Provider reviews" />
          </div>
          <div className="mt-5 grid divide-y divide-border border-t border-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <BarGroup title="Bookings by status" rows={stats.bookingsByStatus} />
            <BarGroup title="Demand by category" rows={stats.bookingsByCategory} />
            <BarGroup title="Bookings by area" rows={stats.bookingsByArea} />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
            <div className="flex items-center gap-3"><Activity size={17} className="text-sage" /><p className="text-sm text-sageSoft">Marketplace reporting is based on current booking records.</p></div>
            <Badge tone="muted">Live data</Badge>
          </div>
        </>
      )}
    </>
  );
}

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset } = useForm();
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('admin/users', { params: { ...filters, page, limit } });
      setUsers(data.data.users);
      setTotal(data.data.total);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load users.'));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  function applyFilters(values) {
    setFilters(Object.fromEntries(Object.entries(values).filter(([, value]) => value)));
    setPage(1);
  }

  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <PageHeader
        eyebrow="Accounts and roles"
        title="Users"
        description={`${total} registered accounts across customers, providers, and admins.`}
        action={<ButtonLink to="/admin/bookings" variant="secondary" size="sm">View service requests</ButtonLink>}
      />
      <Card className="mb-5 border-y border-border py-4 sm:py-5">
        <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto_auto]" onSubmit={handleSubmit(applyFilters)}>
          <Field label="Search users">
            <Input placeholder="Name or email" {...register('search')} />
          </Field>
          <Field label="Role">
            <Select {...register('role')}>
              <option value="">All roles</option>
              <option value="customer">Customer</option>
              <option value="provider">Provider</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <Button type="submit"><Search size={15} /> Search</Button>
          </div>
          <div className="flex items-end">
            <Button type="button" variant="secondary" onClick={() => { reset({}); setFilters({}); setPage(1); }}>Clear</Button>
          </div>
        </form>
      </Card>

      {loading ? <Spinner label="Loading users…" /> : error ? <ErrorState message={error} onRetry={load} /> : users.length === 0 ? (
        <EmptyState title="No users found" description="Try a different search or role." />
      ) : (
        <>
          <div className="divide-y divide-border border-y border-border">
            {users.map((user) => (
              <article key={user._id} className="flex min-w-0 flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface2 text-sm font-semibold text-sage">
                    {user.profilePictureUrl
                      ? <img src={user.profilePictureUrl} alt="" className="h-full w-full rounded-full object-cover" />
                      : user.name?.trim()?.[0]?.toUpperCase() || '?'}
                  </span>
                  <div className="min-w-0">
                    <p className="break-words font-medium text-ivory">{user.name}</p>
                    <p className="break-all text-xs text-muted">{user.email}</p>
                    <p className="mt-1 text-xs text-muted">{user.phone || 'No phone'} · {user.area || 'Area not set'}</p>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-3 pl-[3.25rem] sm:w-auto sm:justify-end sm:pl-0">
                  <Badge tone={user.role === 'admin' ? 'warning' : user.role === 'provider' ? 'sage' : 'muted'}>{user.role}</Badge>
                  {user.role === 'customer' && <span className="text-xs text-sageSoft">{formatMoney(user.walletBalance || 0)}</span>}
                  <span className="text-xs text-muted">{formatDate(user.createdAt)}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <span>{total} users · page {page} of {pages}</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function RejectModal({ profile, onClose, onRejected }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm();
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(values) {
    setBusy(true);
    setFormError('');
    try {
      await api.patch(`admin/providers/${profile._id}/reject`, values);
      onRejected();
    } catch (error) {
      const hasFieldErrors = applyValidationErrors(error, setError);
      if (!hasFieldErrors) setFormError(errorMessage(error, 'Could not reject application.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="Reject application">
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <Field label="Reason for rejection" error={errors.reason}>
          <Textarea placeholder="Explain what needs to be corrected." {...register('reason', { required: 'A reason is required.', maxLength: { value: 1000, message: 'Keep the reason under 1000 characters.' } })} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" disabled={busy}>{busy ? 'Saving…' : 'Reject application'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminProvidersPage() {
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('admin/providers', { params: status ? { status } : {} });
      setProfiles(data.data.profiles);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load provider applications.'));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  async function verify(profile) {
    setBusyId(profile._id);
    try {
      await api.patch(`admin/providers/${profile._id}/verify`);
      toast(`${profile.user?.name || 'Provider'} verified.`, 'success');
      await load();
    } catch (requestError) {
      toast(errorMessage(requestError, 'Could not verify provider.'), 'error');
    } finally {
      setBusyId('');
    }
  }

  function rejected() {
    setSelected(null);
    toast('Application rejected.', 'success');
    load();
  }

  return (
    <>
      <PageHeader eyebrow="Trust and safety" title="Provider applications" description="Track every provider application and review documents before providers accept jobs." />
      <div className="mb-5 max-w-xs">
        <Field label="Application status">
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All applications</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </Select>
        </Field>
      </div>
      {loading ? <Spinner label="Loading applications…" /> : error ? <ErrorState message={error} onRetry={load} /> : profiles.length === 0 ? (
        <EmptyState title="No applications here" description="There are no applications with this status." />
      ) : (
        <div className="divide-y divide-border border-y border-border">
          {profiles.map((profile) => (
            <Card key={profile._id} className="py-5 sm:py-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold text-ivory">{profile.user?.name || 'Provider'}</h2><StatusBadge status={profile.status} /></div>
                  <p className="mt-1 text-sm text-muted">{profile.user?.email} · {profile.user?.area || 'Area not set'}</p>
                  <p className="mt-3 text-sm text-sageSoft">{profile.category}</p>
                  {profile.bio && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{profile.bio}</p>}
                </div>
                {profile.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => verify(profile)} disabled={busyId === profile._id}><BadgeCheck size={15} />{busyId === profile._id ? 'Saving…' : 'Verify'}</Button>
                    <Button size="sm" variant="secondary" onClick={() => setSelected(profile)} disabled={busyId === profile._id}>Reject</Button>
                  </div>
                )}
              </div>
              {profile.status === 'rejected' && profile.rejectionReason && <p className="mt-3 text-sm text-danger">Reason: {profile.rejectionReason}</p>}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                {(profile.documents || []).map((document) => (
                  <a key={document.publicId} href={document.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-sage hover:bg-surface2">
                    <ShieldCheck size={14} /> Open {document.type.split('/')[1]?.toUpperCase() || 'document'}
                  </a>
                ))}
                {profile.documents?.length === 0 && <p className="text-xs text-warning">No documents attached.</p>}
              </div>
            </Card>
          ))}
        </div>
      )}
      {selected && <RejectModal profile={selected} onClose={() => setSelected(null)} onRejected={rejected} />}
    </>
  );
}

export function AdminBookingsPage() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset } = useForm();
  const limit = 15;

  useEffect(() => {
    api.get('services').then(({ data }) => setServices(data.data.services)).catch(() => setServices([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('admin/bookings', {
        params: { ...filters, page, limit }
      });
      setBookings(data.data.bookings);
      setTotal(data.data.total);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load bookings.'));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  function applyFilters(values) {
    setFilters(Object.fromEntries(Object.entries(values).filter(([, value]) => value)));
    setPage(1);
  }

  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <PageHeader eyebrow="Incoming service requests" title="Service requests" description="Every customer booking appears here. Search by tracking number or customer, then filter by status." />
      <Card className="mb-5 border-y border-border py-4 sm:py-5">
        <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" onSubmit={handleSubmit(applyFilters)}>
          <Field label="Search">
            <Input placeholder="Tracking no, name, or email" {...register('search')} />
          </Field>
          <Field label="Status">
            <Select {...register('status')}><option value="">All statuses</option>{['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</Select>
          </Field>
          <Field label="Category">
            <Select {...register('category')}><option value="">All categories</option>{[...new Set(services.map((service) => service.category))].map((category) => <option key={category}>{category}</option>)}</Select>
          </Field>
          <Field label="Area"><Input placeholder="e.g. DHA" {...register('area')} /></Field>
          <Field label="Scheduled from"><Input type="date" {...register('dateFrom')} /></Field>
          <Field label="Scheduled to"><Input type="date" {...register('dateTo')} /></Field>
          <div className="flex items-end gap-2 sm:col-span-2">
            <Button type="submit"><Search size={15} /> Apply filters</Button>
            <Button type="button" variant="secondary" onClick={() => { reset({}); setFilters({}); setPage(1); }}>Clear</Button>
          </div>
        </form>
      </Card>

      {loading ? <Spinner label="Searching bookings…" /> : error ? <ErrorState message={error} onRetry={load} /> : bookings.length === 0 ? (
        <EmptyState title="No matching bookings" description="Try widening your search or clearing the filters." />
      ) : (
        <>
          <div className="divide-y divide-border border-y border-border sm:hidden">
            {bookings.map((booking) => (
              <article key={booking._id} className="min-w-0 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-all font-mono text-xs text-sage">{booking.trackingNo}</p>
                    <p className="mt-1 break-words text-sm text-ivory">{booking.customer?.name || '—'}</p>
                    <p className="break-all text-xs text-muted">{booking.customer?.email}</p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div><p className="text-muted">Service</p><p className="mt-1 break-words text-sageSoft">{booking.service?.name || '—'}</p></div>
                  <div><p className="text-muted">Area</p><p className="mt-1 break-words text-sageSoft">{booking.area}</p></div>
                  <div><p className="text-muted">Scheduled</p><p className="mt-1 text-sageSoft">{formatDate(booking.scheduledAt, { time: true })}</p></div>
                  <div><p className="text-muted">Price</p><p className="mt-1 text-ivory">{formatMoney(booking.price)}</p></div>
                </div>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border bg-surface2/60 text-xs text-muted">
                  <tr>{['Tracking', 'Customer', 'Service', 'Area', 'Scheduled', 'Status', 'Price'].map((header) => <th key={header} className="px-4 py-3 font-medium">{header}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-surface2/30">
                      <td className="px-4 py-4 font-mono text-xs text-sage">{booking.trackingNo}</td>
                      <td className="px-4 py-4"><p className="text-ivory">{booking.customer?.name || '—'}</p><p className="mt-1 text-xs text-muted">{booking.customer?.email}</p></td>
                      <td className="px-4 py-4 text-sageSoft">{booking.service?.name || '—'}</td>
                      <td className="px-4 py-4 text-sageSoft">{booking.area}</td>
                      <td className="px-4 py-4 text-xs text-muted">{formatDate(booking.scheduledAt, { time: true })}</td>
                      <td className="px-4 py-4"><StatusBadge status={booking.status} /></td>
                      <td className="px-4 py-4 text-ivory">{formatMoney(booking.price)}</td>
                    </tr>
                  ))}
                </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <span>{total} bookings · page {page} of {pages}</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
