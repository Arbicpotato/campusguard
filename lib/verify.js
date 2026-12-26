const FREE_MAIL = /@(gmail|yahoo|outlook|hotmail|rediffmail|proton|protonmail)\./i;
const FEE = /(registration|training|security|processing|application|joining|verification)\s+(fee|deposit|charges?|amount)|\bpay\s+(a\s+|an\s+)?(₹|rs\.?\s?\d|inr)|refundable\s+deposit/gi;

// True when a fee is requested and not simply denied ("no registration fee")
function asksFee(text) {
  return [...text.matchAll(FEE)].some(m => !/\b(no|not|never|without|zero)\b[^.!?\n]{0,20}$/i.test(text.slice(0, m.index)));
}

const SHORTENER = /^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|rb\.gy|is\.gd|shorturl\.at|tiny\.cc)$/;
const BRANDS = ['google', 'microsoft', 'amazon', 'infosys', 'wipro', 'flipkart', 'accenture', 'internshala'];

// The part of a host that was registered: careers.tcs.co.in -> tcs.co.in
const root = host => host.split('.').slice(/\.(co|ac|org|net|gov)\.in$/.test(host) ? -3 : -2).join('.');

function linkFlags(text, add) {
  const links = [...text.matchAll(/(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|forms\.gle)\/\S+/gi)].map(m => m[0].toLowerCase());
  const hosts = links.map(l => l.replace(/^https?:\/\//, '').split(/[/?#:]/)[0].replace(/^www\./, ''));
  const emailHosts = [...text.matchAll(/@([\w-]+(?:\.[\w-]+)+)/g)].map(m => m[1].toLowerCase());
  if (hosts.some(h => SHORTENER.test(h))) add(2, 'Uses a shortened link that hides where it goes');
  if (hosts.includes('forms.gle') || links.some(l => l.includes('docs.google.com/forms'))) add(1, 'Asks you to apply through a Google Form');
  const fake = [...hosts, ...emailHosts].find(h => {
    const name = root(h).split('.')[0].replace(/0/g, 'o').replace(/1/g, 'l');
    return BRANDS.some(b => name.includes(b) && root(h).split('.')[0] !== b && !/^(googleapis|googlemail|amazonaws|microsoftonline)$/.test(name));
  });
  if (fake) add(2, `Web address "${fake}" imitates a well-known company`);
}

// Compares the sender's domain with a search result whose domain is exactly the company's name
export function domainFlag(email, company, sources) {
  const slug = company.toLowerCase().replace(/\b(pvt|private|ltd|limited|llp|inc|technologies|solutions)\b/g, '').replace(/[^a-z0-9]/g, '');
  if (!email.includes('@') || FREE_MAIL.test(email) || slug.length < 3) return null;
  const sites = sources.map(s => root(new URL(s.url).hostname)).filter(h => h.split('.')[0] === slug);
  const sender = root(email.split('@')[1].toLowerCase());
  return sites.length && !sites.includes(sender)
    ? { points: 2, reason: `Email domain ${sender} does not match the website found for this company (${sites[0]})` } : null;
}

export function extract(text) {
  const email = text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)?.[0] || '';
  const company = text.match(/\b(?:at|from|join)\s+([A-Z][\w&]*(?:\s+[A-Z][\w&]*){0,3})/)?.[1] || '';
  return { company, email };
}

export function applyRules(text, answers = {}, email = '') {
  const flags = [];
  const add = (points, reason) => flags.push({ points, reason });
  if (answers.paid === 'yes' || asksFee(text)) add(4, 'Asks you to pay money before or for joining');
  if (/\b(otp|cvv|upi pin|bank password)\b/i.test(text)) add(4, 'Mentions OTP, PIN or banking secrets');
  if (FREE_MAIL.test(email)) add(2, 'Uses a free email address instead of a company domain');
  if (/\b(today only|within 24 hours|immediately|urgent(ly)?|limited seats|last chance|pay today)\b|\btoday\b.{0,20}\bfee\b|\bfee\b.{0,20}\btoday\b/i.test(text)) add(1, 'Pressures you to act quickly');
  if (answers.interview === 'no') add(2, 'Selected without any interview or test');
  if (/whatsapp|telegram/i.test(answers.contact || '')) add(1, 'First contact was through a chat app');
  linkFlags(text, add);
  return flags;
}

export function level(flags) {
  const score = flags.reduce((s, f) => s + f.points, 0);
  if (score >= 4) return 'High risk';
  if (score >= 2) return 'Be careful';
  return 'No major red flags found';
}
