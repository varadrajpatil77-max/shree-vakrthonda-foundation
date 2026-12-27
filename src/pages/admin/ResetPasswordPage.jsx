import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ResetPasswordPage() {
  const { updatePassword, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('Password must be at least 10 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await updatePassword(password);
      setDone(true);
      setTimeout(() => navigate('/admin/login'), 2000);
    } catch (err) {
      setError(err.message || 'Unable to update password. Please reopen the reset link from your email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card reveal">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <KeyRound size={32} color="var(--green-900)" style={{ margin: '0 auto 0.75rem' }} />
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Set New Password</h1>
          <p className="text-muted text-sm">
            Choose a strong password (at least 10 characters).
          </p>
        </div>

        {done ? (
          <div className="notice-banner notice-success">
            <CheckCircle2 size={18} />
            <span className="text-sm">Password updated successfully. Redirecting to login…</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="stack-md">
            {error && (
              <div className="notice-banner notice-error" role="alert">
                <AlertCircle size={18} />
                <span className="text-sm">{error}</span>
              </div>
            )}
            <div className="field">
              <label className="field-label" htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                className="input"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="confirm-password">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                className="input"
                required
                minLength={10}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={submitting || !isConfigured}>
              {submitting ? 'Saving…' : 'Update Password'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/admin/login" className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Return to Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
