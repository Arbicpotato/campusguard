'use client';
import { useState } from 'react';
import { post, record } from '../../lib/supabase.js';
import { useSaved } from '../../lib/use-saved.js';
import { Scanning, showResult } from '../ui/motion.js';
import { addTask } from '../../lib/tracker.js';
import Translate from '../ui/translate.js';
import { readFile } from '../../lib/read-file.js';

const FIELDS = [['course', 'Course (e.g. BE Computer)'], ['year', 'Year of study'], ['marks', 'Last exam marks or CGPA'], ['income', 'Family income per year'], ['state', 'State of domicile']];

export default function Qualify() {
  const [notice, setNotice] = useState('');
  const [profile, setProfile] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useSaved(old => { setNotice(old.notice); setProfile(old.profile); setResult(old.result); });

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setError(''); setResult(null); setSaved(false);
    try { setNotice(await readFile(file)); }
    catch (err) { setError(err.message || 'Could not read the file. Paste the text instead.'); }
    setBusy(false);
  }

  async function check(e) {
    e.preventDefault();
    setBusy(true); setError(''); setResult(null); setSaved(false);
    try {
      const data = await post('/api/qualify', { notice, profile });
      setResult(data);
      record('qualify', data.title, data.verdict, { notice, profile, result: data });
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    setBusy(false);
  }

  return (
    <>
      <h1>Check your eligibility</h1>
      <p>Paste a scholarship or internship notice and add your details. See which conditions you meet.</p>
      <form onSubmit={check} className="card">
        <label>Upload a screenshot or PDF (optional)
          <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={upload} disabled={busy} />
        </label>
        <small>The file is sent to Google Gemini to be read. Crop out ID and bank details first.</small>
        <label>Paste the scholarship or internship notice<textarea rows="7" required value={notice} onChange={e => setNotice(e.target.value)} /></label>
        {FIELDS.map(([key, label]) => <label key={key}>{label}<input value={profile[key] || ''} onChange={e => setProfile({ ...profile, [key]: e.target.value })} /></label>)}
        <button disabled={busy}>{busy ? 'Please wait…' : 'Check eligibility'}</button>
      </form>
      {busy && <Scanning label="Working on the notice" />}
      {error && <p role="alert">{error}</p>}
      {result && (
        <section aria-live="polite" ref={showResult}>
          <div className={`card verdict ${result.verdict === 'You appear eligible' ? 'low' : result.verdict === 'Not eligible as written' ? 'high' : 'mid'}`}><h2>{result.verdict}</h2><p>{result.title}. Confirm with the provider.</p></div>
          <Translate lines={[result.verdict, ...result.conditions.map(c => `${c.status}: ${c.condition}. ${c.why}`), ...result.documents]} />
          <div className="card"><h3>Conditions</h3><ul className="rows stagger">{result.conditions.map((c, i) => <li key={i} style={{ '--i': i }}><b className={`chip ${c.status === 'met' ? 'good' : c.status === 'not met' ? 'bad' : 'warn'}`}>{c.status}</b><span>{c.condition}. <em>{c.why}</em></span></li>)}</ul></div>
          {result.documents.length > 0 && <div className="card"><h3>Documents</h3><ul>{result.documents.map((d, i) => <li key={i}>{d}</li>)}</ul></div>}
          {result.deadline && <button disabled={saved} onClick={async () => { try { await addTask(result.title, result.deadline); setSaved(true); } catch (err) { setError(err.message); } }}>{saved ? 'Added to Track' : `Track deadline (${result.deadline})`}</button>}
        </section>
      )}
    </>
  );
}
