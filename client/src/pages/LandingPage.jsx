import { ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, HeartPulse, House } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { ButtonLink } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { roleHome } from '../components/Navbar.jsx';

const categories = [
  { icon: House, name: 'Home Services', examples: 'Repairs, cleaning and everyday home care' },
  { icon: HeartPulse, name: 'Health', examples: 'Care and wellbeing, when you need it' },
  { icon: BookOpen, name: 'Education', examples: 'Learning support for every age' }
];

const steps = [
  { number: '01', title: 'Choose what you need', text: 'Explore services across home, health and education.' },
  { number: '02', title: 'Book with confidence', text: 'Share a few details and find the right support.' },
  { number: '03', title: 'Get on with your day', text: 'Follow your booking and stay up to date.' }
];

export default function LandingPage() {
  const { user } = useAuth();

  if (user) return <Navigate to={roleHome(user.role)} replace />;

  return (
    <div className="min-h-screen">
      <Navbar publicPage />
      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <section className="grid gap-10 py-12 sm:py-16 lg:min-h-[590px] lg:grid-cols-[1.12fr_.88fr] lg:items-stretch lg:gap-12 lg:py-16">
          <div className="flex flex-col justify-center">
            <p className="landing-enter mb-5 text-[11px] font-bold uppercase tracking-[.24em] text-sage">A little easier, every day</p>
            <h1 className="landing-enter landing-delay-1 max-w-3xl font-serif text-5xl font-medium leading-[.99] tracking-[-.055em] text-ivory sm:text-6xl lg:text-7xl">
              One place for <span className="font-normal italic text-sage">life</span> to run smoothly.
            </h1>
            <p className="landing-enter landing-delay-2 mt-6 max-w-xl text-base leading-7 text-sageSoft sm:text-lg sm:leading-8">
              From home repairs and health support to learning at home, find trusted services that fit your day.
            </p>
            <div className="landing-enter landing-delay-3 mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/login" size="lg">
                Open your workspace <ArrowRight size={17} />
              </ButtonLink>
            </div>
            <a href="#how-it-works" className="landing-enter landing-delay-3 mt-10 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-ivory">
              <ArrowDownRight size={15} className="text-sage" />
              Thoughtful help for the things that matter
            </a>
          </div>

          <aside className="landing-enter landing-delay-2 flex flex-col justify-between bg-forest px-6 py-7 text-white sm:px-9 sm:py-9 lg:my-2 lg:px-10 lg:py-10" aria-label="Sahulat service categories">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-sage">Support for everyday life</p>
              <p className="mt-4 max-w-sm font-serif text-3xl leading-tight tracking-[-.035em] sm:text-4xl">Different needs. One thoughtful place.</p>
            </div>
            <ul className="mt-8">
              {categories.map(({ icon: Icon, name, examples }, index) => (
                <li key={name} className="group border-t border-ivory/20 py-5 sm:py-6">
                  <div className="flex items-start gap-4">
                    <span className="mt-1 text-sage"><Icon size={19} strokeWidth={1.6} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-2xl tracking-tight sm:text-3xl">{name}</h2>
                        <span className="text-[10px] tracking-[.16em] text-white/55">0{index + 1}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-5 text-white/70 sm:text-sm">{examples}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-white/20 pt-5 text-xs text-white/70">A more considered way to get the support you need.</p>
          </aside>
        </section>

        <section className="border-t border-border py-12 sm:py-16" aria-labelledby="services-heading">
          <div className="grid gap-5 sm:grid-cols-[.8fr_1.2fr] sm:items-end">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.2em] text-sage">Made for real life</p>
              <h2 id="services-heading" className="max-w-lg font-serif text-4xl font-medium leading-[1.05] tracking-[-.045em] text-ivory sm:text-5xl">
                Good help, in more ways than one.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-muted sm:justify-self-end">
              Whatever your day calls for, Sahulat brings trusted services closer—so you can spend less time looking and more time living.
            </p>
          </div>
          <div className="mt-9 border-t border-border">
            {categories.map(({ icon: Icon, name, examples }, index) => (
              <div key={name} className="group grid gap-3 border-b border-border py-5 sm:grid-cols-[3rem_1fr_1fr_auto] sm:items-center sm:gap-6 sm:py-6">
                <span className="text-xs font-medium tracking-[.16em] text-muted">0{index + 1}</span>
                <div className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={1.7} className="text-sage" />
                  <h3 className="font-serif text-2xl tracking-tight text-ivory">{name}</h3>
                </div>
                <p className="text-sm leading-6 text-muted">{examples}</p>
                <ArrowUpRight size={18} className="hidden text-sage transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block" />
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="border-t border-border py-12 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.2em] text-sage">Simple by design</p>
              <h2 className="font-serif text-4xl font-medium tracking-[-.045em] text-ivory sm:text-5xl">A smoother way forward.</h2>
            </div>
            <BadgeCheck size={25} strokeWidth={1.5} className="mb-1 text-sage" aria-hidden="true" />
          </div>
          <div className="grid gap-7 border-t border-border pt-6 sm:grid-cols-3 sm:gap-8">
            {steps.map(({ number, title, text }) => (
              <article key={number} className="sm:border-l sm:border-border sm:pl-6">
                <span className="text-xs font-semibold tracking-[.16em] text-sage">{number}</span>
                <h3 className="mt-3 font-serif text-2xl tracking-tight text-ivory">{title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} Sahulat · Everyday services, with care.
      </footer>
    </div>
  );
}
