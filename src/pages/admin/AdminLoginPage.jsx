import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChefHat, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { prototypeEnabled } from '../../services/prototypeStore';
import { Field } from '../../components/common/UI';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      showToast('Signed in to WOWFOOD Operations');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark">
            <ChefHat size={24} />
          </div>
          <div>
            <b>WOWFOOD</b>
            <small>CATERERS &amp; EVENT MANAGEMENT</small>
          </div>
        </div>

        <h1>Sign in to Operations</h1>
        <p className="muted">Secure access to your catering and event operations.</p>

        {prototypeEnabled && <p><Link className="secondary-btn" to="/prototype/admin">Open local business demo</Link></p>}
        <form className="login-form" onSubmit={handleSubmit}>
          <Field label="Admin Email">
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field label="Password">
            <span className="password-field">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" autoComplete="current-password" required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </Field>

          {error && <div className="inline-alert error" role="alert">{error}</div>}

          <button type="submit" className="primary-btn full-width" disabled={submitting}>
            <Lock size={15} /> {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <Link to="/" className="text-btn" style={{ marginTop: 14 }}>
          <ArrowLeft size={14} /> Return to Customer Website
        </Link>
      </div>
    </div>
  );
}
