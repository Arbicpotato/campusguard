import { requireUser } from '../../../lib/require-user.js';
import { search, isLive } from '../../../lib/search.js';

// Only official domains, so students are not sent to copycat sites
const OFFICIAL = ['gov.in', 'nic.in', 'aicte-india.org'];

export async function POST(request) {
  const denied = await requireUser(request);
  if (denied) return denied;
  const { course = '', state = '', need = 'scholarship' } = await request.json().catch(() => ({}));
  if (!String(course).trim() || !String(state).trim()) return Response.json({ error: 'Enter your course and state.' }, { status: 400 });
  const query = `${need} for ${course} students in ${state} India`.slice(0, 300);
  try {
    const results = await search(query, { include_domains: OFFICIAL });
    return Response.json({ test: !isLive(), results: results.map(r => ({ title: r.title, url: r.url, snippet: r.content.slice(0, 160) })) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Search failed. Try again.' }, { status: 502 });
  }
}
