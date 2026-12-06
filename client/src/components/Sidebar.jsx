import { NavLink } from 'react-router-dom';
import {
  BriefcaseBusiness,
  ClipboardList,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Users,
  Wallet,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const linksByRole = {
  customer: [
    { to: '/services', label: 'Services', icon: Wrench },
    { to: '/bookings', label: 'My bookings', icon: ClipboardList },
    { to: '/wallet', label: 'Wallet', icon: Wallet }
  ],
  provider: [
    { to: '/jobs', label: 'Job board', icon: BriefcaseBusiness },
    { to: '/provider/apply', label: 'Provider profile', icon: ShieldCheck },
    { to: '/wallet', label: 'Wallet', icon: Wallet }
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/providers', label: 'Provider applications', icon: ShieldCheck },
    { to: '/admin/bookings', label: 'Service requests', icon: ClipboardList }
  ]
};

function LinkItems({ links, collapsed = false, onNavigate }) {
  return links.map(({ to, label, icon: Icon }) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/admin'}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive ? 'bg-sage/10 text-sage' : 'text-muted hover:bg-surface2 hover:text-ivory'
        } ${collapsed ? 'md:justify-center md:px-2' : ''}`
      }
    >
      <Icon size={17} />
      <span className={collapsed ? 'md:hidden' : ''}>{label}</span>
    </NavLink>
  ));
}

export default function Sidebar({ collapsed = false, onToggle, mobileOpen = false, onClose }) {
  const { user } = useAuth();
  const links = linksByRole[user?.role] || [];

  return (
    <>
      <aside className={`sticky top-[4.5rem] hidden h-[calc(100vh-4.5rem)] shrink-0 flex-col border-r border-border/80 px-3 py-6 transition-[width] duration-200 md:flex ${collapsed ? 'w-[4.5rem]' : 'w-60 px-4'}`}>
        {!collapsed && <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted">Workspace</p>}
        <nav className="space-y-1">
          <LinkItems links={links} collapsed={collapsed} />
        </nav>
        {!collapsed && (
          <div className="px-3 pt-8">
            <p className="text-xs font-semibold text-sage">Sahulat care</p>
            <p className="mt-2 text-xs leading-5 text-muted">Book trusted everyday services across your neighbourhood.</p>
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          className={`mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-xs text-muted hover:bg-surface2 hover:text-sage ${collapsed ? 'justify-center px-2' : ''}`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          {!collapsed && <span></span>}
        </button>
      </aside>
      <div
        className={`fixed inset-x-0 bottom-0 top-[4.5rem] z-40 md:hidden ${mobileOpen ? '' : 'pointer-events-none invisible'}`}
        aria-hidden={!mobileOpen}
      >
        <button type="button" onClick={onClose} className="absolute inset-0 bg-black/60" aria-label="Close navigation" tabIndex={mobileOpen ? 0 : -1} />
        <aside
          id="mobile-sidebar"
          className={`absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-bg px-4 py-6 transition-transform duration-200 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted">Workspace</p>
          <nav className="space-y-1"><LinkItems links={links} onNavigate={onClose} /></nav>
          <div className="mt-auto px-3 pt-8">
            <p className="text-xs font-semibold text-sage">Sahulat care</p>
            <p className="mt-2 text-xs leading-5 text-muted">Book trusted everyday services across your neighbourhood.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
