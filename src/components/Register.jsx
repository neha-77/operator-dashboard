import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Register.css';

/* Password strength helper */
function getStrength(pw) {
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0–5
}

const STRENGTH_META = [
  { label: '',         color: 'transparent', pct: '0%'   },
  { label: 'Weak',     color: '#ef4444',     pct: '20%'  },
  { label: 'Fair',     color: '#f97316',     pct: '40%'  },
  { label: 'Good',     color: '#eab308',     pct: '60%'  },
  { label: 'Strong',   color: '#22c55e',     pct: '80%'  },
  { label: 'Excellent',color: '#16a34a',     pct: '100%' },
];

const Register = () => {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [username, setUsername] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const strengthScore = useMemo(() => getStrength(password), [password]);
  const strengthMeta  = STRENGTH_META[strengthScore];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const result = await register(username.trim(), email.trim(), password);
    setLoading(false);

    if (result.success) {
      navigate('/login', { replace: true });
    } else {
      setError(result.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        {/* Brand */}
        <div className="register-brand">
          <div className="register-brand-icon">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <h1>Create Account</h1>
          <p>Register as an operator</p>
        </div>

        {/* Error */}
        {error && (
          <div className="register-error">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15,stroke:'#fca5a5',flexShrink:0}}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form className="register-form" onSubmit={handleSubmit} noValidate>

          <div className="register-field">
            <label htmlFor="reg-username">Username</label>
            <div className="register-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <input
                id="reg-username"
                type="text"
                placeholder="operator1"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="reg-email">Email</label>
            <div className="register-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              <input
                id="reg-email"
                type="email"
                placeholder="op@mes.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="reg-password">Password</label>
            <div className="register-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                id="reg-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            {/* Strength indicator */}
            {password.length > 0 && (
              <div className="register-strength">
                <div className="register-strength-bar">
                  <div
                    className="register-strength-fill"
                    style={{ width: strengthMeta.pct, background: strengthMeta.color }}
                  />
                </div>
                <span className="register-strength-label" style={{ color: strengthMeta.color }}>
                  {strengthMeta.label}
                </span>
              </div>
            )}
          </div>

          <button id="register-submit-btn" className="register-submit" type="submit" disabled={loading}>
            {loading
              ? <><div className="register-spinner" /> Creating account…</>
              : 'Create Account'}
          </button>

        </form>

        <p className="register-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
