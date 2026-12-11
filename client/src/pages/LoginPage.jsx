import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Activity, CalendarDays, MessageCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try { await login(email, password); navigate('/', { replace: true }); }
    catch (err) { setError(err.message || 'Unable to sign in'); }
    finally { setSubmitting(false); }
  }

  return <div className="login-page">
    <section className="login-story">
      <div>
        <div className="brand-lockup"><span>✚</span> Jubilee</div>
        <h1>Clinic care,<br />managed in<br />one place.</h1>
        <p>Patient flow, WhatsApp inbox, schedule, billing, doctors and reports.</p>
        <ul className="feature-list"><li><MessageCircle size={17} /> WhatsApp Business inbox</li><li><Activity size={17} /> Live patient flow and billing</li><li><CalendarDays size={17} /> Clinic schedule and analytics</li></ul>
      </div>
      <small>Jubilee Clinic PRM · Secure staff access</small>
    </section>
    <section className="login-panel">
      <div className="login-brand"><span>✚</span> Jubilee</div>
      <h2>Welcome back</h2>
      <p>Sign in with your clinic account to continue.</p>
      <form onSubmit={submit}>
        <label className="field"><span>Email</span><input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@clinic.com" /></label>
        <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required maxLength={200} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></label>
        {error && <div role="alert" className="form-error">{error}</div>}
        <button className="login-btn" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in →'}</button>
      </form>
      <div className="secure-note"><ShieldCheck size={16} /> Protected by a secure, HttpOnly session.</div>
      <small className="login-help">Use the administrator account configured by your clinic.</small>
    </section>
  </div>;
}
