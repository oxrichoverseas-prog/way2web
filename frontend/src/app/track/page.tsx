'use client';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';

const statusSteps = [
  { key: 'pending_payment', label: 'Submitted', icon: '📝', desc: 'Application received' },
  { key: 'paid', label: 'Payment Done', icon: '💳', desc: 'Payment verified' },
  { key: 'in_progress', label: 'Processing', icon: '⚙️', desc: 'Applications being sent to universities' },
  { key: 'contacted', label: 'Contacted', icon: '📞', desc: 'University has been contacted' },
  { key: 'completed', label: 'Completed', icon: '✅', desc: 'Admission process complete' },
];

const statusOrder = ['pending_payment', 'paid', 'in_progress', 'contacted', 'completed'];

export default function TrackPage() {
  const [trackingId, setTrackingId] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async () => {
    if (!trackingId.trim()) { setError('Please enter your tracking ID'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/master-applications/track/${trackingId.trim().toUpperCase()}`);
      const data = await res.json();
      if (data.success) { setResult(data.data); }
      else { setError(data.message || 'Application not found.'); }
    } catch { setError('Network error. Please try again.'); }
    setLoading(false);
  };

  const getStatusIndex = (status: string) => {
    if (status === 'rejected') return -1;
    return statusOrder.indexOf(status);
  };

  return (
    <>
      <Navbar />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary, #f8fafc)', paddingTop: 90, paddingBottom: 60 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #0c1426 0%, #1a2744 40%, #1D5D9B 100%)',
          padding: '48px 24px 56px', textAlign: 'center', marginBottom: 40,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(29,93,155,0.15)', filter: 'blur(60px)' }} />
          <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '0 auto' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginBottom: 12 }}>Track Your Application</h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>
              Enter your tracking ID to check the real-time status of your application
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 20px' }}>
          {/* Search Box */}
          <div style={{
            background: 'var(--bg-card, #fff)', borderRadius: 20, padding: '32px 28px',
            border: '1px solid var(--border-subtle, #e5e7eb)', boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
            marginBottom: 28,
          }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--text-primary, #111)', marginBottom: 10 }}>
              Enter Tracking ID
            </label>
            <div className="track-layout" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input
                value={trackingId} onChange={e => setTrackingId(e.target.value.toUpperCase())}
                onKeyDown={e => { if (e.key === 'Enter') handleTrack(); }}
                placeholder="e.g. W2V26ABC123"
                style={{
                  flex: 1, padding: '14px 18px', borderRadius: 14, fontSize: 16, fontWeight: 700,
                  border: '2px solid var(--border-subtle, #d1d5db)', background: 'var(--bg-secondary, #f9fafb)',
                  color: 'var(--text-primary, #111)', outline: 'none', letterSpacing: 2,
                  textTransform: 'uppercase', transition: 'border-color 0.2s',
                }}
              />
              <button onClick={handleTrack} disabled={loading} style={{
                padding: '14px 32px', borderRadius: 14, border: 'none',
                background: loading ? '#9ca3af' : 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
                color: '#fff', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(29,93,155,0.3)', transition: 'all 0.2s', whiteSpace: 'nowrap',
              }}>
                {loading ? '⏳ Searching...' : '🔍 Track'}
              </button>
            </div>

            {error && (
              <div style={{
                marginTop: 16, padding: '14px 18px', borderRadius: 14, fontSize: 14,
                background: 'rgba(239,68,68,0.06)', color: '#ef4444',
                border: '1px solid rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', gap: 8,
              }}>
                ⚠️ {error}
              </div>
            )}
          </div>

          {/* Result */}
          {result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Application Info Card */}
              <div style={{
                background: 'var(--bg-card, #fff)', borderRadius: 20, padding: '28px',
                border: '1px solid var(--border-subtle, #e5e7eb)', boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted, #6b7280)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Applicant</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary, #111)' }}>{result.full_name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted, #6b7280)', marginTop: 4 }}>{result.email}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted, #6b7280)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Tracking ID</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#1D5D9B', letterSpacing: 2 }}>{result.tracking_id}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted, #6b7280)', marginTop: 4 }}>App: {result.application_number}</div>
                  </div>
                </div>

                {/* Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 16 }}>
                  {[
                    { label: 'University 1', value: result.university_1 },
                    { label: 'University 2', value: result.university_2 },
                    { label: 'University 3', value: result.university_3 },
                    { label: 'Course', value: result.course_preference },
                    { label: 'Specialization', value: result.specialization },
                    { label: 'Admission Mode', value: result.admission_mode },
                  ].filter(d => d.value).map(d => (
                    <div key={d.label} style={{ padding: '12px 16px', borderRadius: 12, background: 'var(--bg-secondary, #f9fafb)', border: '1px solid var(--border-subtle, #e5e7eb)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted, #6b7280)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{d.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #111)' }}>{d.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 16, fontSize: 12, color: 'var(--text-muted, #6b7280)' }}>
                  <span>📅 Submitted: {new Date(result.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span>🔄 Updated: {new Date(result.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>

              {/* Status Timeline */}
              <div style={{
                background: 'var(--bg-card, #fff)', borderRadius: 20, padding: '28px',
                border: '1px solid var(--border-subtle, #e5e7eb)', boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
              }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                  📊 Application Status Timeline
                </h3>

                {result.status === 'rejected' ? (
                  <div style={{
                    padding: '20px', borderRadius: 14, background: 'rgba(239,68,68,0.06)',
                    border: '1px solid rgba(239,68,68,0.12)', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>❌</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#ef4444' }}>Application Rejected</div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted, #6b7280)', marginTop: 8 }}>
                      Please contact us via WhatsApp for more information.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {statusSteps.map((step, i) => {
                      const currentIdx = getStatusIndex(result.status);
                      const isCompleted = i <= currentIdx;
                      const isCurrent = i === currentIdx;
                      return (
                        <div key={step.key} style={{ display: 'flex', gap: 16 }}>
                          {/* Timeline line + dot */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 40 }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              background: isCompleted ? 'linear-gradient(135deg, #10b981, #059669)' : 'var(--bg-secondary, #f3f4f6)',
                              border: isCurrent ? '3px solid #10b981' : isCompleted ? 'none' : '2px solid var(--border-subtle, #d1d5db)',
                              fontSize: 16, color: isCompleted ? '#fff' : 'var(--text-muted, #9ca3af)',
                              boxShadow: isCurrent ? '0 0 0 4px rgba(16,185,129,0.15)' : 'none',
                              transition: 'all 0.3s',
                            }}>
                              {isCompleted ? '✓' : step.icon}
                            </div>
                            {i < statusSteps.length - 1 && (
                              <div style={{
                                width: 3, height: 40, borderRadius: 2,
                                background: isCompleted && i < currentIdx ? '#10b981' : 'var(--border-subtle, #e5e7eb)',
                                transition: 'background 0.3s',
                              }} />
                            )}
                          </div>
                          {/* Content */}
                          <div style={{ paddingBottom: i < statusSteps.length - 1 ? 20 : 0, paddingTop: 6 }}>
                            <div style={{
                              fontSize: 15, fontWeight: 700,
                              color: isCompleted ? 'var(--text-primary, #111)' : 'var(--text-muted, #9ca3af)',
                            }}>
                              {step.label}
                              {isCurrent && (
                                <span style={{
                                  marginLeft: 10, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                                  background: 'rgba(16,185,129,0.1)', color: '#10b981', textTransform: 'uppercase', letterSpacing: 0.5,
                                  animation: 'pulse 2s infinite',
                                }}>
                                  Current
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted, #9ca3af)', marginTop: 2 }}>{step.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* WhatsApp CTA */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(37,211,102,0.06), rgba(18,140,126,0.04))',
                borderRadius: 20, padding: '24px 28px', border: '1px solid rgba(37,211,102,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
              }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary, #111)', marginBottom: 4 }}>Need Help?</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted, #6b7280)' }}>Send us a WhatsApp message with your tracking ID for assistance</div>
                </div>
                <a href={`https://wa.me/919999999999?text=Hi%2C%20my%20tracking%20ID%20is%20${result.tracking_id}`} target="_blank" rel="noopener noreferrer"
                  style={{
                    padding: '12px 24px', background: 'linear-gradient(135deg, #25d366, #128c7e)',
                    color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700,
                    textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8,
                    boxShadow: '0 4px 12px rgba(37,211,102,0.3)',
                  }}>
                  💬 WhatsApp Us
                </a>
              </div>
            </div>
          )}

          {/* No result yet */}
          {!result && !error && !loading && (
            <div style={{
              background: 'var(--bg-card, #fff)', borderRadius: 20, padding: '48px 28px',
              border: '1px solid var(--border-subtle, #e5e7eb)', textAlign: 'center',
            }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary, #111)', marginBottom: 8 }}>Enter your Tracking ID above</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted, #6b7280)', maxWidth: 400, margin: '0 auto', lineHeight: 1.7 }}>
                Your tracking ID was provided after completing your application and payment. Check your email or WhatsApp for the ID.
              </p>
              <div style={{ marginTop: 24 }}>
                <Link href="/apply" style={{
                  padding: '12px 28px', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
                  color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700,
                  textDecoration: 'none', boxShadow: '0 4px 16px rgba(29,93,155,0.3)',
                }}>
                  Apply Now →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </>
  );
}
