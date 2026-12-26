'use client';
import { useEffect, useState } from 'react';
import { load, addTask, setDone, removeTask } from '../../lib/tracker.js';

function left(due) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(due + 'T00:00') - today) / 86400000);
  return days < 0 ? 'Overdue' : days === 0 ? 'Due today' : `${days} day(s) left`;
}

// 0 when 30 or more days away, 1 when due or overdue
const urgency = due => Math.min(1, Math.max(0.04, 1 - (new Date(due + 'T00:00') - Date.now()) / (30 * 86400000)));

// All-day Google Calendar event: the end date is the day after
function calendarLink({ name, due }) {
  const next = new Date(due + 'T00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
  const day = d => d.replaceAll('-', '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(name)}&dates=${day(due)}/${day(next.toISOString().slice(0, 10))}`;
}

export default function Track() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState('');
  const [due, setDue] = useState('');
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(null);
  // Let the card slide away before it is deleted
  async function remove(id) {
    setLeaving(id);
    await new Promise(done => setTimeout(done, 350));
    await run(() => removeTask(id));
    setLeaving(null);
  }
  // Run a database change, then reload the list
  async function run(change) {
    try { await change?.(); setTasks(await load()); setError(''); return true; }
    catch (err) { setError(err.message); return false; }
  }
  useEffect(() => { run(); }, []);

  return (
    <>
      <h1>My deadlines</h1>
      <form className="card" onSubmit={async e => { e.preventDefault(); if (await run(() => addTask(name, due))) { setName(''); setDue(''); } }}>
        <label>Task<input required value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Due date<input type="date" required value={due} onChange={e => setDue(e.target.value)} /></label>
        <button>Add</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {tasks.length === 0 && <p>No deadlines yet.</p>}
      {[...tasks].sort((a, b) => a.due.localeCompare(b.due)).map(t => (
        <div className={`card row task enter${t.done ? ' finished' : ''}${leaving === t.id ? ' leaving' : ''}`} key={t.id}>
          <div><strong>{t.name}</strong><div>{t.due}, {t.done ? 'Done' : left(t.due)}</div>
            <a href={calendarLink(t)} target="_blank" rel="noreferrer">Add to Google Calendar</a></div>
          <div className="row">
            <button onClick={() => run(() => setDone(t.id, !t.done))}>{t.done ? 'Undo' : 'Done'}</button>
            <button className="ghost" onClick={() => remove(t.id)}>Delete</button>
          </div>
          <span className="urgency" style={{ '--fill': t.done ? 1 : urgency(t.due) }} />
        </div>
      ))}
      <p>Saved to your account.</p>
    </>
  );
}
