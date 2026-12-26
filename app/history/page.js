'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';

const KIND = { verify: 'Offer check', qualify: 'Eligibility check', discover: 'Scheme search' };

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
      {!items && !error && <div className="scan" />}
      {items?.length === 0 && <p>Nothing yet. Check an offer and it will show up here.</p>}
      {items?.map(i => (
        <div className="card row" key={i.id}>
          <div><strong>{i.title}</strong><div>{KIND[i.kind]}, {new Date(i.created_at).toLocaleString()}</div></div>
          <span>{i.outcome}</span>
        </div>
      ))}
    </>
  );
}
