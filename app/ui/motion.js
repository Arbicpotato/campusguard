'use client';
import { useEffect, useRef, useState } from 'react';
import Logo from './logo.js';

// Adds "in" once the block scrolls into view, which starts its animation
// Cards lean toward the mouse, with a soft light under it
function lean(e) {
  if (e.pointerType !== 'mouse') return;
  const card = e.currentTarget, box = card.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
  card.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
  card.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
  card.style.setProperty('--gx', `${x * 100}%`);
  card.style.setProperty('--gy', `${y * 100}%`);
}
const rest = e => ['--rx', '--ry', '--gx', '--gy'].forEach(name => e.currentTarget.style.removeProperty(name));

export function Reveal({ className = '', children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); watch.disconnect(); } }, { threshold: 0.35 });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} onPointerMove={lean} onPointerLeave={rest} className={`tilt ${className}${seen ? ' in' : ''}`}>{children}</div>;
}

const reveal = node => node?.scrollIntoView({ block: 'nearest' });

// Shown while a check or search is running
const SILLY = [
  'Checking the orbit of the moon…', 'Interrogating a suspicious pigeon…', 'Asking the canteen uncle for his opinion…',
  'Counting the backbenchers…', 'Untangling earphones…', 'Waiting for attendance to reach 75%…',
  'Consulting the last-bench oracle…', 'Reheating yesterday’s samosa…',
  'Negotiating with the college Wi-Fi…',
  'Looking for the one friend who has notes…',
  'Asking a topper, who says they didn’t study…',
  'Decoding the professor’s handwriting…',
  'Finishing the assignment five minutes before the deadline…',
  'Searching for a pen that actually works…',
  'Bribing the lab computer to start…',
  'Waiting for the Mumbai local to be on time…',
  'Dodging the “any doubts?” question…',
  'Teaching a crow to read offer letters…',
  'Checking if Mercury is in retrograde…',
  'Stretching one Maggi packet for three people…'
];

export function Scanning({ label }) {
  const [n, setN] = useState(0); // same on server and browser, shuffled after loading
  useEffect(() => { setN(Math.floor(Math.random() * SILLY.length)); const t = setInterval(() => setN(i => (i + 1) % SILLY.length), 2200); return () => clearInterval(t); }, []);
  return <div className="scanning" role="status" ref={reveal}><Logo className="loop" /><span>{label}</span><small aria-hidden="true">{SILLY[n]}</small></div>;
}

// Ref that brings a new result into view
export function showResult(node) {
  if (!node) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}
