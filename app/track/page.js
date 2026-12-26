'use client';
import { useEffect, useState } from 'react';
import { load, addTask, setDone, removeTask } from '../../lib/tracker.js';

function left(due) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(due + 'T00:00') - today) / 86400000);
  return days < 0 ? 'Overdue' : days === 0 ? 'Due today' : `${days} day(s) left`;
}

export default function Track() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState('');
  const [due, setDue] = useState('');
  const [error, setError] = useState('');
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
        <div className="card row" key={t.id}>
          <div><strong>{t.name}</strong><div>{t.due} · {t.done ? 'Done' : left(t.due)}</div></div>
          <div className="row">
            <button onClick={() => run(() => setDone(t.id, !t.done))}>{t.done ? 'Undo' : 'Done'}</button>
            <button onClick={() => run(() => removeTask(t.id))}>Delete</button>
          </div>
        </div>
      ))}
      <p>Saved to your account.</p>
    </>
  );
}
