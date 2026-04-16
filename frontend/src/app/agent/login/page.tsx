'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';

export default function AgentLoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
          <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', marginBottom: 32 }}>Login to manage your students & earnings</p>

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
                style={{
                  width: '100%', padding: '14px 16px', borderRadius: 12,
                  background: '#f8fafc', border: '1px solid #cbd5e1',
                  color: '#1e293b', fontSize: 14, outline: 'none', transition: 'border 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                style={{
                  width: '100%', padding: '14px 16px', borderRadius: 12,
                  background: '#f8fafc', border: '1px solid #cbd5e1',
                  color: '#1e293b', fontSize: 14, outline: 'none', transition: 'border 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#cbd5e1'}
              />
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
            <span style={{ color: '#64748b', fontSize: 13 }}>Don't have an account? </span>
            <Link href="/agent/register" style={{ color: '#6366f1', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              Register as Campus Advisor
            </Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Link href="/" style={{ color: '#64748b', fontSize: 13, textDecoration: 'none' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
