import { Fragment, useEffect, useState } from 'react';
import { FaCalendarAlt, FaBullhorn, FaImages, FaInbox, FaSignOutAlt, FaStar, FaUserPlus, FaVideo } from 'react-icons/fa';
import { connected, run, supabase } from './supabase';
import { AskHost } from './controls';
import ErrorBoundary from '../../src/components/ErrorBoundary';
import { today } from '../../src/lib/booking';
import Login from './Login';
import Bookings from './Bookings';
import Leads from './Leads';
import Dates from './Dates';
import SpecialDates from './SpecialDates';
import Ads from './Ads';
import Photos from './Photos';
import Testimonials from './Testimonials';

// `part` starts a group in the side menu
const pages = [
  { id: 'bookings', name: 'Bookings', icon: FaInbox, page: Bookings, part: 'Hall' },
  { id: 'leads', name: 'Leads', icon: FaUserPlus, page: Leads },
  { id: 'dates', name: 'Dates & Rates', icon: FaCalendarAlt, page: Dates },
  { id: 'special', name: 'Special Dates', icon: FaStar, page: SpecialDates },
  { id: 'ads', name: 'Ads', icon: FaBullhorn, page: Ads, part: 'Website' },
  { id: 'photos', name: 'Photos', icon: FaImages, page: Photos },
  { id: 'testimonials', name: 'Testimonials', icon: FaVideo, page: Testimonials },
];

const fromHash = () => pages.find((p) => `#${p.id}` === window.location.hash) ?? pages[0];

function Notice({ title, children }) {
  return (
    <main className="grid min-h-screen place-items-center bg-maroon-gradient p-5">
      <div className="card max-w-lg">
        <h1 className="text-2xl">{title}</h1>
        <div className="mt-3 space-y-3 leading-relaxed">{children}</div>
      </div>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [access, setAccess] = useState('checking'); // checking | yes | no | error text
  const [current, setCurrent] = useState(fromHash);
  const [requests, setRequests] = useState(0); // new booking requests, shown in the menu
  const [leads, setLeads] = useState(0); // new leads, too

  useEffect(() => {
    if (!connected) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user.id ?? null));
    const onHash = () => setCurrent(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setAccess('checking');
    run(supabase.rpc('is_admin')).then((ok) => setAccess(ok ? 'yes' : 'no')).catch((e) => setAccess(e.message));
  }, [user]);

  useEffect(() => {
    if (access !== 'yes') return undefined;
    const count = () => {
      run(supabase.from('bookings').select('id').eq('status', 'pending').gte('event_date', today()))
        .then((rows) => setRequests(rows.length))
        .catch(() => {}); // the open page shows connection problems
      run(supabase.from('leads').select('id').eq('status', 'new')).then((rows) => setLeads(rows.length)).catch(() => {});
    };
    count();
    const t = setInterval(count, 60000);
    window.addEventListener('focus', count);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', count);
    };
  }, [access]);

  useEffect(() => {
    document.title = `${requests ? `(${requests}) ` : ''}${current.name} | SASA Admin`;
  }, [current, requests]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [current]);

  if (!connected) {
    return (
      <Notice title="Not connected yet">
        <p>Add your Supabase project URL and publishable key to the <strong>.env</strong> file. The steps are in <strong>supabase/README.md</strong>.</p>
      </Notice>
    );
  }
  if (user === null) return <Login />;
  if (user === undefined || access === 'checking') return <Notice title="SASA Admin"><p role="status">Signing in…</p></Notice>;
  if (access !== 'yes') {
    return (
      <Notice title={access === 'no' ? 'This login is not an admin' : 'Could not open the admin'}>
        <p>{access === 'no' ? 'Add this email to the admin list in Supabase (step 4 in supabase/README.md), then sign in again.' : access}</p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="b-main">Sign out</button>
      </Notice>
    );
  }

  const Page = current.page;
  const waiting = { bookings: [requests, 'new requests'], leads: [leads, 'new leads'] };
  return (
    <div className="min-h-screen pb-20 lg:pb-0 lg:pl-60">
      <header className="flex items-center justify-between bg-maroon-deep px-5 py-3 lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:w-60 lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:border-r lg:border-gold/60 lg:bg-maroon-gradient lg:p-5">
        <img src="/logo-mark.png" alt="SASA Party Hall" className="h-9 w-auto self-start lg:mb-8 lg:h-12" />
        <nav
          aria-label="Admin"
          className="fixed inset-x-0 bottom-0 z-20 flex border-t-2 border-gold bg-maroon-deep lg:static lg:flex-col lg:gap-1 lg:border-0 lg:bg-transparent"
        >
          {pages.map(({ id, name, icon: Icon, part }) => {
            const on = id === current.id;
            return (
              <Fragment key={id}>
                {part && <p className={`hidden px-4 pb-1 text-sm text-cream/70 lg:block ${id === pages[0].id ? '' : 'pt-5'}`}>{part}</p>}
                <a
                  href={`#${id}`}
                  aria-current={on ? 'page' : undefined}
                  className={`relative flex flex-auto flex-col items-center gap-1 px-1 py-2.5 text-center text-[0.7rem] font-medium leading-tight transition-colors focus:outline-none
                    focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold lg:flex-none lg:flex-row lg:gap-3 lg:rounded-lg lg:px-4 lg:py-3 lg:text-base
                    ${on ? 'bg-maroon text-gold-light' : 'text-cream/85 hover:text-gold-light'}`}
                >
                  <Icon className="text-lg" /> {name}
                  {waiting[id]?.[0] > 0 && (
                    <span className="absolute right-1 top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-gold-light px-1.5 text-xs font-bold text-maroon-deep lg:static lg:ml-auto">
                      {waiting[id][0]}<span className="sr-only"> {waiting[id][1]}</span>
                    </span>
                  )}
                </a>
              </Fragment>
            );
          })}
        </nav>
        <button type="button" onClick={() => supabase.auth.signOut()} className="b text-cream hover:text-gold-light lg:mt-auto lg:justify-start">
          <FaSignOutAlt /> Sign out
        </button>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-8">
        <ErrorBoundary key={current.id} message="Your data is safe. Load the page again; if it still does not open, check your internet.">
          <Page onRequests={setRequests} onLeads={setLeads} />
        </ErrorBoundary>
      </main>
      <AskHost />
    </div>
  );
}
