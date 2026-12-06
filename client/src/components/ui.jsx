import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LoaderCircle, Search } from 'lucide-react';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  as: Component = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-sage text-onAccent hover:bg-sage/90 disabled:bg-sage/40',
    secondary: 'border border-border bg-transparent text-ivory hover:bg-surface2',
    ghost: 'text-muted hover:bg-surface2 hover:text-ivory',
    danger: 'bg-danger/15 text-danger hover:bg-danger/25'
  };
  const sizes = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm'
  };

  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

export function ButtonLink({ to, ...props }) {
  return <Button as={Link} to={to} {...props} />;
}

export const Input = forwardRef(function Input({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`w-full rounded-xl border border-border bg-surface2 px-3.5 py-3 text-sm text-ivory outline-none placeholder:text-muted/70 focus:border-sage focus:ring-2 focus:ring-sage/20 ${className}`}
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea({ className = '', ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`min-h-28 w-full rounded-xl border border-border bg-surface2 px-3.5 py-3 text-sm text-ivory outline-none placeholder:text-muted/70 focus:border-sage focus:ring-2 focus:ring-sage/20 ${className}`}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={`w-full rounded-xl border border-border bg-surface2 px-3.5 py-3 text-sm text-ivory outline-none focus:border-sage focus:ring-2 focus:ring-sage/20 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

export function Field({ label, error, hint, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-sageSoft">{label}</span>
      {children}
      {error && <span className="block text-xs text-danger">{error.message || error}</span>}
      {!error && hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`min-w-0 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'sage', className = '' }) {
  const tones = {
    sage: 'border-sage/20 bg-sage/10 text-sage',
    muted: 'border-border bg-surface2 text-muted',
    danger: 'border-danger/25 bg-danger/10 text-danger',
    warning: 'border-warning/25 bg-warning/10 text-warning',
    success: 'border-sage/20 bg-sage/10 text-sage'
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tones[tone] || tones.sage} ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const tone = status === 'Completed' || status === 'Accepted' || status === 'verified'
    ? 'success'
    : status === 'Cancelled' || status === 'rejected'
      ? 'danger'
      : status === 'In Progress' || status === 'On the way' || status === 'pending'
        ? 'warning'
        : 'muted';
  return <Badge tone={tone}>{status || 'Unknown'}</Badge>;
}

export function VerifiedBadge() {
  return (
    <Badge tone="success">
      <CheckCircle2 size={12} /> Verified
    </Badge>
  );
}

export function Spinner({ label = 'Loading', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-12 text-sm text-muted ${className}`} role="status">
      <LoaderCircle size={19} className="animate-spin text-sage" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="px-2 py-12 text-center">
      <div className="mx-auto mb-4 grid h-11 w-11 place-items-center text-sage">
        <Search size={18} />
      </div>
      <h3 className="font-semibold text-ivory">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-sage">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, width = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/70 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${width} rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-ivory">{title}</h2>
          <button onClick={onClose} className="rounded-lg px-2 py-1 text-muted hover:bg-surface2 hover:text-ivory" aria-label="Close dialog">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="border-l-2 border-danger/60 py-2 pl-4">
      <p className="text-sm text-danger">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
