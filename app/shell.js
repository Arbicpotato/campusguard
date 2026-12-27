'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { load } from '../lib/tracker.js';
import Logo from './ui/logo.js';
import Effects, { go } from './ui/fx.js';
import Doodles from './ui/decor.js';
import Companion from './ui/companion.js';
import Activity from './ui/activity.js';
import Eggs from './ui/eggs.js';
import { Scanning } from './ui/motion.js';

const SIDES = [['cap', 6, 20, 70, -14], ['rupee', 12, 62, 48, 10], ['spark', 4, 84, 28, 0], ['shield', 88, 24, 66, 10], ['calendar', 83, 66, 58, -10], ['spark', 93, 50, 24, 0]];
const LINKS = [['/assistant', 'Agent'], ['/verify', 'Verify'], ['/qualify', 'Qualify'], ['/discover', 'Discover'], ['/track', 'Track'], ['/history', 'History'], ['/reports', 'Reports']];

export default function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(undefined); // undefined = still checking
  const open = path === '/' || path === '/login';

  const [soon, setSoon] = useState(0); // open deadlines in the next 7 days
  useEffect(() => {
    if (!user) return setSoon(0);
    const count = () => load().then(tasks => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      setSoon(tasks.filter(t => { const days = Math.round((new Date(t.due + 'T00:00') - today) / 86400000); return !t.done && days >= 0 && days <= 7; }).length);
    }).catch(() => {});
    count();
    addEventListener('cg:tasks', count);
    return () => removeEventListener('cg:tasks', count);
  }, [user, path]);

  const nav = useRef(null);
  const [pill, setPill] = useState(null); // highlight that slides to the current page

  useLayoutEffect(() => {
    const place = () => {
      const link = nav.current?.querySelector('[aria-current]');
      setPill(link ? { width: link.offsetWidth, height: link.offsetHeight, transform: `translate(${link.offsetLeft}px, ${link.offsetTop}px)` } : null);
    };
    place();
    document.fonts?.ready.then(place);
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [path, user, soon]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  // Text sent by the browser extension: keep it through sign-in, and take it out of the address
  useEffect(() => {
    if (!location.hash.startsWith('#offer=')) return;
    try { sessionStorage.setItem('offer', decodeURIComponent(location.hash.slice(7))); } catch {}
    history.replaceState(history.state, '', location.pathname);
  }, []);
  useEffect(() => { if (user === null && !open) router.replace('/login'); }, [user, open, router]);

  return (
    <>
      <Effects />
      <Eggs />
      <Companion />
      <Activity />
      {path !== '/' && <Doodles items={SIDES} className="backdrop" />}
      <header>
        <Link href="/" className="brand"><Logo /><span className="brand-text">Campus<span>Guard</span></span></Link>
        <nav ref={nav}>
          {pill && <span className="pill" style={pill} aria-hidden="true" />}
          {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}{href === '/track' && soon > 0 && <span className="badge" title={`${soon} due this week`}>{soon}</span>}</Link>)}
          {user
            ? <button className="signout" onClick={async () => { await supabase.auth.signOut(); go('/'); }}>Sign out</button>
            : <Link href="/login" className="signin">Sign in</Link>}
        </nav>
      </header>
      <main key={path}>{open || user ? children : <Scanning label="Loading" />}</main>
    </>
  );
}
