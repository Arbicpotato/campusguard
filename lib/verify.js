const FREE_MAIL = /@(gmail|yahoo|outlook|hotmail|rediffmail|proton|protonmail)\./i;
const FEE = /(registration|training|security|processing|application|joining|verification)\s+(fee|deposit|charges?|amount)|\bpay\s+(a\s+|an\s+)?(₹|rs\.?\s?\d|inr)|refundable\s+deposit/gi;

// True when a fee is requested and not simply denied ("no registration fee")
function asksFee(text) {
  return [...text.matchAll(FEE)].some(m => !/\b(no|not|never|without|zero)\b[^.!?\n]{0,20}$/i.test(text.slice(0, m.index)));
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
  return flags;
}

export function level(flags) {
  const score = flags.reduce((s, f) => s + f.points, 0);
  if (score >= 4) return 'High risk';
  if (score >= 2) return 'Be careful';
  return 'No major red flags found';
}
