import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowDownLeft,
  ArrowRight,
  CalendarDays,
  CreditCard,
  MapPin,
  Printer,
  ReceiptText,
  WalletCards,
  Wrench
} from 'lucide-react';
import api from '../api/client.js';
import { applyValidationErrors, errorMessage } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, Field, Input, Modal, PageHeader, Select, Spinner, StatusBadge, Textarea, VerifiedBadge } from '../components/ui.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

function BookingModal({ service, onClose, onCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    defaultValues: { area: user?.area || '' }
  });

  async function submit(values) {
    setBusy(true);
    setFormError('');
    try {
      const { data } = await api.post('bookings', {
        serviceId: service._id,
        area: values.area,
        address: values.address,
        scheduledAt: new Date(values.scheduledAt).toISOString(),
        notes: values.notes || ''
      });
      toast(`Request ${data.data.booking.trackingNo} created.`, 'success');
      onCreated(data.data.booking);
    } catch (error) {
      const fieldErrors = applyValidationErrors(error, setError);
      if (!fieldErrors) setFormError(errorMessage(error, 'Could not create booking.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Book ${service.name}`}>
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {formError && <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">{formError}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <div><p className="text-xs text-muted">Starting price</p><p className="mt-1 font-semibold text-sage">{formatMoney(service.basePrice)}</p></div>
          <Badge>{service.category}</Badge>
        </div>
        <Field label="Area" error={errors.area}>
          <Input placeholder="e.g. DHA" {...register('area', { required: 'Area is required.' })} />
        </Field>
        <Field label="Service address" error={errors.address}>
          <Input placeholder="Street, block, area" {...register('address', { required: 'Address is required.', minLength: { value: 5, message: 'Enter a more complete address.' } })} />
        </Field>
        <Field label="Scheduled date and time" error={errors.scheduledAt}>
          <Input type="datetime-local" min={localNow} {...register('scheduledAt', { required: 'Choose a date and time.' })} />
        </Field>
        <Field label="Notes (optional)" error={errors.notes}>
          <Textarea placeholder="Anything your provider should know?" {...register('notes', { maxLength: { value: 2000, message: 'Notes are too long.' } })} />
        </Field>
        <p className="text-xs leading-5 text-muted">The final amount is set by the service on the server. No price is entered here.</p>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Request booking'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function ServicesPage() {
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('services', { params: category ? { category } : {} });
      setServices(data.data.services);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load services.'));
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { load(); }, [load]);
  const categories = useMemo(() => [...new Set(services.map((service) => service.category))], [services]);

  return (
    <>
      <PageHeader eyebrow="Marketplace" title="Services" description="Find trusted help for the things that matter at home and in your neighbourhood." />
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setCategory('')} className={`rounded-full border px-3.5 py-2 text-xs font-semibold ${!category ? 'border-sage bg-sage text-onAccent' : 'border-border text-muted hover:text-ivory'}`}>All services</button>
        {categories.map((item) => (
          <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-3.5 py-2 text-xs font-semibold ${category === item ? 'border-sage bg-sage text-onAccent' : 'border-border text-muted hover:text-ivory'}`}>{item}</button>
        ))}
        {category && !categories.includes(category) && <Badge>{category}</Badge>}
      </div>

      {loading ? <Spinner label="Finding available services…" /> : error ? <ErrorState message={error} onRetry={load} /> : services.length === 0 ? (
        <EmptyState title="No services found" description="Try another category or check back later." />
      ) : (
        <div className="divide-y divide-border border-y border-border">
          {services.map((service) => (
            <article key={service._id} className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 sm:grid-cols-[2rem_minmax(0,1fr)_auto_auto]">
              <span className="text-sage"><Wrench size={19} /></span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">{service.category}</p>
                <h2 className="mt-1 break-words font-semibold text-ivory">{service.name}</h2>
                <p className="mt-1 text-sm leading-5 text-muted">{service.description || 'A trusted Sahulat service in your area.'}</p>
              </div>
              <div className="col-start-2 sm:col-start-auto">
                <p className="text-[10px] uppercase tracking-widest text-muted">From</p>
                <p className="mt-1 font-semibold text-sage">{formatMoney(service.basePrice)}</p>
              </div>
              <Button size="sm" className="col-start-2 justify-self-start sm:col-start-auto" onClick={() => setSelected(service)}>Book <ArrowRight size={14} /></Button>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <BookingModal
          service={selected}
          onClose={() => setSelected(null)}
          onCreated={(booking) => navigate(`/bookings/${booking._id}`)}
        />
      )}
    </>
  );
}

function BookingCard({ booking }) {
  return (
    <Link to={`/bookings/${booking._id}`} className="block min-w-0 py-4 transition-colors hover:bg-white/[.02]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="break-words font-semibold text-ivory">{booking.service?.name || 'Service booking'}</p>
          <p className="mt-1 break-all font-mono text-xs text-sage">{booking.trackingNo}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>
      <div className="mt-4 grid gap-3 border-t border-border pt-4 text-xs text-muted sm:grid-cols-2 lg:grid-cols-3">
        <span className="inline-flex items-center gap-2"><CalendarDays size={14} />{formatDate(booking.scheduledAt, { time: true })}</span>
        <span className="inline-flex items-center gap-2"><MapPin size={14} />{booking.area}</span>
        <span className="inline-flex items-center gap-2"><CreditCard size={14} />{booking.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'} · {formatMoney(booking.price)}</span>
      </div>
    </Link>
  );
}

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('bookings');
      setBookings(data.data.bookings);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const changed = () => load();
    window.addEventListener('sahulat:booking-status', changed);
    return () => window.removeEventListener('sahulat:booking-status', changed);
  }, [load]);

  return (
    <>
      <PageHeader eyebrow="Your activity" title="My bookings" description="Keep an eye on every request, from the first update to the receipt." />
      {loading ? <Spinner label="Loading your bookings…" /> : error ? <ErrorState message={error} onRetry={load} /> : bookings.length === 0 ? (
        <EmptyState title="Your next booking starts here" description="Browse services and make a request in just a few steps." action={<ButtonLink to="/services">Explore services</ButtonLink>} />
      ) : (
        <div className="divide-y divide-border border-t border-border">{bookings.map((booking) => <BookingCard key={booking._id} booking={booking} />)}</div>
      )}
    </>
  );
}

export function BookingDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const paymentKey = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingResponse, historyResponse] = await Promise.all([
        api.get(`bookings/${id}`),
        api.get(`bookings/${id}/history`)
      ]);
      setBooking(bookingResponse.data.data.booking);
      setHistory(historyResponse.data.data.history);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load this booking.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const changed = (event) => {
      if (event.detail.bookingId === id) load();
    };
    window.addEventListener('sahulat:booking-status', changed);
    return () => window.removeEventListener('sahulat:booking-status', changed);
  }, [id, load]);

  async function cancelBooking() {
    if (!window.confirm('Cancel this booking request?')) return;
    setBusy(true);
    try {
      await api.patch(`bookings/${id}/status`, { status: 'Cancelled' });
      toast('Booking cancelled.', 'success');
      await load();
    } catch (requestError) {
      toast(errorMessage(requestError, 'Could not cancel booking.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!paymentKey.current) paymentKey.current = crypto.randomUUID();
    setBusy(true);
    try {
      await api.post(`bookings/${id}/pay`, null, {
        headers: { 'Idempotency-Key': paymentKey.current }
      });
      paymentKey.current = null;
      toast('Wallet payment complete.', 'success');
      await load();
    } catch (requestError) {
      toast(errorMessage(requestError, 'Payment failed. Retry to safely reuse this payment key.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner label="Loading booking…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!booking) return null;

  const canCancel = ['Requested', 'Accepted'].includes(booking.status) && booking.paymentStatus !== 'paid';
  const canPay = booking.paymentStatus !== 'paid' && booking.status !== 'Cancelled';

  return (
    <>
      <PageHeader
        eyebrow="Booking details"
        title={booking.service?.name || 'Service booking'}
        description={<span className="font-mono text-sage">{booking.trackingNo}</span>}
        action={<StatusBadge status={booking.status} />}
      />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <Card className="p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <div><p className="text-xs text-muted">Scheduled</p><p className="mt-1 inline-flex items-center gap-2 text-sm text-ivory"><CalendarDays size={15} className="text-sage" />{formatDate(booking.scheduledAt, { time: true })}</p></div>
            <div><p className="text-xs text-muted">Area</p><p className="mt-1 inline-flex items-center gap-2 text-sm text-ivory"><MapPin size={15} className="text-sage" />{booking.area}</p></div>
            <div><p className="text-xs text-muted">Service address</p><p className="mt-1 text-sm text-ivory">{booking.address}</p></div>
            <div><p className="text-xs text-muted">Provider</p><p className="mt-1 text-sm text-ivory">{booking.provider?.name || 'Waiting for a provider'}</p></div>
          </div>
          {booking.notes && <div className="mt-6 border-t border-border pt-5"><p className="text-xs text-muted">Notes</p><p className="mt-2 text-sm leading-6 text-sageSoft">{booking.notes}</p></div>}
          <div className="mt-7 border-t border-border pt-5">
            <h2 className="font-semibold text-ivory">Status timeline</h2>
            {history.length === 0 ? <p className="mt-4 text-sm text-muted">No status updates yet.</p> : (
              <ol className="mt-5 space-y-0">
                {history.map((item) => (
                  <li key={item._id} className="relative flex gap-4 pb-6 last:pb-0">
                    <span className="relative mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-sage/40 bg-sage/10">
                      <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                      {item !== history[history.length - 1] && <span className="absolute left-1/2 top-5 h-8 w-px -translate-x-1/2 bg-border" />}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-ivory">{item.to}</p>
                        <span className="text-xs text-muted">{formatDate(item.at, { time: true })}</span>
                      </div>
                      {item.reason && <p className="mt-1 text-xs text-muted">{item.reason}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-xs uppercase tracking-widest text-muted">Payment summary</p>
            <p className="mt-3 text-3xl font-semibold text-sage">{formatMoney(booking.price)}</p>
            <p className="mt-2 text-sm text-muted">Payment status: <span className={booking.paymentStatus === 'paid' ? 'text-sage' : 'text-warning'}>{booking.paymentStatus}</span></p>
            <div className="mt-5 space-y-2">
              {canPay && <Button className="w-full" onClick={pay} disabled={busy}><CreditCard size={16} />{busy ? 'Processing…' : 'Pay from wallet'}</Button>}
              {canCancel && <Button className="w-full" variant="secondary" onClick={cancelBooking} disabled={busy}>Cancel booking</Button>}
              <ButtonLink to={`/bookings/${id}/receipt`} className="w-full" variant="ghost"><ReceiptText size={16} /> View receipt</ButtonLink>
            </div>
          </Card>
          {booking.paymentRef && <Card className="p-5"><p className="text-xs text-muted">Payment reference</p><p className="mt-2 break-all font-mono text-xs text-sage">{booking.paymentRef}</p></Card>}
        </div>
      </div>
    </>
  );
}

export function ReceiptPage() {
  const { id } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [providerVerified, setProviderVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [receiptResponse, bookingResponse] = await Promise.all([
        api.get(`bookings/${id}/receipt`),
        api.get(`bookings/${id}`)
      ]);
      const data = receiptResponse.data.data;
      const booking = bookingResponse.data.data.booking;
      setReceipt(data);
      if (booking.provider?._id || booking.provider?.id) {
        try {
          const providerResponse = await api.get('providers', {
            params: { category: booking.category, area: booking.area }
          });
          const providerId = booking.provider._id || booking.provider.id;
          setProviderVerified(providerResponse.data.data.providers.some((provider) => provider.id === providerId));
        } catch {
          setProviderVerified(false);
        }
      }
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load receipt.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Spinner label="Preparing receipt…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!receipt) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-5 flex items-center justify-between gap-3">
        <Link to={`/bookings/${id}`} className="text-sm text-sage hover:text-ivory">← Booking details</Link>
        <Button variant="secondary" onClick={() => window.print()}><Printer size={16} /> Print receipt</Button>
      </div>
      <Card className="print-card p-6 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-sage">Sahulat · Receipt</p><h1 className="mt-3 text-3xl font-semibold text-ivory">Payment record</h1></div>
          <StatusBadge status={receipt.paymentStatus} />
        </div>
        <div className="grid gap-5 border-b border-border py-7 sm:grid-cols-2">
          <div><p className="text-xs text-muted">Tracking number</p><p className="mt-1 font-mono text-sm text-sage">{receipt.trackingNo}</p></div>
          <div><p className="text-xs text-muted">Booking status</p><div className="mt-2"><StatusBadge status={receipt.status} /></div></div>
          <div><p className="text-xs text-muted">Service</p><p className="mt-1 text-sm text-ivory">{receipt.service || '—'}</p></div>
          <div><p className="text-xs text-muted">Provider</p><div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ivory">{receipt.provider || 'Not assigned'}{providerVerified && <VerifiedBadge />}</div></div>
          <div><p className="text-xs text-muted">Payment reference</p><p className="mt-1 break-all font-mono text-xs text-ivory">{receipt.paymentRef || 'Not paid'}</p></div>
          <div><p className="text-xs text-muted">Paid at</p><p className="mt-1 text-sm text-ivory">{formatDate(receipt.paidAt, { time: true })}</p></div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 py-6">
          <span className="text-sm text-muted">Total amount</span>
          <span className="text-3xl font-semibold text-sage">{formatMoney(receipt.amount)}</span>
        </div>
        <div className="border-t border-border pt-6">
          <h2 className="font-semibold text-ivory">Status history</h2>
          <div className="mt-4 space-y-3">
            {receipt.history.map((item) => (
              <div key={item._id} className="flex items-start justify-between gap-4 text-sm">
                <span className="text-sageSoft">{item.from ? `${item.from} → ` : ''}{item.to}</span>
                <span className="shrink-0 text-xs text-muted">{formatDate(item.at, { time: true })}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

export function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('wallet');
      setWallet(data.data);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load your wallet.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <PageHeader eyebrow="Your money" title="Wallet" description="A clear view of your Sahulat balance and payment history." />
      {loading ? <Spinner label="Loading wallet…" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <>
          <Card className="mb-6 max-w-xl overflow-hidden border-y border-border py-6 sm:py-8">
            <div className="flex items-center justify-between">
              <div><p className="text-xs uppercase tracking-widest text-muted">Available balance</p><p className="mt-3 text-4xl font-semibold tracking-tight text-sage">{formatMoney(wallet.balance)}</p></div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest/50 text-sage"><WalletCards size={22} /></span>
            </div>
            <p className="mt-6 text-xs text-muted">Your wallet balance is managed by Sahulat. Demo top-ups are not available.</p>
          </Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ivory">Transactions</h2>
            <Badge tone="muted">{wallet.transactions.length} records</Badge>
          </div>
          {wallet.transactions.length === 0 ? <EmptyState title="No transactions yet" description="Payments you make will appear here." /> : (
            <Card className="divide-y divide-border">
              {wallet.transactions.map((transaction) => (
                <div key={transaction._id} className="flex items-center justify-between gap-4 p-4 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-9 w-9 place-items-center rounded-xl ${transaction.type === 'debit' ? 'bg-danger/10 text-danger' : 'bg-sage/10 text-sage'}`}>
                      <ArrowDownLeft size={17} />
                    </span>
                    <div><p className="text-sm font-medium capitalize text-ivory">{transaction.type} · {transaction.status}</p><p className="mt-1 text-xs text-muted">{formatDate(transaction.createdAt, { time: true })}</p></div>
                  </div>
                  <div className="text-right"><p className={`font-semibold ${transaction.type === 'debit' ? 'text-ivory' : 'text-sage'}`}>{transaction.type === 'debit' ? '−' : '+'}{formatMoney(transaction.amount)}</p>{transaction.balanceAfter !== null && <p className="mt-1 text-xs text-muted">Balance {formatMoney(transaction.balanceAfter)}</p>}</div>
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </>
  );
}
