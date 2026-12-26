'use client';
import { useEffect, useState } from 'react';
import { post } from '../../lib/supabase.js';

// Shows the result again in Hindi or Marathi
export default function Translate({ lines }) {
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const key = JSON.stringify(lines);
  useEffect(() => { setOut(null); setError(''); }, [key]);

  async function into(language) {
    setBusy(true); setError('');
    try { setOut((await post('/api/translate', { language, lines })).lines); }
    catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <div className="card">
      <h3>Read in your language</h3>
      <button type="button" className="ghost" disabled={busy} onClick={() => into('Hindi')}>हिन्दी</button>{' '}
      <button type="button" className="ghost" disabled={busy} onClick={() => into('Marathi')}>मराठी</button>
      {error && <p role="alert">{error}</p>}
      {out && <>{out.map((l, i) => <p key={i}>{l}</p>)}<small>Machine translation. The English result is the reference.</small></>}
    </div>
  );
}
