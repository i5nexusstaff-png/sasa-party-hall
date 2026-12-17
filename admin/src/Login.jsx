import { useState } from 'react';
import { supabase, useAction } from './supabase';
import { ErrorNote, Label } from './ui';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, act } = useAction();

  const submit = (e) => {
    e.preventDefault();
    act(async () => {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (err) throw new Error(/invalid/i.test(err.message) ? 'Email or password is not correct.' : err.message);
    });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-maroon-gradient p-5">
      <div className="w-full max-w-md">
        <img src="/logo-mark.png" alt="SASA Party Hall" className="mx-auto mb-8 h-20 w-auto" />
        <form onSubmit={submit} className="card space-y-4">
          <h1 className="text-2xl">Admin sign in</h1>
          <Label text="Email">
            <input className="field" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Label>
          <Label text="Password">
            <input className="field" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Label>
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" disabled={busy} className="b-main w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </main>
  );
}
