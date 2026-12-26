'use client';
import { useEffect } from 'react';

// Hidden extras: tap a floating sketch, type "scam", or reach the very bottom
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function capToss() {
  const colors = ['#00707d', '#10e6f5', '#0a0f22', '#ffd84d'];
  for (let n = 0; n < 28; n++) {
    const cap = document.createElement('div');
    cap.className = 'toss';
    cap.innerHTML = '<svg viewBox="0 0 64 40"><path d="M2 14 32 2l30 12-30 12ZM16 21v11c8 7 24 7 32 0V21l-16 7Z"/></svg>';
    cap.style.left = `${Math.random() * 100}vw`;
    cap.style.color = colors[n % colors.length];
    document.body.append(cap);
    const height = innerHeight * (0.45 + Math.random() * 0.5), drift = Math.random() * 160 - 80, spin = Math.random() * 720 - 360;
    cap.animate([
      { transform: 'translate(0, 0) rotate(0deg)', easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate(${drift}px, ${-height}px) rotate(${spin}deg)`, offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: `translate(${drift * 2}px, 80px) rotate(${spin * 2}deg)` }
    ], { duration: 1900 + Math.random() * 900, delay: Math.random() * 300, fill: 'both' }).onfinish = () => cap.remove();
  }
}

function slam() {
  if (document.querySelector('.slam')) return;
  const stamp = document.createElement('div');
  stamp.className = 'slam';
  stamp.setAttribute('role', 'status');
  stamp.innerHTML = '<strong>Scam spotted</strong><span>Good instinct. Never pay to get a job.</span>';
  document.body.append(stamp);
  if (!calm()) document.querySelector('main').animate([{ translate: '0 0' }, { translate: '-10px 4px' }, { translate: '9px -4px' }, { translate: '-5px 2px' }, { translate: '0 0' }], { duration: 350, delay: 260 });
  setTimeout(() => stamp.remove(), 2400);
}

export default function Eggs() {
  useEffect(() => {
    let typed = '', tossed = false;
    const key = e => {
      if (e.target.closest?.('input, textarea, select') || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === 'scam') slam();
    };
    // Sketches sit behind the page, so check the click position against each one
    const tap = e => {
      if (calm() || e.target.closest?.('a, button, input, textarea, select, label, .card, .art, .offer, mark')) return;
      for (const sketch of document.querySelectorAll('.doodles svg')) {
        const b = sketch.getBoundingClientRect();
        if (e.clientX >= b.left - 8 && e.clientX <= b.right + 8 && e.clientY >= b.top - 8 && e.clientY <= b.bottom + 8) {
          sketch.animate([{ transform: 'none' }, { transform: 'scale(1.9) rotate(200deg)', opacity: 1 }, { transform: 'rotate(360deg)' }], { duration: 800, easing: 'cubic-bezier(.3,1.6,.4,1)' });
          break;
        }
      }
    };
    const scroll = () => {
      if (tossed || calm() || !document.querySelector('.closing')) return;
      if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { tossed = true; capToss(); }
    };
    addEventListener('keydown', key);
    document.addEventListener('click', tap);
    addEventListener('scroll', scroll, { passive: true });
    return () => { removeEventListener('keydown', key); document.removeEventListener('click', tap); removeEventListener('scroll', scroll); };
  }, []);
  return null;
}
