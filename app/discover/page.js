'use client';
import { useState } from 'react';
import { post, record } from '../../lib/supabase.js';
import Hunter from '../ui/hunter.js';
import { useSaved } from '../../lib/use-saved.js';
import { Scanning, showResult } from '../ui/motion.js';

export default function Discover() {
  const [form, setForm] = useState({ course: '', state: 'Maharashtra', need: 'scholarship' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  useSaved(saved => { setForm(saved.form); setData(saved.data); });

  async function find(e) {
    e.preventDefault();
    setBusy(true); setError(''); setData(null);
    try {
      const json = await post('/api/discover', form);
      setData(json);
      record('discover', `${form.need} for ${form.course}, ${form.state}`, `${json.results.length} result(s)`, { form, data: json });
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    setBusy(false);
  }

  return (
    <>
      <h1>Find schemes</h1>
      <form onSubmit={find} className="card">
        <label>Your course<input required value={form.course} onChange={set('course')} /></label>
        <label>Your state<input required value={form.state} onChange={set('state')} /></label>
        <label>Looking for<select value={form.need} onChange={set('need')}><option value="scholarship">Scholarship</option><option value="government internship">Government internship</option><option value="skill training scheme">Skill training</option></select></label>
        <button disabled={busy}>{busy ? 'Searching…' : 'Search official sites'}</button>
      </form>
      {busy && <Scanning label="Searching official sites" />}
      {error && <p role="alert">{error}</p>}
      {data && (
        <section aria-live="polite" ref={showResult}>
          {data.test && <p>Test mode: sample result, no credit used.</p>}
          {data.results.length === 0 && <p>Nothing found on official sites. Try a broader course name.</p>}
          {data.results.map((r, i) => <div className="card" key={i}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a><p>{r.snippet}</p></div>)}
          <p>Check eligibility and dates on the official page.</p>
        </section>
      )}
      <Hunter />
    </>
  );
}
