const FREE_MAIL = /@(gmail|yahoo|outlook|hotmail|rediffmail|proton|protonmail)\./i;
const FEE = /(registration|training|security|processing|application|joining|verification)\s+(fee|deposit|charges?|amount)|\bpay\s+(a\s+|an\s+)?(₹|rs\.?\s?\d|inr)|refundable\s+deposit/gi;

const PAY = /(?<!\b(?:we|we will|company will)\s)\b(pay|send|transfer|deposit)\s+(us\s+)?(₹\s?|rs\.?\s?|inr\s?)?\d{3,}|\bbuy\b[^.!?\n]{0,30}\b(kit|course|software)\b/gi;
// Hindi and Marathi fee wording, unless the next words deny it
const FEE_IN = /(रजिस्ट्रेशन|पंजीकरण|ट्रेनिंग|सिक्योरिटी|आवेदन|नोंदणी|प्रशिक्षण|अर्ज)\s*(फीस|शुल्क|फी)(?![^।.!?\n]{0,20}(नहीं|नाही))/;
const UPI = /[\w.-]{2,}@(okaxis|oksbi|okhdfcbank|okicici|ybl|ibl|axl|paytm|ptyes|pthdfc|ptaxis|ptsbi|upi|apl)(?![\w.-]*\w)/i;
// "Certificate cost is ₹499, to be paid": the amount comes before the verb
const DUE = /\b(fee|cost|charges?)\b[^.!?\n]{0,30}(₹|rs\.?|inr)\s?\d[\d,]*[^.!?\n]{0,15}\b(to be paid|must be paid|payable)\b/gi;
// "the application fee is waived": the denial comes after the words
const WAIVED = /^\s*(is|are|has been|have been)?\s*(fully\s+)?(waived|nil|not required|not charged)\b/i;
// Task scams promise daily money for clicks
const TASK = /\b(earn|make)\b[^!?\n]{0,10}(₹|rs\.?|inr)\s?\d[\d,]*[^.!?\n]{0,15}\b(daily|per day|a day)\b[^.!?\n]{0,30}\b(liking|watching|rating|reviewing|following|subscribing)\b/i;
// True when a fee is requested and not simply denied ("no registration fee")
function asksFee(text) {
  return FEE_IN.test(text) || [...text.matchAll(FEE), ...text.matchAll(PAY), ...text.matchAll(DUE)].some(m =>
    !/\b(no|not|never|without|zero|don['’]t)\b[^.!?\n]{0,20}$/i.test(text.slice(0, m.index)) && !WAIVED.test(text.slice(m.index + m[0].length)));
}

// A warning such as "never share your OTP" is not a request for it
function asksSecret(text) {
  return [...text.matchAll(/\b(otp|cvv|upi pin|bank password)\b/gi)].some(m => !/\b(never|do not|don't|will not)\s+(ever\s+)?(share|send|give|disclose|ask for)\b[^.!?,\n]{0,15}$/i.test(text.slice(0, m.index)));
}

// Added to a Gemini prompt. It reads any language; the points still come from the rules below
export const SIGNS_PROMPT = '"money":"","secret":"","noInterview":"". For these three, copy the exact words from the message, unchanged and untranslated, ' +
  'only if it asks the student to pay or send money (money), asks for an OTP, PIN, CVV or password (secret), ' +
  'or says they are selected without an interview or test (noInterview). Use "" for a denial or a safety warning.';

// The AI's quote counts only if those words really are in the message
const tidy = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
const quoted = (text, quote) => typeof quote === 'string' && tidy(quote).length >= 6 && tidy(text).includes(tidy(quote));

const SHORTENER = /^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|rb\.gy|is\.gd|shorturl\.at|tiny\.cc)$/;
const BRANDS = ['google', 'microsoft', 'amazon', 'infosys', 'wipro', 'flipkart', 'accenture', 'internshala'];

// The part of a host that was registered: careers.tcs.co.in -> tcs.co.in
export const root = host => host.split('.').slice(/\.(co|ac|org|net|gov)\.in$/.test(host) ? -3 : -2).join('.');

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

export const isFreeMail = email => FREE_MAIL.test(email);

export function extract(text) {
  const email = text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)?.[0] || '';
  const company = text.match(/\b(?:at|from|join)\s+([A-Z][\w&]*(?:\s+[A-Z][\w&]*){0,3})/)?.[1] || '';
  return { company, email };
}

export function applyRules(text, answers = {}, email = '', ai = {}) {
  const flags = [];
  const add = (points, reason) => flags.push({ points, reason });
  if (answers.paid === 'yes' || asksFee(text) || quoted(text, ai.money)) add(4, 'Asks you to pay money before or for joining');
  if (TASK.test(text)) add(4, 'Promises daily pay for liking or watching, a common task scam');
  if (UPI.test(text)) add(4, 'Gives a UPI ID for payment');
  if (asksSecret(text) || quoted(text, ai.secret)) add(4, 'Mentions OTP, PIN or banking secrets');
  if (FREE_MAIL.test(email)) add(2, 'Uses a free email address instead of a company domain');
  if (/\b(today only|within 24 hours|immediately|urgent(ly)?|limited seats|last chance|pay today)\b|\btoday\b.{0,20}\bfee\b|\bfee\b.{0,20}\btoday\b/i.test(text)) add(1, 'Pressures you to act quickly');
  if (answers.interview === 'no' || (answers.interview !== 'yes' && quoted(text, ai.noInterview))) add(2, 'Selected without any interview or test');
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

// The one thing worth asking the student before searching, or null
export function nextQuestion(company, flags, answers = {}) {
  if (!company) return { key: 'company', text: 'I could not find a company name. Which company is this offer from?' };
  const score = flags.reduce((s, f) => s + f.points, 0);
  if (score < 2 || score >= 4) return null; // only a borderline result can be tipped by an answer
  if (!answers.paid && !flags.some(f => /pay money/.test(f.reason))) return { key: 'paid', text: 'This is borderline. Have they asked you to pay anything?', options: [['yes', 'Yes'], ['no', 'No']] };
  if (!answers.interview) return { key: 'interview', text: 'This is borderline. Was there an interview or test?', options: [['yes', 'Yes'], ['no', 'No, selected directly']] };
  return null;
}
