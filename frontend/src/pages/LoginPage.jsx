import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (registering) await api('/auth/register', { method: 'POST', body: form });
      const session = await api('/auth/login', {
        method: 'POST', body: { email: form.email, password: form.password }
      });
      login(session);
      navigate(session.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="login-layout">
    <div className="welcome"><h1>Clinic visits,<br />on your schedule.</h1>
      <p>Book a consultation and track your appointments in one place.</p>
    </div>
    <form className="card form" onSubmit={submit}>
      <h2>{registering ? 'Create a patient account' : 'Sign in'}</h2>
      {registering && <label>Full name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input type="email" name="email" autoComplete="email" required /></label>
      {registering && <label>Phone<input name="phone" type="tel" pattern="[0-9]{10}" autoComplete="tel" required /></label>}
      <label>Password<input name="password" type="password" minLength={8}
        autoComplete={registering ? 'new-password' : 'current-password'} required /></label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
      <button className="text-button" type="button" disabled={busy}
        onClick={() => { setRegistering(!registering); setError(''); }}>
        {registering ? 'Already have an account? Sign in' : 'New patient? Create an account'}
      </button>
    </form>
  </section>;
}
