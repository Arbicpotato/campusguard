import { createClient } from '@supabase/supabase-js';

// The publishable key is safe in the browser: row level security protects the data
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://etuuaafaxmqojbctsjxb.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_j2lNh3bv8VWjqqYvrGZxaQ_PGizw_by'
);

export async function post(url, body) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify(body)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error);
  return json;
}

// History is a convenience: a failed save must not hide the result
export async function record(kind, title, outcome) {
  const { error } = await supabase.from('activity').insert({ kind, title: title.slice(0, 200), outcome: outcome.slice(0, 200) });
  if (error) console.error(error);
}
