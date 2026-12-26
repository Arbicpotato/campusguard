'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const LINKS = [['/verify', 'Verify'], ['/qualify', 'Qualify'], ['/discover', 'Discover'], ['/track', 'Track'], ['/history', 'History']];

export default function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(undefined); // undefined = still checking
  const open = path === '/' || path === '/login';

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (user === null && !open) router.replace('/login'); }, [user, open, router]);

  return (
    <>
      <header>
        <Link href="/" className="brand">CampusGuard</Link>
        <nav>
          {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}
          {user
            ? <button className="signout" onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}>Sign out</button>
            : <Link href="/login" className="signin">Sign in</Link>}
        </nav>
      </header>
      <main key={path}>{open || user ? children : <div className="scan" role="status" aria-label="Loading" />}</main>
    </>
  );
}
