import Link from 'next/link';
import { Reveal } from './ui/motion.js';
import Splash from './ui/splash.js';
import Doodles from './ui/decor.js';
import Logo from './ui/logo.js';
import { OfferDemo, VerifyDemo, QualifyDemo, DiscoverDemo, TrackDemo, HistoryDemo } from './ui/demos.js';

const FEATURES = [
  ['/verify', 'Check an offer before you pay', 'Paste the message. Fixed red-flag rules set the risk level, and a web search looks up the company.', 'Check an offer', <VerifyDemo key="v" />, 'Tap a sign to turn it on or off.', 'Never pay to join an internship.'],
  ['/qualify', 'See if you are eligible', 'Paste a notice and your details. AI checks each condition and lists the documents you need.', 'Check eligibility', <QualifyDemo key="q" />, 'Tap a condition to change it.', 'Read every condition before you apply.'],
  ['/discover', 'Find schemes on official sites', 'Searches only gov.in, nic.in and aicte-india.org, to keep copycat websites out.', 'Find schemes', <DiscoverDemo key="d" />, 'Pick a type, or tap a site.', 'Official addresses often end in gov.in.'],
  ['/track', 'Never miss a deadline', 'Add dates yourself or from an eligibility check. They are saved to your account, soonest first.', 'Track deadlines', <TrackDemo key="t" />, 'Nothing here is saved.', 'Save a date as soon as you see it.'],
  ['/history', 'Look back at every check', 'Each check and search is listed with its result. Only you can see your records.', 'See my history', <HistoryDemo key="h" />, 'Tap a record to open it.', 'Your records are private to you.']
];

// The robot hiding behind each feature's button, the same one that page uses
const PEEKERS = ['yellow', 'red', 'green', 'purple', 'orange'];

// The same signs the red-flag rules look for
const SIGNS = ['Pay a registration fee', 'Refundable security deposit', 'Share your OTP', 'Selected without an interview', 'Offer from a free email address', 'Limited seats, reply today', 'Contacted only on Telegram'];

const HERO_ART = [['cap', -5, 4, 62, -14], ['mail', 43, 2, 46, 10], ['shield', 46, 82, 58, -8], ['rupee', 101, 8, 44, 12], ['spark', 92, 86, 34, 0], ['spark', 22, 90, 22, 0]];
const FEATURE_ART = [
  [['rupee', -6, 12, 48, -12], ['mail', 45, 74, 54, 9], ['spark', 100, 16, 26, 0]],
  [['cap', 101, 14, 60, 14], ['paper', 47, 72, 50, -8], ['spark', -4, 80, 28, 0]],
  [['search', -6, 74, 56, -10], ['shield', 46, 14, 46, 8], ['spark', 101, 72, 24, 0]],
  [['calendar', 101, 70, 58, 12], ['spark', 47, 18, 30, 0], ['paper', -6, 16, 46, -12]],
  [['shield', -6, 20, 54, -10], ['calendar', 46, 76, 44, 10], ['spark', 101, 24, 30, 0]]
];

export default function Home() {
  return (
    <>
      <Splash />
      <section className="hero" data-tip="I will stay with you as you scroll.">
        <Doodles items={HERO_ART} />
        <div>
          <h1>Know before you apply</h1>
          <p>Check offers, test eligibility, find schemes and track deadlines.</p>
          <Link href="/verify" className="cta">Check an offer</Link>
        </div>
        <Reveal className="play"><OfferDemo /></Reveal>
      </section>
      <div className="ticker">
        <p>Warning signs CampusGuard looks for</p>
        <div className="track">
          {[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>{SIGNS.map(sign => <li key={sign}>{sign}</li>)}</ul>)}
        </div>
      </div>
      {FEATURES.map(([href, title, text, action, art, hint, tip], n) => (
        <section className="feature" key={href} data-tip={tip}>
          <Doodles items={FEATURE_ART[n]} />
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
            <span className="hideout">
              <Link href={href} className="cta">{action}</Link>
              <span className="peek" aria-hidden="true"><i style={{ backgroundImage: `url(/bot-${PEEKERS[n]}.png)` }} /></span>
            </span>
          </div>
          <Reveal className="art">{art}<small className="hint">Example. {hint}</small></Reveal>
        </section>
      ))}
      <aside className="closing" data-tip="You made it. Tap me to go back up.">
        <Logo />
        <Doodles items={[['mail', 8, 22, 54, -12], ['rupee', 18, 66, 40, 10], ['calendar', 82, 18, 50, 12], ['cap', 88, 62, 62, -10]]} />
        <h2>Got an offer in your inbox?</h2>
        <p>Check it before you pay anything.</p>
        <Link href="/verify" className="cta">Check an offer</Link>
        <small>Results are aids, not guarantees. Confirm with the provider.</small>
      </aside>
    </>
  );
}
