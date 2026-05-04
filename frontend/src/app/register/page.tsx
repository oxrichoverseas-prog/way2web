'use client';
import Navbar from '@/components/layout/Navbar';
import Link from 'next/link';
import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function RegisterForm() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', phone: '', interested_courses: '', city: '', state: '', country: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isDark = false;
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, referred_by_agent_id: searchParams.get('ref') }),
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
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  // Theme-aware colors
  const bg = isDark ? '#050816' : '#f0f2fc';
  const cardBg = isDark
    ? 'linear-gradient(145deg, rgba(12,15,55,0.85), rgba(10,15,46,0.7))'
    : 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(248,249,255,0.9))';
  const cardBorder = isDark ? 'rgba(29,93,155,0.12)' : 'rgba(29,93,155,0.1)';
  const cardShadow = isDark
    ? '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
    : '0 20px 60px rgba(29,93,155,0.1), inset 0 1px 0 rgba(255,255,255,0.8)';
  const textPrimary = isDark ? '#eef0ff' : '#0c0e24';
  const textSecondary = isDark ? '#c0c6e8' : '#2a2e58';
  const textMuted = isDark ? '#7e86bf' : '#585e93';
  const textFaint = isDark ? '#535c99' : '#858bb8';
  const inputBg = isDark ? 'rgba(12,15,45,0.85)' : '#eef1fb';
  const inputBorder = isDark ? 'rgba(29,93,155,0.15)' : '#d4d9f0';
  const errorBg = isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)';
  const errorBorder = isDark ? 'rgba(239,68,68,0.2)' : 'rgba(239,68,68,0.15)';
  const errorColor = isDark ? '#fb7185' : '#dc2626';
  const linkColor = isDark ? '#5A95CB' : '#1D5D9B';
  const linkHover = isDark ? '#3A7BB6' : '#14426E';
  const checkboxBorder = isDark ? '#535c99' : '#b0b8d9';

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    background: inputBg, border: `1px solid ${inputBorder}`,
    color: textPrimary, fontSize: 14, outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  };

  return (
    <main style={{ minHeight: '100vh', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', transition: 'background 0.4s' }}>
      <Navbar />

      {/* Animated blobs */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{
          position: 'absolute', top: -100, right: -50, width: 500, height: 500,
          background: isDark ? 'rgba(29,93,155,0.08)' : 'rgba(29,93,155,0.06)',
          borderRadius: '50%', filter: 'blur(150px)',
          animation: 'float-blob 8s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: -100, left: -50, width: 500, height: 500,
          background: isDark ? 'rgba(6,182,212,0.06)' : 'rgba(6,182,212,0.04)',
          borderRadius: '50%', filter: 'blur(150px)',
          animation: 'float-blob 10s ease-in-out infinite reverse',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 400, height: 400,
          background: isDark ? 'rgba(58,123,182,0.05)' : 'rgba(58,123,182,0.03)',
          borderRadius: '50%', filter: 'blur(180px)',
          animation: 'float-blob 12s ease-in-out infinite',
        }} />
      </div>

      <div style={{ position: 'relative', width: '100%', maxWidth: 460, margin: '88px 16px 40px', zIndex: 1 }}>
        <div style={{
          background: cardBg, border: `1px solid ${isDark ? 'rgba(29,93,155,0.12)' : 'rgba(29,93,155,0.1)'}`,
          borderRadius: 24, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
          boxShadow: cardShadow, padding: '36px 40px',
          transition: 'all 0.3s',
        }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              margin: '0 auto 24px', display: 'flex', justifyContent: 'center'
            }}>
              <img src="/images/logo.png" alt="Way2Vidyalaya Logo" style={{ width: 160, height: 'auto' }} />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: textPrimary, marginBottom: 6, letterSpacing: -0.5 }}>
              Create Account
            </h1>
            <p style={{ color: textMuted, fontSize: 14 }}>Start your journey to world-class education</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginBottom: 20, padding: '12px 16px', borderRadius: 12,
              background: errorBg, border: `1px solid ${errorBorder}`,
              color: errorColor, fontSize: 13, fontWeight: 500,
            }}>{error}</div>
          )}

          <form onSubmit={handleRegister}>
            {/* Name Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>First Name</label>
                <input type="text" value={form.first_name} onChange={(e) => updateForm('first_name', e.target.value)}
                  placeholder="John" style={inputStyle} required
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
              </div>
              <div>
                <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Last Name</label>
                <input type="text" value={form.last_name} onChange={(e) => updateForm('last_name', e.target.value)}
                  placeholder="Doe" style={inputStyle} required
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Email</label>
              <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)}
                placeholder="you@example.com" style={inputStyle} required
                onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
            </div>

            {/* Interested Courses */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Interested Courses</label>
              <select value={form.interested_courses} onChange={(e) => updateForm('interested_courses', e.target.value)}
                style={inputStyle} required
                onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }}>
                <option value="" disabled>Select interested courses</option>
                <option value="BE/Btech">BE/Btech</option>
                <option value="BBa/MBA">BBa/MBA</option>
                <option value="Bipc related courses">Bipc related courses</option>
              </select>
            </div>

            {/* Phone */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)}
                placeholder="9100040866" style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
            </div>

            {/* Address - City, State, Country */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Full Address</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <input type="text" value={form.city} onChange={(e) => updateForm('city', e.target.value)}
                  placeholder="City" style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
                <input type="text" value={form.state} onChange={(e) => updateForm('state', e.target.value)}
                  placeholder="State" style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
                <input type="text" value={form.country} onChange={(e) => updateForm('country', e.target.value)}
                  placeholder="Country" style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ color: textSecondary, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Password</label>
              <input type="password" value={form.password} onChange={(e) => updateForm('password', e.target.value)}
                placeholder="Minimum 8 characters" style={inputStyle} required minLength={8}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(29,93,155,0.12)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
            </div>

            {/* Terms */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20 }}>
              <input type="checkbox" required style={{
                width: 18, height: 18, borderRadius: 5,
                border: `2px solid ${checkboxBorder}`,
                background: 'transparent', cursor: 'pointer', marginTop: 2,
                accentColor: '#1D5D9B',
              }} />
              <span style={{ color: textMuted, fontSize: 13, lineHeight: 1.5 }}>
                I agree to the{' '}
                <Link href="#" style={{ color: linkColor, textDecoration: 'none', fontWeight: 500 }}
                  onMouseEnter={e => e.currentTarget.style.color = linkHover}
                  onMouseLeave={e => e.currentTarget.style.color = linkColor}>Terms</Link>{' '}
                and{' '}
                <Link href="#" style={{ color: linkColor, textDecoration: 'none', fontWeight: 500 }}
                  onMouseEnter={e => e.currentTarget.style.color = linkHover}
                  onMouseLeave={e => e.currentTarget.style.color = linkColor}>Privacy Policy</Link>
              </span>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
              color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(29,93,155,0.3)',
              transition: 'all 0.3s', opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(29,93,155,0.4)'; }}}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(29,93,155,0.3)'; }}
            >
              {loading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M12 2v4m0 12v4m-8-10H4m16 0h-4m-1.5-6.5L13 7m-2 10l-1.5 1.5M7 7L5.5 5.5M17 17l1.5 1.5" />
                  </svg>
                  Creating Account...
                </>
              ) : 'Create Account'}
            </button>
          </form>

          {/* Footer */}
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <span style={{ color: textMuted, fontSize: 14 }}>Already have an account? </span>
            <Link href="/login" style={{ color: linkColor, textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
              onMouseEnter={e => e.currentTarget.style.color = linkHover}
              onMouseLeave={e => e.currentTarget.style.color = linkColor}>Sign in</Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float-blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.95); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
