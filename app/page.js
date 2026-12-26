import Link from 'next/link';

const MODULES = [['/verify', 'Verify', 'Spot warning signs in internship offers.'], ['/qualify', 'Qualify', 'See which conditions you meet.'], ['/discover', 'Discover', 'Search official sites for schemes.'], ['/track', 'Track', 'Keep every deadline in one place.']];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Know before you apply</h1>
          <p>Check offers, test eligibility, find schemes and track deadlines.</p>
          <Link href="/verify" className="cta">Check an offer</Link>
        </div>
        <figure className="demo">
          <p>Congratulations! You are <mark>selected without an interview</mark>. <mark>Pay ₹1500 registration fee</mark> <mark>today</mark> to confirm your seat.</p>
          <strong className="stamp">High risk</strong>
          <figcaption>Example offer</figcaption>
        </figure>
      </section>
      <div className="grid">{MODULES.map(([href, name, text]) => <Link key={href} href={href} className="card tile"><h2>{name}</h2><p>{text}</p></Link>)}</div>
    </>
  );
}
