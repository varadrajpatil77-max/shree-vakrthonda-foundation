import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, Sprout } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FOUNDATION } from '../../lib/config';

export default function AdminLoginPage() {
  const { signIn, isSuperAdmin, isConfigured, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card reveal">
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            className="brand-mark"
            style={{ width: 52, height: 52, margin: '0 auto 1rem', borderRadius: 14 }}
          >
            <Sprout size={26} />
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>
            Administrator Login
          </h1>
          <p className="text-muted text-sm">{FOUNDATION.nameEn}</p>
        </div>

        {!isConfigured && (
          <div className="notice-banner mb-2" role="alert">
            <AlertCircle size={18} />
            <div className="text-sm">
              <strong>Supabase setup pending.</strong> Connect a new Supabase project using{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable
              live administrator login.
            </div>
          </div>
        )}

        {error && (
          <div className="notice-banner notice-error mb-2" role="alert">
            <AlertCircle size={18} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-md" id="admin-login-form">
          <div className="field">
            <label className="field-label" htmlFor="admin-email">
              Authorized Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="input"
              required
              autoComplete="username"
              placeholder="name@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <div className="row-between">
              <label className="field-label" htmlFor="admin-password">
                Password
              </label>
              <Link
                to="/admin/forgot-password"
                className="text-sm"
                style={{ color: 'var(--green-800)', fontWeight: 600 }}
              >
                Forgot password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                className="input"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                style={{ paddingRight: '2.75rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '0.6rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--ink-muted)',
                  padding: '0.25rem',
                  display: 'flex',
                }}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full"
            disabled={submitting || !isConfigured}
            id="admin-login-submit"
          >
            <Lock size={17} />
            {submitting ? 'Verifying…' : 'Sign In Securely'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.75rem',
            padding: '0.9rem 1rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-soft)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--ink-muted)',
          }}
        >
          <div className="row-wrap" style={{ gap: '0.4rem', color: 'var(--ink-primary)', fontWeight: 600, marginBottom: '0.35rem' }}>
            <ShieldCheck size={15} color="var(--green-800)" />
            <span>Restricted to 2 Super Admin Accounts</span>
          </div>
          <p>
            Public registration is disabled. Access is enforced at the database level via
            Supabase Row Level Security.
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/" className="text-sm" style={{ color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={14} />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
