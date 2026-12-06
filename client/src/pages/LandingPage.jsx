import { ArrowDownRight, ArrowRight, BadgeCheck, CalendarCheck, WalletCards } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { ButtonLink } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { roleHome } from '../components/Navbar.jsx';

const features = [
  { icon: BadgeCheck, title: 'Trusted providers', text: 'Every provider is reviewed before appearing in the marketplace.' },
  { icon: CalendarCheck, title: 'Simple booking', text: 'Choose a service, share your area, and follow each update.' },
  { icon: WalletCards, title: 'Clear payments', text: 'Pay from your Sahulat wallet with a receipt for every booking.' }
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar publicPage />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <section className="relative overflow-hidden py-10 sm:py-16 lg:py-20">
          <div className="absolute -right-20 -top-20 hidden h-80 w-80 rounded-full bg-sage/10 blur-3xl sm:block" />
          <div className="relative max-w-3xl">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[.24em] text-sage">Everyday, made easier</p>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              Everyday help, <span className="font-medium italic text-sage">handled.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-sageSoft sm:text-lg">
              Book trusted home and health services in your neighbourhood. One thoughtful place for the little things that keep life moving.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to={user ? roleHome(user.role) : '/register'} size="lg">{user ? 'Open your workspace' : 'Find a service'} <ArrowRight size={17} /></ButtonLink>
              {!user && <ButtonLink to="/login" variant="secondary" size="lg">Sign in</ButtonLink>}
            </div>
            <div className="mt-10 flex items-center gap-3 text-xs text-muted sm:mt-12">
              <span className="text-sage"><ArrowDownRight size={15} /></span>
              Built around your time, your home, your community.
            </div>
          </div>
        </section>

        <section className="mt-8 sm:mt-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-sage">A calmer way to get it done</p>
              <h2 className="text-2xl font-semibold text-ivory sm:text-3xl">Less searching. More living.</h2>
            </div>
          </div>
          <div className="grid gap-x-8 gap-y-7 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }, index) => (
              <article key={title} className="min-w-0">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-sage"><Icon size={20} /></span>
                  <span className="text-xs font-semibold tracking-widest text-muted">0{index + 1}</span>
                </div>
                <h3 className="text-lg font-semibold text-ivory">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border/70 px-4 py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} Sahulat · Everyday services, with care.
      </footer>
    </div>
  );
}
