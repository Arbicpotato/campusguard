'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './logo.js';

const NAMES = { '/': 'Home', '/verify': 'Verify', '/qualify': 'Qualify', '/discover': 'Discover', '/track': 'Track', '/history': 'History', '/reports': 'Reports', '/login': 'Sign in' };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navigate from code with the same transition as a link click
export const go = href => dispatchEvent(new CustomEvent('cg:go', { detail: href }));

// A ring and sparks at the point that was pressed
function burst(x, y) {
  const box = document.createElement('div');
  box.className = 'burst';
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  box.innerHTML = '<b></b>' + '<i></i>'.repeat(10);
  document.body.append(box);
  box.firstChild.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
  box.querySelectorAll('i').forEach((spark, n) => spark.animate(
    [{ transform: `rotate(${n * 36}deg) translateY(-12px) scaleY(1)`, opacity: 1 }, { transform: `rotate(${n * 36}deg) translateY(-52px) scaleY(.2)`, opacity: 0 }],
    { duration: 550, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'forwards' }));
  setTimeout(() => box.remove(), 600);
}

export default function Effects() {
  const router = useRouter();
  const path = usePathname();
  const [wipe, setWipe] = useState(null); // { href, from, x, y, leaving }
  const point = useRef({ x: 0, y: 0 });
  const shown = useRef(path); // page currently on screen
  const active = useRef(null); // transition in progress
  const replaying = useRef(false);
  useEffect(() => { shown.current = path; }, [path]);
  useEffect(() => { active.current = wipe; }, [wipe]);

  // Back and forward buttons: hold the page change until the curtain has covered the screen
  useEffect(() => {
    const travel = e => {
      if (replaying.current) return;
      if (active.current) { active.current.stale = true; return; } // pressed again: switch right away
      if (calm() || location.pathname === shown.current) return;
      e.stopImmediatePropagation();
      const next = { href: location.pathname, from: shown.current, back: true, state: e.state, x: 0, y: innerHeight / 2 };
      active.current = next;
      setWipe(next);
    };
    addEventListener('popstate', travel, true);
    return () => removeEventListener('popstate', travel, true);
  }, []);

  // The screen is covered: change the page underneath
  const swap = () => {
    if (wipe.stale) return;
    if (!wipe.back) return router.push(wipe.href);
    replaying.current = true;
    dispatchEvent(new PopStateEvent('popstate', { state: wipe.state }));
    replaying.current = false;
  };

  useEffect(() => {
    const start = href => {
      if (href === location.pathname) return scrollTo({ top: 0, behavior: 'smooth' });
      if (calm()) return router.push(href);
      const { x, y } = point.current;
      setWipe(current => current || { href, from: location.pathname, x: x || innerWidth / 2, y: y || innerHeight / 2 });
    };
    const click = e => {
      const el = e.target.closest?.('a, button');
      if (!el || el.disabled) return;
      const box = el.getBoundingClientRect();
      point.current = { x: e.clientX || box.left + box.width / 2, y: e.clientY || box.top + box.height / 2 };
      if (!calm()) burst(point.current.x, point.current.y);
      if (el.tagName !== 'A' || el.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || el.origin !== location.origin) return;
      e.preventDefault();
      start(el.pathname + el.search);
    };
    const jump = e => start(e.detail);
    document.addEventListener('click', click, true);
    addEventListener('cg:go', jump);
    return () => { document.removeEventListener('click', click, true); removeEventListener('cg:go', jump); };
  }, [router]);

  // The new page is in place (or took too long): open the curtain
  useEffect(() => {
    if (!wipe || wipe.leaving) return;
    const open = () => setWipe(w => w && { ...w, leaving: true });
    const timer = setTimeout(open, path === wipe.from ? 3000 : 320);
    return () => clearTimeout(timer);
  }, [path, wipe]);

  if (!wipe) return null;
  return (
    <div className={`wipe${wipe.back ? ' back' : ''}${wipe.leaving ? ' leaving' : ''}`} style={{ '--x': `${wipe.x}px`, '--y': `${wipe.y}px` }} aria-hidden="true"
      onAnimationEnd={e => {
        if (e.animationName === 'iris-in' && e.target.classList.contains('sheet')) swap();
        if (e.animationName === 'wipe-away' || e.animationName === 'wipe-down') setWipe(null);
      }}>
      <div className="wave" />
      <div className="sheet">
        <Logo className="draw" />
        <strong>{NAMES[wipe.href.split('?')[0]] || 'CampusGuard'}</strong>
      </div>
    </div>
  );
}
