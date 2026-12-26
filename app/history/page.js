'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { Scanning } from '../ui/motion.js';

const KIND = { verify: 'Offer check', qualify: 'Eligibility check', discover: 'Scheme search' };

const tone = outcome => /high risk|not eligible/i.test(outcome) ? 'bad' : /careful|need checking/i.test(outcome) ? 'warn' : 'good';

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase.from('activity').select('*').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error }) => error ? setError('Could not load your history. Refresh to try again.') : setItems(data));
  }, []);

  return (
    <>
      <h1>My history</h1>
      {error && <p role="alert">{error}</p>}
      {!items && !error && <Scanning label="Loading your history" />}
      {items?.length === 0 && <p>Nothing yet. Check an offer and it will show up here.</p>}
      {items?.map((i, n) => (
        <div className="card row enter past" key={i.id} style={{ '--i': Math.min(n, 8) }}>
          <div>{i.data ? <Link href={`/${i.kind}?from=${i.id}`}><strong>{i.title}</strong></Link> : <strong>{i.title}</strong>}<div>{KIND[i.kind]}, {new Date(i.created_at).toLocaleString()}</div></div>
          <b className={`chip ${tone(i.outcome)}`}>{i.outcome}</b>
        </div>
      ))}
    </>
  );
}
