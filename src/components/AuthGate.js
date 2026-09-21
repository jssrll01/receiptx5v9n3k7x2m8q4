import React, { useState, useRef, useEffect } from 'react';
import { Receipt, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

const AUTH_PASSWORD = 'user';
const SESSION_KEY = 'receiptx_auth';

export default function AuthGate({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Small delay for UX feedback
    setTimeout(() => {
      if (password === AUTH_PASSWORD) {
        try {
          sessionStorage.setItem(SESSION_KEY, 'true');
        } catch {}
        onSuccess();
      } else {
        setError('Incorrect password. Please try again.');
        setShake(true);
        setPassword('');
        setTimeout(() => setShake(false), 500);
        setLoading(false);
        inputRef.current?.focus();
      }
    }, 250);
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg-grid" />
      <div className={`auth-card ${shake ? 'shake' : ''}`}>
        <div className="auth-logo">
          <Receipt size={40} />
        </div>
        <h1 className="auth-title">
          Receipt<span>X</span>
        </h1>
        <p className="auth-subtitle">
          Enter your access password to continue
        </p>

        <form onSubmit={submit} className="auth-form">
          <label className="auth-label">Access Password</label>
          <div className="auth-input-wrap">
            <Lock size={16} className="auth-input-icon" />
            <input
              ref={inputRef}
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter password"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={!password || loading}
          >
            {loading ? 'Verifying...' : 'Unlock'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="auth-footer">
          <span className="auth-dot" />
          Secured Access
        </div>
      </div>
    </div>
  );
}

export { AUTH_PASSWORD, SESSION_KEY };
