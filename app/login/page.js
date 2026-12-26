'use client';
import { useState } from 'react';
import { go } from '../ui/fx.js';
import { supabase } from '../../lib/supabase.js';

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMessage('');
    const creds = { email, password };
    const { data, error } = isNew ? await supabase.auth.signUp(creds) : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (error) setMessage(error.message);
    else if (data.session) go('/verify');
    else setMessage('Check your email to confirm your account, then sign in.');
  }

  async function google() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/verify` } });
    if (error) setMessage(error.message);
  }

  return (
    <div className="narrow">
      <h1>{isNew ? 'Create your account' : 'Sign in'}</h1>
      <form onSubmit={submit} className="card">
        <label>Email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required minLength="6" autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}</button>
        <button type="button" className="ghost" onClick={google}>
          {/* Google's official icon goes in public/google.png; hidden until the file is there */}
          <img src="/google.png" alt="" width="20" height="20" style={{ verticalAlign: 'middle', marginRight: 10 }} onError={e => { e.target.hidden = true; }} />
          Continue with Google
        </button>
        {message && <p role="alert">{message}</p>}
      </form>
      <button className="plain" onClick={() => { setNew(!isNew); setMessage(''); }}>{isNew ? 'I already have an account' : 'Create a new account'}</button>
    </div>
  );
}
