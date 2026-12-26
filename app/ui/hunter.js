'use client';
import { useEffect, useState } from 'react';
import { post } from '../../lib/supabase.js';
import { addTask } from '../../lib/tracker.js';

const FIELDS = [['course', 'Course'], ['year', 'Year of study'], ['marks', 'Marks or CGPA'], ['income', 'Family income per year'], ['state', 'State of domicile']];

export default function Hunter() {
  const [goal, setGoal] = useState('');
  const [profile, setProfile] = useState({});
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState([]);

  const [steps, setSteps] = useState([]);
  useEffect(() => {
    if (!busy) return;
    const add = ({ detail }) => { if (!detail.done) setSteps(s => [...s, detail.text]); };
    addEventListener('cg:step', add);
    return () => removeEventListener('cg:step', add);
  }, [busy]);

  async function hunt(e) {
    e.preventDefault();
    setBusy(true); setError(''); setData(null); setSaved([]); setSteps(['Starting the hunt']);
    try { setData(await post('/api/hunt', { goal, profile })); }
    catch (err) { setError(err.message || 'Something went wrong.'); }
    setBusy(false);
  }

  return (
    <>
      <h2>Opportunity hunter</h2>
      <p>Give a goal. It searches official sites, reads each page and drops what you do not qualify for.</p>
      <form onSubmit={hunt} className="card">
        <label>Your goal<input required minLength="5" placeholder="Find me a scholarship" value={goal} onChange={e => setGoal(e.target.value)} /></label>
        {FIELDS.map(([key, label]) => <label key={key}>{label}<input value={profile[key] || ''} onChange={e => setProfile({ ...profile, [key]: e.target.value })} /></label>)}
        <button disabled={busy}>{busy ? 'Hunting…' : 'Hunt for me'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {busy && <div className="card" aria-live="polite"><h3>Agent at work</h3><ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol></div>}
      {data && (
        <section aria-live="polite">
          <div className="card"><h3>What the agent did</h3><ol>{data.log.map((l, i) => <li key={i}>{l}</li>)}</ol></div>
          {data.kept.length === 0 && <p>Nothing suitable found. Try a different goal.</p>}
          {data.kept.map(k => (
            <div className="card" key={k.url}>
              <a href={k.url} target="_blank" rel="noreferrer">{k.title}</a><p>{k.verdict}. Confirm on the official page.</p>
              {k.deadline && <button type="button" disabled={saved.includes(k.url)} onClick={async () => {
                try { await addTask(k.title, k.deadline); setSaved(s => [...s, k.url]); } catch (err) { setError(err.message); }
              }}>{saved.includes(k.url) ? 'Added to Track' : `Track deadline (${k.deadline})`}</button>}
            </div>
          ))}
          {data.dropped.length > 0 && <div className="card"><h3>Dropped</h3><ul>{data.dropped.map(d => <li key={d.url}><a href={d.url} target="_blank" rel="noreferrer">{d.title}</a>: {d.why}</li>)}</ul></div>}
        </section>
      )}
    </>
  );
}
