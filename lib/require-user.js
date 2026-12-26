import { supabase } from './supabase.js';

// Returns a 401 response unless the request carries a valid sign-in token
export async function requireUser(request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const { data } = token ? await supabase.auth.getUser(token) : { data: {} };
  return data.user ? null : Response.json({ error: 'Sign in to continue.' }, { status: 401 });
}
