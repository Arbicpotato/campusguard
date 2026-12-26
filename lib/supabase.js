import { createClient } from '@supabase/supabase-js';

// The publishable key is safe in the browser: row level security protects the data
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://etuuaafaxmqojbctsjxb.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_j2lNh3bv8VWjqqYvrGZxaQ_PGizw_by'
);

const STARTED = { '/api/verify': 'Sending your offer', '/api/read': 'Gemini is reading your file', '/api/qualify': 'Gemini is comparing the notice with your profile', '/api/discover': 'Searching official websites', '/api/translate': 'Translating the result', '/api/hunt': 'Hunting for opportunities you qualify for' };
const say = detail => dispatchEvent(new CustomEvent('cg:step', { detail }));

export async function post(url, body) {
  say({ text: STARTED[url] || 'Working', start: true });
  try {
    const { data } = await supabase.auth.getSession();
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${data.session?.access_token}` },
      body: JSON.stringify(body)
    });
    const json = res.headers.get('content-type')?.includes('ndjson') ? await readSteps(res) : await res.json();
    if (!res.ok || json.error) throw new Error(json.error);
    say({ text: 'Done', done: true });
    return json;
  } catch (e) {
    say({ text: 'Stopped: something went wrong', done: true });
    throw e;
  }
}

// One JSON object per line: {"step":""} while working, then the result
async function readSteps(res) {
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '', result = { error: 'The check was interrupted. Try again.' };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return result;
    const lines = (buffer + value).split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      const item = JSON.parse(line);
      if (item.step) say({ text: item.step });
      else result = item;
    }
  }
}

// History is a convenience: a failed save must not hide the result
export async function record(kind, title, outcome, data) {
  const row = { kind, title: title.slice(0, 200), outcome: outcome.slice(0, 200) };
  const clean = JSON.parse(JSON.stringify(data).replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[hidden]')); // no Aadhaar-like numbers
  let { error } = await supabase.from('activity').insert({ ...row, data: clean });
  if (error) ({ error } = await supabase.from('activity').insert(row)); // database without the data column
  if (error) console.error(error);
}
