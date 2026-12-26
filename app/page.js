import Link from 'next/link';
const MODULES = [['/verify', 'Verify', 'Spot warning signs in internship offers.'], ['/qualify', 'Qualify', 'See which conditions you meet.'], ['/discover', 'Discover', 'Search official sites for schemes.'], ['/track', 'Track', 'Keep every deadline in one place.']];

export default function Home() {
  return (
    <>
      <section className="hero"><h1>Know before you apply</h1><p>Check offers, test eligibility, find schemes and track deadlines.</p></section>
      <div className="grid">{MODULES.map(([href, name, text]) => <Link key={href} href={href} className="card"><h2>{name}</h2><p>{text}</p></Link>)}</div>
    </>
  );
}
