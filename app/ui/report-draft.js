'use client';
import { useState } from 'react';
import { addReport } from '../../lib/reports.js';

// After a high-risk result, a draft report is written. Nothing is sent until the student approves it
export default function ReportDraft({ company, flags }) {
  const [name, setName] = useState(company || '');
  const [details, setDetails] = useState(() => `I received an internship offer with these warning signs: ${flags.map(f => f.reason).join('; ')}.`.slice(0, 1000));
  const [state, setState] = useState(''); // '', 'sending', 'sent', 'skipped' or an error message
  if (state === 'skipped') return null;
  if (state === 'sent') return <div className="card" role="status"><p>Report sent. It will appear after it is reviewed.</p></div>;
  return (
    <div className="card">
      <h3>Warn other students?</h3>
      <p>The agent drafted this report. Edit it, then approve it. Nothing is sent until you do.</p>
      <label>Company name<input value={name} maxLength="100" onChange={e => setName(e.target.value)} /></label>
      <label>Report<textarea rows="4" value={details} maxLength="1000" onChange={e => setDetails(e.target.value)} /></label>
      <button type="button" disabled={state === 'sending' || name.trim().length < 2 || details.trim().length < 20}
        onClick={async () => { setState('sending'); try { await addReport(name, details); setState('sent'); } catch (e) { setState(e.message); } }}>Approve and send</button>
      {' '}<button type="button" className="ghost" onClick={() => setState('skipped')}>Don’t send</button>
      {state && state !== 'sending' && <p role="alert">{state}</p>}
    </div>
  );
}
