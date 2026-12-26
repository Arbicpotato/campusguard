'use client';
import { useEffect, useState } from 'react';

// Side panel listing what the app is doing, fed by "cg:step" events from post()
export default function Activity() {
  const [run, setRun] = useState(null);
  useEffect(() => {
    let timer;
    const on = ({ detail }) => {
      clearTimeout(timer);
      setRun(old => ({ steps: detail.start || !old ? [detail.text] : [...old.steps, detail.text], done: detail.done }));
      if (detail.done) timer = setTimeout(() => setRun(null), 6000);
    };
    addEventListener('cg:step', on);
    return () => { removeEventListener('cg:step', on); clearTimeout(timer); };
  }, []);
  if (!run) return null;
  return (
    <aside className="activity" aria-live="polite">
      <b>{run.done ? 'Finished' : 'Working…'}</b>
      <ol>{run.steps.map((s, i) => <li key={i} className={!run.done && i === run.steps.length - 1 ? 'now' : ''}>{s}</li>)}</ol>
      <button className="plain" onClick={() => setRun(null)}>Close</button>
    </aside>
  );
}
