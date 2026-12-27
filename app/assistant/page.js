'use client';
import { useRef, useState } from 'react';
import { post, record } from '../../lib/supabase.js';
import { addTask } from '../../lib/tracker.js';
import { Scanning, showResult } from '../ui/motion.js';
import Evidence from '../ui/evidence.js';
import ReportDraft from '../ui/report-draft.js';

const FIELDS = [['course', 'Course'], ['year', 'Year of study'], ['marks', 'Last exam marks or CGPA'], ['income', 'Family income per year'], ['state', 'State of domicile']];
const NAMES = { check_scam: 'Check it for scam signs', check_eligibility: 'Check whether you can apply' };

export default function Assistant() {
  const [text, setText] = useState('');
  const [profile, setProfile] = useState({});
  const [chosen, setChosen] = useState(null);
  const [scam, setScam] = useState(null);
  const [fit, setFit] = useState(null);
  const [question, setQuestion] = useState(null);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const run = useRef({ actions: [], answers: {}, company: '', asked: [] });

  // Runs the chosen steps in order. Stops if the scam check needs an answer first
  async function carryOn() {
    setBusy(true); setError(''); setQuestion(null);
    try {
      const { actions, answers, company, asked } = run.current;
      while (actions.length) {
        if (actions[0] === 'check_scam') {
          const data = await post('/api/verify', { text, company, answers, asked });
          if (data.question) { setQuestion(data.question); break; }
          setScam(data);
          record('verify', data.company || 'Unnamed company', data.level, { form: { text, company, ...answers }, result: data });
        } else {
          const data = await post('/api/qualify', { notice: text, profile });
          setFit(data);
          record('qualify', data.title, data.verdict, { notice: text, profile, result: data });
        }
        actions.shift();
      }
    } catch (e) { setError(e.message || 'Something went wrong. Try again.'); }
    setBusy(false);
  }

  async function start(e) {
    e.preventDefault();
    setBusy(true); setError(''); setChosen(null); setScam(null); setFit(null); setQuestion(null); setSaved(false); setReply('');
    try {
      const data = await post('/api/agent', { text });
      setChosen(data);
      run.current = { actions: [...data.actions], answers: {}, company: '', asked: [] };
      await carryOn();
    } catch (err) { setError(err.message || 'Something went wrong. Try again.'); setBusy(false); }
  }

  function answer(value) {
    run.current.asked.push(question.key);
    if (value && question.key === 'company') run.current.company = value;
    else if (value) run.current.answers[question.key] = value;
    carryOn();
  }

  // Never offer to save the deadline of an offer that looks like a scam
  const deadline = scam?.level !== 'High risk' && fit?.deadline;
  return (
    <>
      <h1>Ask the agent</h1>
      <p>Paste any offer or notice. The agent decides what to check.</p>
      <form onSubmit={start} className="card">
        <label>Message<textarea rows="7" required minLength="40" value={text} onChange={e => setText(e.target.value)} /></label>
        <small>Remove Aadhaar, PAN and bank details first.</small>
        <details>
          <summary>Your details, for eligibility checks</summary>
          {FIELDS.map(([key, label]) => <label key={key}>{label}<input value={profile[key] || ''} onChange={e => setProfile({ ...profile, [key]: e.target.value })} /></label>)}
        </details>
        <button disabled={busy}>{busy ? 'Please wait…' : 'Let the agent decide'}</button>
      </form>
      {chosen && (
        <div className="card" role="status">
          <h3>The agent’s plan</h3>
          {chosen.actions.length ? <ol>{chosen.actions.map(a => <li key={a}>{NAMES[a]}</li>)}</ol> : <p>This does not look like an offer or a notice, so there is nothing to check.</p>}
          <p><em>{chosen.reason}</em></p>
        </div>
      )}
      {busy && <Scanning label="The agent is working" />}
      {error && <p role="alert">{error}</p>}
      {question && !busy && (
        <div className="card">
          <h3>The agent has a question</h3>
          <p>{question.text}</p>
          {question.options
            ? question.options.map(([value, label]) => <button type="button" key={value} onClick={() => answer(value)}>{label}</button>)
            : <><label>Company name<input value={reply} onChange={e => setReply(e.target.value)} /></label>
                <button type="button" disabled={!reply.trim()} onClick={() => answer(reply.trim())}>Continue</button></>}
          {' '}<button type="button" className="ghost" onClick={() => answer('')}>Skip</button>
        </div>
      )}
      {scam && (
        <section aria-live="polite" ref={showResult}>
          <div className={`card verdict ${scam.level === 'High risk' ? 'high' : scam.level === 'Be careful' ? 'mid' : 'low'}`}><h2>{scam.level}</h2><p>This is a warning aid, not proof either way.</p></div>
          <Evidence trail={scam.trail} score={scam.score} level={scam.level} />
          {scam.sources.length > 0 && <div className="card"><h3>Check these sources</h3><ul>{scam.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></div>}
          {scam.level === 'High risk' && <ReportDraft key={scam.company + scam.score} company={scam.company} flags={scam.flags} />}
        </section>
      )}
      {fit && (
        <section aria-live="polite">
          <div className="card"><h3>{fit.verdict}</h3><p>{fit.title}. Confirm with the provider.</p>
            <ul>{fit.conditions.map((c, i) => <li key={i}>{c.status}: {c.condition}. <em>{c.why}</em></li>)}</ul></div>
          {deadline && <button disabled={saved} onClick={async () => { try { await addTask(fit.title, fit.deadline); setSaved(true); } catch (e) { setError(e.message); } }}>{saved ? 'Added to Track' : `Save the deadline (${fit.deadline})`}</button>}
        </section>
      )}
    </>
  );
}
