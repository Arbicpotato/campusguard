'use client';
import { useState } from 'react';
import { applyRules, level } from '../../lib/verify.js';

// Interactive examples for the home page. Nothing here is saved or sent anywhere.
const TONE = { 'High risk': 'bad', 'Be careful': 'warn', 'No major red flags found': 'good' };

function Row({ i, on, onClick, children, ...rest }) {
  return <li style={{ '--i': i }}><button type="button" className={`pick${on ? ' on' : ''}`} onClick={onClick} {...rest}>{children}</button></li>;
}

const REASONS = {
  interview: 'Real employers interview or test you before selecting you.',
  fee: 'Being asked to pay to join is the biggest warning sign.',
  today: 'Rushing you leaves no time to check the company.'
};

export function OfferDemo() {
  const [why, setWhy] = useState('');
  const mark = (key, text) => (
    <mark role="button" tabIndex={0} aria-pressed={why === key} onClick={() => setWhy(key)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setWhy(key); } }}>{text}</mark>
  );
  return (
    <figure className="offer">
      <p>Congratulations! You are {mark('interview', 'selected without an interview')}. {mark('fee', 'Pay ₹1500 registration fee')} {mark('today', 'today')} to confirm your seat.</p>
      <strong className="stamp">High risk</strong>
      <p className="reason" key={why} aria-live="polite">{REASONS[why] || 'Tap a highlighted phrase to see why it is risky.'}</p>
      <figcaption>Example offer</figcaption>
    </figure>
  );
}

const SIGNS = [['fee', 'Asks you to pay a fee'], ['interview', 'No interview or test'], ['urgent', 'Pressures you to act today'], ['chat', 'First contact on WhatsApp']];

export function VerifyDemo() {
  const [on, setOn] = useState({ fee: true, interview: true, urgent: true });
  const result = level(applyRules(on.urgent ? 'urgent' : '', { paid: on.fee ? 'yes' : '', interview: on.interview ? 'no' : '', contact: on.chat ? 'WhatsApp' : '' }));
  return (
    <>
      <ul className="rows">{SIGNS.map(([key, text], i) => (
        <Row key={key} i={i} on={on[key]} aria-pressed={!!on[key]} onClick={() => setOn({ ...on, [key]: !on[key] })}>
          <b className={`chip ${on[key] ? 'bad' : 'off'}`}>{on[key] ? 'Flag' : 'Off'}</b>{text}
        </Row>
      ))}</ul>
      <p className={`result ${TONE[result]}`} key={result} aria-live="polite">{result}</p>
    </>
  );
}

const STATES = [['good', 'Met'], ['warn', 'Unclear'], ['bad', 'Not met']];

export function QualifyDemo() {
  const [marks, setMarks] = useState([0, 0, 1]);
  const verdict = marks.includes(2) ? 'Not eligible as written' : marks.includes(1) ? 'Some conditions need checking' : 'You appear eligible';
  return (
    <>
      <ul className="rows">{['Engineering student', 'Maharashtra domicile', 'Family income limit'].map((text, i) => (
        <Row key={text} i={i} onClick={() => setMarks(marks.map((m, n) => n === i ? (m + 1) % 3 : m))}>
          <b className={`chip ${STATES[marks[i]][0]}`} key={marks[i]}>{STATES[marks[i]][1]}</b>{text}
        </Row>
      ))}</ul>
      <p className={`result ${marks.includes(2) ? 'bad' : marks.includes(1) ? 'warn' : 'good'}`} key={verdict} aria-live="polite">{verdict}</p>
    </>
  );
}

const NEEDS = [['Scholarship', 'scholarship for BE students'], ['Internship', 'government internship, BE'], ['Training', 'skill training for BE']];
const SITES = [['gov.in', 'Government portals', 'Websites of central and state government bodies.'], ['nic.in', 'Department sites', 'Sites hosted by the National Informatics Centre.'], ['aicte', 'AICTE schemes', 'The national council for technical education.']];

export function DiscoverDemo() {
  const [need, setNeed] = useState(0);
  const [open, setOpen] = useState(null);
  return (
    <>
      <div className="tabs">{NEEDS.map(([name], n) => <button type="button" key={name} className={`tab${need === n ? ' on' : ''}`} aria-pressed={need === n} onClick={() => setNeed(n)}>{name}</button>)}</div>
      <p className="typing"><span key={need}>{NEEDS[need][1]}</span></p>
      <ul className="rows">{SITES.map(([tag, name, about], i) => (
        <Row key={tag} i={i} on={open === i} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
          <b className="chip good">{tag}</b><span>{name}{open === i && <small>{about}</small>}</span>
        </Row>
      ))}</ul>
    </>
  );
}

const DATES = [['Internship form', '2 days left', 0.93], ['Scholarship', '12 days left', 0.6], ['Fee receipt', '30 days left', 0.2]];

export function TrackDemo() {
  const [done, setDone] = useState({});
  const count = Object.values(done).filter(Boolean).length;
  return (
    <>
      <ul className="bars">{DATES.map(([name, due, fill], i) => (
        <li key={name} style={{ '--i': i, '--fill': done[i] ? 1 : fill }}>
          <button type="button" className={`pick${done[i] ? ' on done' : ''}`} aria-pressed={!!done[i]} onClick={() => setDone({ ...done, [i]: !done[i] })}>
            <span>{name}</span><small>{done[i] ? 'Done' : due}</small><i />
          </button>
        </li>
      ))}</ul>
      <p className={`result ${count === 3 ? 'good' : 'plain-note'}`} key={count} aria-live="polite">{count === 3 ? 'All done' : `${3 - count} still open. Tap one to mark it done.`}</p>
    </>
  );
}

const PAST = [['bad', 'High risk', 'Offer check', 'A message asked for a fee before joining.'], ['warn', 'Check', 'Eligibility check', 'The income limit needed confirming.'], ['good', 'Found', 'Scheme search', 'Results came from official sites only.']];

export function HistoryDemo() {
  const [open, setOpen] = useState(null);
  return (
    <ul className="rows">{PAST.map(([tone, tag, title, detail], i) => (
      <Row key={tag} i={i} on={open === i} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
        <b className={`chip ${tone}`}>{tag}</b><span>{title}{open === i && <small>{detail}</small>}</span>
      </Row>
    ))}</ul>
  );
}
