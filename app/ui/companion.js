'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// Each page has its own robot; other pages use the blue one (bot.png)
const BOTS = { '/verify': 'yellow', '/qualify': 'red', '/discover': 'green', '/track': 'purple', '/history': 'orange' };
// Frames in every bot sheet, left to right
const REST = 0, BLINK = 1, TALK = 3, WAVE_A = 4, WAVE_B = 5, POINT = 6, WORRIED = 7;
const PAGE_TIPS = {
  '/assistant': 'Paste anything here and I will decide what to check.',
  '/verify': 'Paste the offer here, then press Check now.',
  '/qualify': 'Add your notice and I will help you check it.',
  '/discover': 'Search for schemes from here.',
  '/track': 'Keep your deadlines here.',
  '/history': 'Your past checks are listed here.',
  '/reports': 'Report a scam offer here to warn other students.',
};
// Prewritten questions and answers for each page: edit these to change the FAQ
const FAQ = {
  '/': [
    ['What can CampusGuard do?', 'Verify checks internship offers, Qualify checks a notice against your profile, Discover searches official sites and Track saves deadlines.'],
    ['Do I need to sign in?', 'Yes, to use the checks, searches, deadlines and history.'],
  ],
  '/login': [
    ['Why sign in?', 'The checks and searches need an account, and your deadlines and history are saved to it.'],
    ['I am new here. What do I do?', 'Use Create a new account below the sign-in form.'],
  ],
  '/assistant': [
    ['What does this do?', 'It picks the right check for your message and runs it.'],
    ['Does it send anything by itself?', 'No report is sent until you approve it.'],
  ],
  '/verify': [
    ['How do I check an offer?', 'Paste the message, answer the questions you can and press Check now.'],
    ['Is the result proof of a scam?', 'No. It is a warning aid. Confirm with the company through its official website.'],
    ['What should I remove first?', 'Remove Aadhaar, PAN and bank details.'],
  ],
  '/qualify': [
    ['How does this work?', 'Paste the eligibility part of the notice, fill in your details and press Check eligibility.'],
    ['What if I leave a detail blank?', 'A condition that needs it may show as unclear.'],
    ['Can I save the deadline?', 'Yes. If the result shows a deadline, press Track deadline.'],
  ],
  '/discover': [
    ['Where do the results come from?', 'Official sites on gov.in, nic.in and aicte-india.org.'],
    ['Nothing was found. What now?', 'Try a broader course name.'],
    ['Am I eligible for these?', 'Check the official page, or paste its notice into Qualify.'],
  ],
  '/track': [
    ['How do I add a deadline?', 'Enter the task and due date, then press Add.'],
    ['Can I mark one as finished?', 'Yes, press Done. Press Undo to bring it back.'],
    ['Will it remind me?', 'No reminders are sent. Open this page to see the days left.'],
  ],
  '/history': [
    ['What is listed here?', 'Your offer checks, eligibility checks and scheme searches.'],
    ['How far back does it go?', 'It shows your latest 50.'],
  ],
  '/reports': [
    ['When will my report appear?', 'Only after it is reviewed.'],
    ['Are these reports proven?', 'No. They are students’ own accounts.'],
    ['What should I leave out?', 'Names of people, phone numbers and ID details.'],
  ],
};
const WARNING = 'I found warning signs. Read why before you reply.';

