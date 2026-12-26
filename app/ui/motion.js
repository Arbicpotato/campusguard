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
export function Scanning({ label }) {
  return <div className="scanning" role="status" ref={reveal}><Logo className="loop" /><span>{label}</span></div>;
}

// Ref that brings a new result into view
export function showResult(node) {
  if (!node) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}
