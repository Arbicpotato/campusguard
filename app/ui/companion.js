'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './logo.js';

// Shield that stays in the corner: its ring shows scroll progress, its bubble gives a tip for each section
export default function Companion() {
  const path = usePathname();
  const ref = useRef(null);
  const [tip, setTip] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - innerHeight;
      const done = room > 0 ? Math.min(1, scrollY / room) : 0;
      ref.current.style.setProperty('--done', done.toFixed(3));
      ref.current.classList.toggle('full', done > 0.98);
      const here = [...document.querySelectorAll('[data-tip]')].filter(el => el.getBoundingClientRect().top < innerHeight * 0.6).pop();
      setTip(here?.dataset.tip || '');
    };
    const later = () => { frame ||= requestAnimationFrame(update); };
    later();
    const size = new ResizeObserver(later);
    size.observe(document.body);
    addEventListener('scroll', later, { passive: true });
    return () => { removeEventListener('scroll', later); size.disconnect(); cancelAnimationFrame(frame); };
  }, [path]);

  // Show a new tip for a few seconds
  useEffect(() => {
    if (!tip) return setOpen(false);
    setOpen(true);
    const timer = setTimeout(() => setOpen(false), 3800);
    return () => clearTimeout(timer);
  }, [tip]);

  return (
    <div ref={ref} className="companion">
      <p className={open ? 'show' : ''} aria-live="polite">{tip}</p>
      <button type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
        <svg className="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" /><circle cx="32" cy="32" r="29" pathLength="1" /></svg>
        <Logo key={tip} />
      </button>
    </div>
  );
}
