import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (result.success) {
      navigate('/', { replace: true });
    } else {
      setError(result.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Brand */}
        <div className="login-brand">
          <div className="login-brand-icon">
            {/* Factory / gear icon */}
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>
              <path d="M19.07 9.64 17.5 8.07l-1.27.73a5.94 5.94 0 0 0-1.06-.62L14.93 7h-1.86l-.24 1.18a5.94 5.94 0 0 0-1.06.62l-1.27-.73L8.93 9.64l.73 1.27a5.94 5.94 0 0 0-.62 1.06L8 11.93v1.86l1.04.24c.16.38.37.74.62 1.06l-.73 1.27 1.57 1.57 1.27-.73a5.94 5.94 0 0 0 1.06.62L13.07 19h1.86l.24-1.04a5.94 5.94 0 0 0 1.06-.62l1.27.73 1.57-1.57-.73-1.27c.25-.32.46-.68.62-1.06L20 13.79v-1.86l-1.04-.24a5.94 5.94 0 0 0-.62-1.06l.73-1.99Z"/>
            </svg>
          </div>
          <h1>Operator Portal</h1>
          <p>Sign in to access the dashboard</p>
        </div>

        {/* Error */}
        {error && (
          <div className="login-error">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15,stroke:'#fca5a5',flexShrink:0}}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>

          <div className="login-field">
            <label htmlFor="login-email">Email</label>
            <div className="login-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              <input
                id="login-email"
                type="email"
                placeholder="operator@mes.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrap">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button id="login-submit-btn" className="login-submit" type="submit" disabled={loading}>
            {loading ? <><div className="login-spinner" /> Signing in…</> : 'Sign In'}
          </button>

        </form>

        <p className="login-footer">
          Don't have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
