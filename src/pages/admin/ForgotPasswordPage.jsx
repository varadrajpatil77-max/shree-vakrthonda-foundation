import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordPage() {
  const { requestPasswordReset, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to send recovery email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card reveal">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <Mail size={32} color="var(--green-900)" style={{ margin: '0 auto 0.75rem' }} />
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Password Recovery</h1>
          <p className="text-muted text-sm">
            Enter your authorized Super Admin email to receive a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="notice-banner notice-success mb-2">
            <CheckCircle2 size={18} />
            <span className="text-sm">
              If this email is registered as an authorized Super Admin, a secure reset link has
              been sent. Check your inbox and spam folder.
            </span>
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
              <label className="field-label" htmlFor="reset-email">
                Authorized Admin Email
              </label>
              <input
                id="reset-email"
                type="email"
                className="input"
                required
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={submitting || !isConfigured}
            >
              {submitting ? 'Sending Link…' : 'Send Password Reset Link'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link
            to="/admin/login"
            className="text-sm"
            style={{ color: 'var(--green-800)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <ArrowLeft size={14} />
            Back to Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
