'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid reset link. No token found.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/agent-auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Failed to reset password.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setLoading(false);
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
              <span style={{ color: '#fff', fontSize: 24 }}>🔐</span>
            </div>
            <span style={{ color: '#1e293b', fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Reset Password</span>
          </div>
          <p style={{ color: '#64748b', fontSize: 14 }}>Way2Vidyalaya Campus Advisor</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(0,0,0,0.05)',
          borderRadius: 20,
          padding: '40px 32px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.05)',
        }}>
          {!token ? (
            /* No token */
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: 18, background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 32 }}>⚠️</div>
              <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Invalid Reset Link</h2>
              <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
                This password reset link is invalid or missing a token. Please request a new reset link from the login page.
              </p>
              <Link href="/agent/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 12,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', textDecoration: 'none',
                fontSize: 14, fontWeight: 700, boxShadow: '0 4px 14px rgba(99,102,241,0.3)'
              }}>
                ← Back to Login
              </Link>
            </div>
          ) : success ? (
            /* Success */
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: 18, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 32 }}>✅</div>
              <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Password Reset Successful!</h2>
              <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
                Your password has been updated successfully. You can now login with your new password.
              </p>
              <Link href="/agent/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 12,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#fff', textDecoration: 'none',
                fontSize: 15, fontWeight: 700, boxShadow: '0 8px 25px rgba(99,102,241,0.3)',
                transition: 'all 0.3s'
              }}>
                Login to Dashboard →
              </Link>
            </div>
          ) : (
            /* Reset Form */
            <>
              <h1 style={{ color: '#1e293b', fontSize: 22, fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>Set New Password</h1>
              <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', marginBottom: 28, lineHeight: 1.5 }}>
                Enter your new password below. Make sure it&apos;s at least 6 characters long.
              </p>

              {error && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#b91c1c', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>⚠️</span> {error}
                </div>
              )}

              <form onSubmit={handleReset}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>New Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter new password (min 6 chars)"
                    required
                    minLength={6}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                  />
                  {password && (
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#e2e8f0', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', borderRadius: 2, transition: 'width 0.3s, background 0.3s',
                          width: password.length < 6 ? '33%' : password.length < 10 ? '66%' : '100%',
                          background: password.length < 6 ? '#ef4444' : password.length < 10 ? '#f59e0b' : '#10b981'
                        }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: password.length < 6 ? '#ef4444' : password.length < 10 ? '#f59e0b' : '#10b981' }}>
                        {password.length < 6 ? 'Weak' : password.length < 10 ? 'Good' : 'Strong'}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={{ color: '#475569', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    minLength={6}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <div style={{ marginTop: 6, fontSize: 12, color: '#ef4444', fontWeight: 500 }}>
                      ⚠ Passwords don&apos;t match
                    </div>
                  )}
                  {confirmPassword && password === confirmPassword && (
                    <div style={{ marginTop: 6, fontSize: 12, color: '#10b981', fontWeight: 500 }}>
                      ✓ Passwords match
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || password.length < 6 || password !== confirmPassword}
                  style={{
                    width: '100%', padding: '14px 0', borderRadius: 12, border: 'none',
                    background: (loading || password.length < 6 || password !== confirmPassword)
                      ? '#94a3b8'
                      : 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    color: '#fff', fontSize: 15, fontWeight: 700,
                    cursor: (loading || password.length < 6 || password !== confirmPassword) ? 'not-allowed' : 'pointer',
                    boxShadow: (loading || password.length < 6 || password !== confirmPassword)
                      ? 'none'
                      : '0 8px 25px rgba(99,102,241,0.3)',
                    transition: 'all 0.3s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  {loading ? 'Resetting...' : '🔑 Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Link href="/agent/login" style={{ color: '#64748b', fontSize: 13, textDecoration: 'none' }}>← Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

import { Suspense } from 'react';

export default function AgentResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

