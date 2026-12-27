'use client';
import { useEffect, useRef, useState } from 'react';
import { post, record } from '../../lib/supabase.js';
import { useSaved } from '../../lib/use-saved.js';
import { Scanning, showResult } from '../ui/motion.js';
import CompanyReports from '../ui/company-reports.js';
import Translate from '../ui/translate.js';
import Evidence from '../ui/evidence.js';
import ReportDraft from '../ui/report-draft.js';
import { readFile } from '../../lib/read-file.js';

const point = (el, message) => dispatchEvent(new CustomEvent('bot:point', { detail: { el, message } }));
const NUDGES = {
  paid: 'Did they ask you to pay? It is still "Not sure". Change it if you know, or press Check now again.',
  contact: 'You missed how they contacted you. Choose one, or press Check now again.',
  interview: 'Was there an interview or test? It is still "Not yet". Change it if needed, or press Check now again.',
};

// Made-up offer for trying the checker
const SAMPLE = {
  text: 'Congratulations! You are directly selected for a work from home internship at Zyntrofy Demo Labs, stipend Rs 25,000 per month. No interview needed. Pay a registration fee of Rs 1,499 today to confirm your seat. Limited slots, reply urgently on WhatsApp. Contact: hr.zyntrofy@gmail.com',
  company: 'Zyntrofy Demo Labs', paid: 'yes', contact: 'WhatsApp', interview: 'no'
};

export default function Verify() {
  const nudged = useRef(false);
  const [form, setForm] = useState({ text: '', company: '', paid: '', contact: '', interview: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [question, setQuestion] = useState(null);
  const [reply, setReply] = useState('');
  const asked = useRef([]);
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  useEffect(() => {
    try {
      const offer = sessionStorage.getItem('offer');
      if (offer) setForm(f => ({ ...f, text: offer }));
      sessionStorage.removeItem('offer');
    } catch {}
  }, []);
  useSaved(saved => { setForm(saved.form); setResult(saved.result); });

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const text = await readFile(file);
      setForm(f => ({ ...f, text }));
    } catch (err) { setError(err.message || 'Could not read the file. Paste the text instead.'); }
    setBusy(false);
  }

  async function check(e) {
    e.preventDefault();
    // Point out the first blank question once; the next press goes ahead
    const missed = !nudged.current && [...e.currentTarget.querySelectorAll('select')].find(el => !el.value);
    if (missed) {
      nudged.current = true;
      return point(missed, NUDGES[missed.name]);
    }
    asked.current = [];
    await send(form);
  }

  async function send(current) {
    setBusy(true); setError(''); setResult(null); setQuestion(null); setReply('');
    try {
      const { text, company, ...answers } = current;
      const data = await post('/api/verify', { text, company, answers, asked: asked.current });
      if (data.question) setQuestion(data.question);
      else {
        setResult(data);
        record('verify', data.company || 'Unnamed company', data.level, { form: current, result: data });
      }
    } catch (err) { setError(err.message || 'Something went wrong. Try again.'); }
    setBusy(false);
  }

  // The student's answer goes back into the form and the check runs again. Empty means skip
  function answer(value) {
    asked.current.push(question.key);
    const next = value ? { ...form, [question.key]: value } : form;
    setForm(next);
    send(next);
  }

  const tone = result && (result.level === 'High risk' ? 'high' : result.level === 'Be careful' ? 'mid' : 'low');
  return (
    <>
      <h1>Check an internship offer</h1>
      <form onSubmit={check} className="card">
        <button type="button" className="ghost" disabled={busy} onClick={() => { setForm(SAMPLE); setResult(null); setQuestion(null); setError(''); }}>Try a sample scam offer</button>
        <label>Upload a screenshot or PDF (optional)
          <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={upload} disabled={busy} />
        </label>
        <small>The file is sent to Google Gemini to be read. Crop out ID and bank details first.</small>
        <label>Paste the message or offer
          <textarea rows="7" value={form.text} onChange={set('text')} required
            onInvalid={e => { e.preventDefault(); point(e.target, 'You missed the offer. Paste the message here.'); }} />
        </label>
        <small>Remove Aadhaar, PAN and bank details first.</small>
        <label>Company name (optional)<input value={form.company} onChange={set('company')} /></label>
        <label>Did they ask you to pay?
          <select name="paid" value={form.paid} onChange={set('paid')}><option value="">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select>
        </label>
        <label>How did they contact you?
          <select name="contact" value={form.contact} onChange={set('contact')}><option value="">Choose</option><option>Email</option><option>WhatsApp</option><option>Telegram</option><option>Job portal</option></select>
        </label>
        <label>Was there an interview or test?
          <select name="interview" value={form.interview} onChange={set('interview')}><option value="">Not yet</option><option value="yes">Yes</option><option value="no">No, selected directly</option></select>
        </label>
        <button disabled={busy}>{busy ? 'Please wait…' : 'Check now'}</button>
      </form>
      {busy && <Scanning label="Working on the offer" />}
      {error && <p role="alert">{error}</p>}
      {question && !busy && (
        <div className="card" role="status">
          <h3>The agent has a question</h3>
          <p>{question.text}</p>
          {question.options
            ? question.options.map(([value, label]) => <button type="button" key={value} onClick={() => answer(value)}>{label}</button>)
            : <><label>Company name<input value={reply} onChange={e => setReply(e.target.value)} /></label>
                <button type="button" disabled={!reply.trim()} onClick={() => answer(reply.trim())}>Continue</button></>}
          {' '}<button type="button" className="ghost" onClick={() => answer('')}>Skip</button>
        </div>
      )}
      {result && (
        <section aria-live="polite" ref={showResult}>
          <div className={`card verdict ${tone}`}>
            <h2>{result.level}</h2>
            <div className="meter" aria-hidden="true"><i /><i /><i /></div>
            <p>This is a warning aid, not proof either way.</p>
            <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(
              `CampusGuard check of an internship offer${result.company ? ` from "${result.company}"` : ''}: ${result.level}.\n${result.flags.map(f => `- ${f.reason}`).join('\n')}\nThis is a warning aid, not proof. Please verify before acting.`)}`}>Share on WhatsApp</a>
          </div>
          <Evidence trail={result.trail} score={result.score} level={result.level} />
          <Translate lines={[result.level, ...result.flags.map(f => f.reason), ...(result.flags.length ? [result.reply] : []), 'This is a warning aid, not proof either way.']} />
          {result.flags.length > 0 && <div className="card"><h3>Why</h3><ul className="stagger">{result.flags.map((f, i) => <li key={f.reason} style={{ '--i': i }}>{f.reason}</li>)}</ul></div>}
          <CompanyReports company={result.company} />
          {result.level === 'High risk' && <ReportDraft key={result.company + result.score} company={result.company} flags={result.flags} />}
          {result.sources.length > 0 && <div className="card"><h3>Check these sources</h3><ul>{result.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></div>}
          {result.flags.length > 0 && <div className="card"><h3>Suggested reply</h3><p>{result.reply}</p></div>}
        </section>
      )}
    </>
  );
}