// Robot that stays in the corner: waves on a new page, talks through tips, worries on a risky result
export default function Companion() {
  const path = usePathname();
  const [section, setSection] = useState('');
  const [risky, setRisky] = useState(false);
  const [open, setOpen] = useState(false);
  const [frame, setFrame] = useState(REST);
  const [faq, setFaq] = useState(false);
  const [answer, setAnswer] = useState('');
  const [talking, setTalking] = useState(false);
  const [guide, setGuide] = useState(null); // field the person missed
  const tip = guide ? guide.message : risky ? WARNING : section || PAGE_TIPS[path] || '';

  useEffect(() => setFaq(false), [path]);
  useEffect(() => { if (!faq) setAnswer(''); }, [faq]);
  // Move the mouth for a few seconds after each answer
  useEffect(() => {
    setTalking(!!answer);
    const timer = setTimeout(() => setTalking(false), 3000);
    return () => clearTimeout(timer);
  }, [answer]);
  useEffect(() => {
    const escape = e => e.key === 'Escape' && setFaq(false);
    addEventListener('keydown', escape);
    return () => removeEventListener('keydown', escape);
  }, []);

  // A page sends 'bot:point' with a missed field: go under it until it gets a value
  useEffect(() => {
    let field;
    const done = () => {
      field?.classList.remove('missed');
      field?.removeEventListener('input', done);
      field = null;
      setGuide(null);
    };
    const point = ({ detail }) => {
      done();
      field = detail.el;
      field.classList.add('missed');
      field.addEventListener('input', done);
      field.scrollIntoView({ block: 'center' });
      field.focus({ preventScroll: true });
      setFaq(false);
      // Stand beside the form if the margin is wide enough, else above the field's label: never over the button
      const box = field.getBoundingClientRect();
      const edge = (field.closest('form') || field).getBoundingClientRect().left;
      const side = edge >= 250;
      const top = side ? box.bottom + 8 : (field.closest('label') || field).getBoundingClientRect().top - 6;
      setGuide({ message: detail.message, side, style: { top: top + scrollY, left: side ? edge - 248 : 10 } });
    };
    addEventListener('bot:point', point);
    return () => { removeEventListener('bot:point', point); done(); };
  }, [path]);

  useEffect(() => {
    let queued = 0;
    const update = () => {
      queued = 0;
      const here = [...document.querySelectorAll('[data-tip]')].filter(el => el.getBoundingClientRect().top < innerHeight * 0.6).pop();
      setSection(here?.dataset.tip || '');
      setRisky(!!document.querySelector('.verdict.high, .verdict.mid'));
    };
    const later = () => { queued ||= requestAnimationFrame(update); };
    later();
    const size = new ResizeObserver(later);
    size.observe(document.body);
    addEventListener('scroll', later, { passive: true });
    return () => { removeEventListener('scroll', later); size.disconnect(); cancelAnimationFrame(queued); };
  }, [path]);

  // Show a new tip for a few seconds
  useEffect(() => {
    if (!tip) return setOpen(false);
    setOpen(true);
    const timer = setTimeout(() => setOpen(false), 3800);
    return () => clearTimeout(timer);
  }, [tip]);

  // Wave on each new page
  const [waving, setWaving] = useState(true);
  useEffect(() => {
    setWaving(true);
    const timer = setTimeout(() => setWaving(false), 1600);
    return () => clearTimeout(timer);
  }, [path]);

  useEffect(() => {
    const loop = faq ? (talking ? [TALK, REST] : [REST])
      : guide ? [POINT]
      : risky ? [WORRIED]
      : waving ? [WAVE_A, WAVE_B]
      : open ? [TALK, REST, TALK, POINT, POINT, POINT]
      : [...Array(12).fill(REST), BLINK];
    let i = 0;
    setFrame(loop[0]);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setFrame(loop[++i % loop.length]), 280);
    return () => clearInterval(timer);
  }, [faq, talking, guide, risky, waving, open]);

  return (
    <div className={guide ? `companion guide ${guide.side ? 'side' : 'above'}` : 'companion'} style={guide?.style}>
      {faq && (
        <section className="faq" aria-label="Common questions">
          <header>
            <strong>Common questions</strong>
            <button type="button" aria-label="Close" onClick={() => setFaq(false)}>×</button>
          </header>
          {(FAQ[path] || FAQ['/']).map(([q, a]) => <button type="button" className="ask" key={q} aria-pressed={answer === a} onClick={() => setAnswer(a)}>{q}</button>)}
        </section>
      )}
      <p className={faq || open || guide ? 'show' : ''} aria-live="polite">{faq ? answer || 'Pick a question and I will answer.' : tip}</p>
      <button type="button" className="bot" aria-label="Common questions" aria-expanded={faq} onClick={() => setFaq(!faq)}>
        {/* The pointing frame faces right, so mirror it to point into the page */}
        <span style={{ backgroundImage: `url(/${BOTS[path] ? `bot-${BOTS[path]}` : 'bot'}.png)`, backgroundPositionX: `${frame * 100 / 7}%`, scale: frame === POINT && !guide?.side ? '-1 1' : 'none' }} />
      </button>
    </div>
  );
}
