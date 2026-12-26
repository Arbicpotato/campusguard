'use client';
import { useEffect, useState } from 'react';
import { load, save } from '../../lib/tracker.js';

function left(due) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(due + 'T00:00') - today) / 86400000);
  return days < 0 ? 'Overdue' : days === 0 ? 'Due today' : `${days} day(s) left`;
}

export default function Track() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState('');
  const [due, setDue] = useState('');
  useEffect(() => setTasks(load()), []);
  const update = next => { setTasks(next); save(next); };

  return (
    <>
      <h1>My deadlines</h1>
      <form className="card" onSubmit={e => { e.preventDefault(); update([...tasks, { id: Date.now(), name, due, done: false }]); setName(''); setDue(''); }}>
        <label>Task<input required value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Due date<input type="date" required value={due} onChange={e => setDue(e.target.value)} /></label>
        <button>Add</button>
      </form>
      {tasks.length === 0 && <p>No deadlines yet.</p>}
      {[...tasks].sort((a, b) => a.due.localeCompare(b.due)).map(t => (
        <div className="card row" key={t.id}>
          <div><strong>{t.name}</strong><div>{t.due} · {t.done ? 'Done' : left(t.due)}</div></div>
          <div className="row">
            <button onClick={() => update(tasks.map(x => x.id === t.id ? { ...x, done: !x.done } : x))}>{t.done ? 'Undo' : 'Done'}</button>
            <button onClick={() => update(tasks.filter(x => x.id !== t.id))}>Delete</button>
          </div>
        </div>
      ))}
      <p>Saved in this browser only.</p>
    </>
  );
}
