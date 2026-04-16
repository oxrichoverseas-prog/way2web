'use client';
import Navbar from '@/components/layout/Navbar';
import Link from 'next/link';
import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.student));
        window.location.href = redirectTo;
      } else {
        setError(data.message);
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <Navbar />
      {/* Animated background */}
      <div className="auth-bg">
        <div className="auth-blob auth-blob-1" style={{ background: 'radial-gradient(circle, rgba(29,93,155,0.25) 0%, transparent 70%)' }} />
        <div className="auth-blob auth-blob-2" style={{ background: 'radial-gradient(circle, rgba(220,164,65,0.2) 0%, transparent 70%)' }} />
        <div className="auth-blob auth-blob-3" style={{ background: 'radial-gradient(circle, rgba(58,123,182,0.15) 0%, transparent 70%)' }} />
        <div className="auth-grid" />
      </div>

      <div className="auth-container" style={{ marginTop: 90 }}>
        <div className="auth-card">
          {/* Glow accent */}
          <div className="auth-card-glow" />

          <div className="auth-header">
            <div className="auth-logo">
              <img src="/images/logo.png" alt="Way2Vidyalaya Logo" style={{ width: 160, height: 'auto' }} />
            </div>
            <h1>Welcome Back</h1>
            <p>Sign in to your Way2Vidyalaya account</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">✉️</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" required />
              </div>
            </div>
            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">🔒</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" required />
              </div>
            </div>
            <div className="auth-options">
              <label className="auth-check">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <Link href="#" className="auth-link">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="auth-submit">
              {loading ? (
                <span className="auth-spinner" />
              ) : null}
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div className="auth-divider"><span>or</span></div>

          <div className="auth-footer">
            Don&apos;t have an account?{' '}
            <Link href={`/register${redirectTo !== '/dashboard' ? `?redirect=${redirectTo}` : ''}`} className="auth-link-bold">Create one</Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-primary);
          position: relative;
          overflow: hidden;
          font-family: 'Inter', -apple-system, sans-serif;
        }
        .auth-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
        }
        .auth-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          animation: authFloat 12s ease-in-out infinite;
        }
        .auth-blob-1 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%);
          top: -10%; left: -5%;
          animation-delay: 0s;
        }
        .auth-blob-2 {
          width: 450px; height: 450px;
          background: radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%);
          bottom: -10%; right: -5%;
          animation-delay: -4s;
        }
        .auth-blob-3 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%);
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          animation-delay: -8s;
        }
        .auth-grid {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(29,93,155,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(29,93,155,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
        }
        @keyframes authFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 15px) scale(0.95); }
        }
        .auth-container {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 440px;
          padding: 0 16px;
        }
        .auth-card {
          position: relative;
          background: var(--bg-card);
          backdrop-filter: blur(40px);
          border: 1px solid var(--glass-border);
          border-radius: 24px;
          padding: 40px 36px;
          box-shadow: var(--shadow-card), 0 0 80px rgba(99,102,241,0.06);
          overflow: hidden;
        }
        .auth-card-glow {
          position: absolute;
          top: -1px; left: 50%;
          transform: translateX(-50%);
          width: 200px; height: 3px;
          background: linear-gradient(90deg, transparent, #1D5D9B, #DCA441, transparent);
          border-radius: 0 0 8px 8px;
        }
        .auth-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .auth-logo {
          width: auto; height: auto;
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 24px;
          animation: logoPulse 3s ease-in-out infinite;
        }
        @keyframes logoPulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 4px 12px rgba(29,93,155,0.2)); }
          50% { transform: scale(1.02); filter: drop-shadow(0 8px 24px rgba(29,93,155,0.3)); }
        }
        .auth-header h1 {
          color: var(--text-primary);
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }
        .auth-header p {
          color: var(--text-muted);
          font-size: 14px;
          margin-top: 6px;
        }
        .auth-error {
          padding: 12px 16px;
          border-radius: 14px;
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.15);
          color: var(--danger);
          font-size: 13px;
          margin-bottom: 20px;
          text-align: center;
        }
        .auth-form { display: flex; flex-direction: column; gap: 18px; }
        .auth-field label {
          display: block;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .auth-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .auth-input-icon {
          position: absolute;
          left: 16px;
          font-size: 14px;
          z-index: 1;
          opacity: 0.7;
        }
        .auth-input-wrap input {
          width: 100%;
          padding: 14px 16px 14px 44px;
          border-radius: 14px;
          border: 1.5px solid var(--border-primary);
          background: var(--bg-input);
          color: var(--text-primary);
          font-size: 14px;
          outline: none;
          transition: all 0.3s;
        }
        .auth-input-wrap input:focus {
          border-color: #1D5D9B;
          box-shadow: 0 0 0 4px rgba(29,93,155,0.1);
        }
        .auth-input-wrap input::placeholder {
          color: var(--text-faint);
        }
        .auth-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .auth-check {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
        .auth-check input {
          width: 16px; height: 16px;
          border-radius: 5px;
          accent-color: #1D5D9B;
        }
        .auth-check span {
          color: var(--text-muted);
          font-size: 13px;
        }
        .auth-link {
          color: var(--primary-light);
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.2s;
        }
        .auth-link:hover { color: #5A95CB; }
        .auth-submit {
          width: 100%;
          padding: 16px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #1D5D9B 0%, #3A7BB6 50%, #14426E 100%);
          background-size: 200% 200%;
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.4s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          letter-spacing: 0.3px;
          box-shadow: 0 6px 30px rgba(29,93,155,0.25);
          animation: gradientShift 4s ease-in-out infinite;
        }
        .auth-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 40px rgba(29,93,155,0.35);
        }
        .auth-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .auth-spinner {
          width: 18px; height: 18px;
          border: 2.5px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .auth-divider {
          position: relative;
          text-align: center;
          margin: 24px 0;
        }
        .auth-divider::before {
          content: '';
          position: absolute;
          left: 0; right: 0; top: 50%;
          height: 1px;
          background: var(--border-subtle);
        }
        .auth-divider span {
          position: relative;
          padding: 0 16px;
          background: var(--bg-card-solid);
          color: var(--text-faint);
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .auth-footer {
          text-align: center;
          color: var(--text-muted);
          font-size: 14px;
        }
        .auth-link-bold {
          color: var(--primary);
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s;
        }
        .auth-link-bold:hover { color: #5A95CB; }
      `}</style>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
