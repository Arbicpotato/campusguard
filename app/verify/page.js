'use client';
import { useState } from 'react';
import { post, record } from '../../lib/supabase.js';
import { Scanning, showResult } from '../ui/motion.js';

export default function Verify() {
  const [form, setForm] = useState({ text: '', company: '', paid: '', contact: '', interview: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  async function check(e) {
    e.preventDefault();
    setBusy(true); setError(''); setResult(null);
    try {
      const { text, company, ...answers } = form;
      const data = await post('/api/verify', { text, company, answers });
      setResult(data);
      record('verify', data.company || 'Unnamed company', data.level);
    } catch (err) { setError(err.message || 'Something went wrong. Try again.'); }
    setBusy(false);
  }

  const tone = result && (result.level === 'High risk' ? 'high' : result.level === 'Be careful' ? 'mid' : 'low');
  return (
    <>
      <h1>Check an internship offer</h1>
      <form onSubmit={check} className="card">
        <label>Paste the message or offer
          <textarea rows="7" value={form.text} onChange={set('text')} required />
        </label>
        <small>Remove Aadhaar, PAN and bank details first.</small>
        <label>Company name (optional)<input value={form.company} onChange={set('company')} /></label>
        <label>Did they ask you to pay?
          <select value={form.paid} onChange={set('paid')}><option value="">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select>
        </label>
        <label>How did they contact you?
          <select value={form.contact} onChange={set('contact')}><option value="">Choose</option><option>Email</option><option>WhatsApp</option><option>Telegram</option><option>Job portal</option></select>
        </label>
        <label>Was there an interview or test?
          <select value={form.interview} onChange={set('interview')}><option value="">Not yet</option><option value="yes">Yes</option><option value="no">No, selected directly</option></select>
        </label>
        <button disabled={busy}>{busy ? 'Checking…' : 'Check now'}</button>
      </form>
      {busy && <Scanning label="Checking the offer" />}
      {error && <p role="alert">{error}</p>}
      {result && (
        <section aria-live="polite" ref={showResult}>
          <div className={`card verdict ${tone}`}>
            <h2>{result.level}</h2>
            <div className="meter" aria-hidden="true"><i /><i /><i /></div>
            <p>This is a warning aid, not proof either way.</p>
          </div>
          {result.flags.length > 0 && <div className="card"><h3>Why</h3><ul className="stagger">{result.flags.map((f, i) => <li key={f.reason} style={{ '--i': i }}>{f.reason}</li>)}</ul></div>}
          <div className="card"><h3>Agent steps</h3><ol className="stagger">{result.steps.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ol></div>
          {result.sources.length > 0 && <div className="card"><h3>Check these sources</h3><ul>{result.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></div>}
          {result.flags.length > 0 && <div className="card"><h3>Suggested reply</h3><p>{result.reply}</p></div>}
        </section>
      )}
    </>
  );
}
