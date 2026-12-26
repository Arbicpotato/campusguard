'use client';
import { useEffect, useState } from 'react';
import { listReports, addReport } from '../../lib/reports.js';

export default function Reports() {
  const [items, setItems] = useState([]);
  const [company, setCompany] = useState('');
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCompany(new URLSearchParams(location.search).get('company') || '');
    listReports().then(setItems).catch(e => setMessage(e.message));
  }, []);

  async function send(e) {
    e.preventDefault();
    setBusy(true); setMessage('');
    try {
      await addReport(company, details);
      setDetails('');
      setMessage('Thank you. Your report will appear after it is reviewed.');
    } catch (err) { setMessage(err.message); }
    setBusy(false);
  }

  return (
    <>
      <h1>Student reports</h1>
      <p>Reports are students’ own accounts, reviewed before they appear. They are not proven facts.</p>
      <form onSubmit={send} className="card">
        <label>Company name<input required minLength="2" maxLength="100" value={company} onChange={e => setCompany(e.target.value)} /></label>
        <label>What happened?<textarea rows="5" required minLength="20" maxLength="1000" value={details} onChange={e => setDetails(e.target.value)} /></label>
        <small>Do not include people’s names, phone numbers or ID details.</small>
        <button disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
        {message && <p role="status">{message}</p>}
      </form>
      {items.length === 0 && <p>No approved reports yet.</p>}
      {items.map(r => <div className="card" key={r.id}><h3>{r.company}</h3><p>{r.details}</p><small>{new Date(r.created_at).toLocaleDateString()}</small></div>)}
    </>
  );
}
