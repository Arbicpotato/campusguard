import { createHmac, timingSafeEqual } from 'node:crypto';
import { extract, applyRules, level } from '../../../lib/verify.js';

// Twilio signs each request: the webhook address followed by the sorted form fields
function fromTwilio(signature, params) {
  const { TWILIO_AUTH_TOKEN: token, WHATSAPP_WEBHOOK_URL: url } = process.env;
  if (!token || !url) return false;
  const data = url + [...params.keys()].sort().map(k => k + params.get(k)).join('');
  const expected = Buffer.from(createHmac('sha1', token).update(data).digest('base64'));
  const given = Buffer.from(signature || '');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// WhatsApp bot: forward an offer, get the red-flag result back. Rules only, so no AI or search credits are used
export async function POST(request) {
  const params = new URLSearchParams(await request.text());
  if (!fromTwilio(request.headers.get('x-twilio-signature'), params)) return new Response('Forbidden', { status: 403 });

  const text = (params.get('Body') || '').trim().slice(0, 5000);
  let reply = 'Hi, I am CampusGuard. Paste or forward the full text of an internship offer and I will check it for warning signs.';
  if (text.length >= 20) {
    const flags = applyRules(text, {}, extract(text).email);
    reply = [`Result: ${level(flags)}`, ...flags.map(f => `- ${f.reason}`), '',
      'This is a warning aid, not proof either way. This quick check does not search for the company.'].join('\n');
  }
  return new Response(`<Response><Message>${escape(reply)}</Message></Response>`, { headers: { 'Content-Type': 'text/xml' } });
}
