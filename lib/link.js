// Opens a link from an untrusted message. Only public web addresses are allowed
import http from 'node:http';
import https from 'node:https';
import { lookup, promises as dns } from 'node:dns';
import { BlockList, isIP } from 'node:net';

const blocked = new BlockList();
for (const [ip, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]]) blocked.addSubnet(ip, bits);

// Checked at connect time, so a name cannot switch to a private address afterwards. IPv4 only
function publicLookup(host, options, done) {
  lookup(host, { all: true, family: 4 }, (error, list) => {
    if (error || !list.length || list.some(a => blocked.check(a.address))) return done(error || new Error('Blocked address'));
    options.all ? done(null, list) : done(null, list[0].address, 4);
  });
}

export function safeUrl(value) {
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || isIP(url.hostname) || url.hostname.startsWith('[')) throw new Error('Blocked address');
  return url;
}

const get = url => new Promise((resolve, reject) => {
  const req = (url.protocol === 'https:' ? https : http).get(url, { lookup: publicLookup, signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'CampusGuard' } }, res => {
    let body = '';
    const done = () => resolve({ status: res.statusCode, location: res.headers.location, body });
    if (res.statusCode >= 300 && res.statusCode < 400) { res.destroy(); return done(); }
    res.setEncoding('utf8');
    res.on('data', chunk => { body += chunk; if (body.length > 100000) { done(); res.destroy(); } });
    res.on('end', done);
    res.on('error', reject);
  });
  req.on('error', reject);
});

export async function openLink(link) {
  let url = safeUrl(/^https?:/i.test(link) ? link : 'https://' + link);
  for (let hop = 0; hop < 5; hop++) {
    const res = await get(url);
    if (res.location) { url = safeUrl(new URL(res.location, url)); continue; }
    const text = res.body.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return { status: res.status, url: url.href, host: url.hostname, text: text.slice(0, 3000) };
  }
  throw new Error('Too many redirects');
}

export const firstLink = text => text.match(/(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|forms\.gle)\/[^\s<>"')]+/i)?.[0].replace(/[.,;]+$/, '') || '';

// Days since registration from the public RDAP records, or null when unknown
export async function domainAge(domain) {
  const res = await fetch('https://rdap.org/domain/' + encodeURIComponent(domain), { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const date = (await res.json()).events?.find(e => e.eventAction === 'registration')?.eventDate;
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  return Number.isFinite(days) ? days : null;
}

// Whether the domain has a mail server. null when the lookup itself fails, so a network fault adds no points
export async function acceptsMail(domain, resolve = dns.resolveMx) {
  try { return (await resolve(domain)).some(r => r.exchange && r.exchange !== '.'); }
  catch (e) { return e.code === 'ENOTFOUND' || e.code === 'ENODATA' ? false : null; }
}
