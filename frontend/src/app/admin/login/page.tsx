'use client';
import { useState } from 'react';
import { adminApi } from '@/lib/adminApi';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.login(email, password);
      if (data.success) {
        localStorage.setItem('admin_token', data.data.token);
        localStorage.setItem('admin_user', JSON.stringify(data.data.admin));
        window.location.href = '/admin';
      } else {
        setError(data.message || 'Login failed');
      }
    } catch {
      setError('Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #e6f0fa 0%, #F8FAFB 50%, #edf0fb 100%)', fontFamily: "'Inter', sans-serif" }}>
      <div style={{ position: 'absolute', top: '20%', left: '15%', width: 300, height: 300, background: 'rgba(29,93,155,0.06)', borderRadius: '50%', filter: 'blur(120px)' }} />
      <div style={{ position: 'absolute', bottom: '15%', right: '15%', width: 350, height: 350, background: 'rgba(220,164,65,0.05)', borderRadius: '50%', filter: 'blur(120px)' }} />
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 400, background: 'rgba(58,123,182,0.04)', borderRadius: '50%', filter: 'blur(140px)' }} />
      <div style={{ width: '100%', maxWidth: 420, padding: 'clamp(24px, 6vw, 40px)', background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(29,93,155,0.1)', borderRadius: 20, backdropFilter: 'blur(20px)', position: 'relative', zIndex: 1, boxShadow: '0 8px 32px rgba(29,93,155,0.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <img src="/images/logo.png" alt="Way2Vidyalaya Logo" style={{ width: 56, height: 'auto' }} />
          </div>
          <h1 style={{ color: '#0c0e24', fontSize: 24, fontWeight: 800, margin: 0 }}>Admin Login</h1>
          <p style={{ color: '#585e93', fontSize: 14, marginTop: 8 }}>Way2Vidyalaya Admin Panel</p>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(225,29,72,0.06)', border: '1px solid rgba(225,29,72,0.12)', color: '#dc2626', fontSize: 13, marginBottom: 20 }}>{error}</div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', color: '#2a2e58', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email"
              style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid #d8dcf0', background: '#eef1fb', color: '#0c0e24', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
              onFocus={e => { e.target.style.borderColor = '#1D5D9B'; (e.target.style as any).boxShadow = '0 0 0 3px rgba(29,93,155,0.1)'; }}
              onBlur={e => { e.target.style.borderColor = '#d8dcf0'; (e.target.style as any).boxShadow = 'none'; }}
              required />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', color: '#2a2e58', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
              style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid #d8dcf0', background: '#eef1fb', color: '#0c0e24', fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }}
              onFocus={e => { e.target.style.borderColor = '#1D5D9B'; (e.target.style as any).boxShadow = '0 0 0 3px rgba(29,93,155,0.1)'; }}
              onBlur={e => { e.target.style.borderColor = '#d8dcf0'; (e.target.style as any).boxShadow = 'none'; }}
              required />
          </div>
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', fontSize: 15, fontWeight: 700, cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 4px 16px rgba(29,93,155,0.25)', transition: 'all 0.2s' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>


      </div>
    </div>
  );
}
