'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Logo from './logo.js';

let drawn = false; // the logo draws itself once per visit, then stays put

// Full-screen opener. Scrolling flies the logo and name into the header while the page comes up.
export default function Splash() {
  const space = useRef(null), mark = useRef(null), word = useRef(null);
  const [still] = useState(() => drawn);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector('header');
    const parts = [[mark.current, header.querySelector('.brand .logo')], [word.current, header.querySelector('.brand-text')]];
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let flights = [], distance = 1, frame = 0;

    const paint = () => {
      frame = 0;
      const p = calm.matches ? 1 : Math.min(1, Math.max(0, scrollY / distance));
      const t = p * p * (3 - 2 * p);
      root.style.setProperty('--p', p.toFixed(3));
      root.classList.toggle('landed', p >= 0.995);
      flights.forEach(([el, x, y, s]) => { el.style.transform = `translate(${x * t}px, ${y * t}px) scale(${1 + (s - 1) * t})`; });
    };
    const measure = () => {
      root.style.setProperty('--header', `${header.offsetHeight}px`);
      distance = space.current.offsetHeight || 1;
      flights = parts.map(([el, target]) => {
        el.style.transform = '';
        const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
        return [el, b.left - a.left, b.top - a.top, b.width / a.width];
      });
      paint();
    };
    const scroll = () => { frame ||= requestAnimationFrame(paint); };

    measure();
    // Coming back from another page: land exactly on the home content; scrolling up shows the opener
    const settle = setTimeout(() => {
      if (!calm.matches && (still || scrollY > 0) && scrollY < distance) scrollTo({ top: distance, behavior: 'instant' });
    }, 60);
    document.fonts?.ready.then(measure);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', measure);
    return () => {
      removeEventListener('scroll', scroll);
      removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      root.classList.remove('landed');
      root.style.removeProperty('--p');
    };
  }, [still]);

  useEffect(() => { const t = setTimeout(() => { drawn = true; }, 2000); return () => clearTimeout(t); }, []);

  return (
    <div ref={space} className={`splash${still ? ' still' : ''}`}>
      <div className="flyer" aria-hidden="true">
        <div className="halo" />
        <div ref={mark} className="fly-mark"><Logo className="draw" /></div>
        <div ref={word} className="wordmark">
          {[...'CampusGuard'].map((c, i) => <span key={i} className={i > 5 ? 'guard' : ''} style={{ '--i': i }}>{c}</span>)}
        </div>
      </div>
      <button className="cue" onClick={() => scrollTo({ top: space.current.offsetHeight, behavior: 'smooth' })}>
        Scroll to begin<i />
      </button>
    </div>
  );
}
