'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function AgentLoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotLogin, setForgotLogin] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotError, setForgotError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await fetch(`${API_URL}/agent-auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('agentToken', data.token);
        localStorage.setItem('agentData', JSON.stringify(data.agent));
        router.push('/agent/dashboard');
      } else {
        setError(data.message || 'Login failed.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(''); setForgotMsg(''); setForgotLoading(true);
    try {
      const res = await fetch(`${API_URL}/agent-auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: forgotLogin })
      });
      const data = await res.json();
      if (data.success) {
        setForgotMsg(data.message || 'Reset link sent! Check your WhatsApp.');
      } else {
        setForgotError(data.message || 'Failed to send reset link.');
      }
    } catch {
      setForgotError('Network error. Please try again.');
    }
    setForgotLoading(false);
  };

  const inputStyle = {
    width: '100%', padding: '14px 16px', borderRadius: 12,
    background: '#f8fafc', border: '1px solid #cbd5e1',
    color: '#1e293b', fontSize: 14, outline: 'none', transition: 'border 0.2s',
    boxSizing: 'border-box' as const
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f8fafc 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* Background orbs */}
      <div style={{ position: 'fixed', top: '10%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(99,102,241,0.2)' }}>
              <span style={{ color: '#fff', fontSize: 24 }}>🤝</span>
            </div>
            <span style={{ color: '#1e293b', fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Campus Advisor</span>
          </div>
          <p style={{ color: '#64748b', fontSize: 14 }}>Way2Vidyalaya Partner Network</p>
        </div>

        {/* Login Card */}
        <div style={{
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(0,0,0,0.05)',
          borderRadius: 20,
          padding: '40px 32px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.05)',
        }}>
          <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>Welcome Back</h1>
          <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', marginBottom: 32 }}>Login to manage your students &amp; earnings</p>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#b91c1c', fontSize: 13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Email or Mobile Number</label>
              <input
                type="text"
                value={login}
                onChange={e => setLogin(e.target.value)}
                placeholder="Enter email or mobile"
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            {/* Forgot Password Link */}
            <div style={{ textAlign: 'right', marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => { setShowForgot(true); setForgotLogin(login); setForgotMsg(''); setForgotError(''); }}
                style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, textDecoration: 'none' }}
                onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '14px 0', borderRadius: 12, border: 'none',
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 8px 25px rgba(99,102,241,0.3)',
                transition: 'all 0.3s', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <span style={{ color: '#64748b', fontSize: 13 }}>Don&apos;t have an account? </span>
            <Link href="/agent/register" style={{ color: '#6366f1', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              Register as Campus Advisor
            </Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Link href="/" style={{ color: '#64748b', fontSize: 13, textDecoration: 'none' }}>← Back to Home</Link>
        </div>
      </div>

      {/* ═══ Forgot Password Modal ═══ */}
      {showForgot && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          onClick={() => setShowForgot(false)}
        >
          <div
            style={{
              background: '#ffffff', borderRadius: 20, padding: '36px 32px', maxWidth: 440, width: '100%',
              boxShadow: '0 25px 50px rgba(0,0,0,0.15)', position: 'relative',
              animation: 'fadeInUp 0.3s ease'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowForgot(false)}
              style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: 8, border: 'none', background: '#f1f5f9', color: '#64748b', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >×</button>

            {/* Icon */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(99,102,241,0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontSize: 28 }}>
                🔐
              </div>
            </div>

            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>Forgot Password?</h2>
            <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', marginBottom: 24, lineHeight: 1.6 }}>
              Enter your registered email or mobile number. We&apos;ll send a password reset link to your WhatsApp.
            </p>

            {forgotMsg && (
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 12, padding: '14px 16px', marginBottom: 20, color: '#059669', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 18, lineHeight: 1 }}>✅</span>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Reset link sent!</div>
                  <div style={{ fontSize: 12, lineHeight: 1.5 }}>{forgotMsg}</div>
                </div>
              </div>
            )}

            {forgotError && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#b91c1c', fontSize: 13 }}>
                {forgotError}
              </div>
            )}

            {!forgotMsg ? (
              <form onSubmit={handleForgotPassword}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Email or Mobile Number</label>
                  <input
                    type="text"
                    value={forgotLogin}
                    onChange={e => setForgotLogin(e.target.value)}
                    placeholder="Enter your registered email or mobile"
                    required
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    style={{
                      flex: 1, padding: '13px 0', borderRadius: 12,
                      border: '1px solid #e2e8f0', background: '#ffffff',
                      color: '#64748b', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >Cancel</button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    style={{
                      flex: 2, padding: '13px 0', borderRadius: 12, border: 'none',
                      background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                      color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(99,102,241,0.3)',
                      transition: 'all 0.3s', opacity: forgotLoading ? 0.7 : 1,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                    }}
                  >
                    {forgotLoading ? (
                      'Sending...'
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                        Send Reset Link
                      </>
                    )}
                  </button>
                </div>

                <p style={{ color: '#94a3b8', fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
                  💡 The reset link will be sent to your registered WhatsApp number and is valid for 30 minutes.
                </p>
              </form>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ padding: '16px 20px', borderRadius: 12, background: '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                    <span style={{ color: '#15803d', fontWeight: 700, fontSize: 14 }}>Check your WhatsApp!</span>
                  </div>
                  <p style={{ color: '#166534', fontSize: 12, lineHeight: 1.5, margin: 0 }}>
                    Open the reset link in WhatsApp to set a new password.
                  </p>
                </div>
                <button
                  onClick={() => setShowForgot(false)}
                  style={{
                    padding: '12px 32px', borderRadius: 12, border: 'none',
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(99,102,241,0.3)',
                  }}
                >Back to Login</button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
