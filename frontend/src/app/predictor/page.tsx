'use client';
import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function PredictorPage() {
  const [step, setStep] = useState(1); // 1=basic, 2=academic, 3=preferences, 4=otp, 5=results
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [results, setResults] = useState<any>(null);

  const [form, setForm] = useState({
    full_name: '', mobile_number: '', email: '', state: '', city: '',
    tenth_percentage: '', twelfth_percentage: '',
    entrance_exam: '', other_entrance_exam: '', entrance_rank: '', entrance_score: '',
    preferred_course: '', budget_min: '', budget_max: '',
    preferred_location: '', college_type: 'any',
  });

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  // ===== OTP =====
  const sendOtp = async () => {
    if (!form.mobile_number || form.mobile_number.length < 10) { setMsg('❌ Enter a valid mobile number.'); return; }
    setLoading(true); setMsg('');
    try {
      const res = await fetch(`${API}/predictor/send-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile_number: form.mobile_number })
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setDemoOtp(data.demo_otp || '');
        setMsg('✅ OTP sent to your mobile!');
      } else setMsg(`❌ ${data.message}`);
    } catch { setMsg('❌ Network error.'); }
    setLoading(false);
  };

  const verifyOtp = async () => {
    if (!otp || otp.length !== 6) { setMsg('❌ Enter 6-digit OTP.'); return; }
    setLoading(true); setMsg('');
    try {
      const res = await fetch(`${API}/predictor/verify-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile_number: form.mobile_number, otp })
      });
      const data = await res.json();
      if (data.success) {
        setOtpVerified(true);
        setMsg('✅ Verified! Finding your best colleges...');
        // Auto-predict after OTP verification
        await predict();
      } else setMsg(`❌ ${data.message}`);
    } catch { setMsg('❌ Network error.'); }
    setLoading(false);
  };

  // ===== PREDICT =====
  const predict = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/predictor/predict`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
        setStep(3);
      } else setMsg(`❌ ${data.message}`);
    } catch { setMsg('❌ Network error.'); }
    setLoading(false);
  };

  const canGoNext = () => {
    if (step === 1) return form.full_name && form.mobile_number;
    return true;
  };

  const nextStep = () => {
    if (!canGoNext()) { setMsg('❌ Please fill required fields.'); return; }
    setMsg('');
    setStep(s => Math.min(s + 1, 2));
  };

  const chanceIcon = (c: string) => c === 'High' ? '✅' : c === 'Medium' ? '⚠️' : '❌';

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '13px 16px', borderRadius: 12,
    border: '1px solid #cbd5e1', background: '#f8fafc',
    color: '#1e293b', fontSize: 14, outline: 'none', transition: 'all 0.3s',
    boxSizing: 'border-box',
  };
  const labelStyle: React.CSSProperties = {
    color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6
  };
  const cardStyle: React.CSSProperties = {
    background: '#ffffff', border: '1px solid #e2e8f0',
    borderRadius: 16, padding: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />

      {/* Hero */}
      <div style={{ paddingTop: 100, paddingBottom: 40, textAlign: 'center', maxWidth: 700, margin: '0 auto', padding: '100px 20px 40px' }}>
        <div style={{ display: 'inline-flex', padding: '6px 16px', borderRadius: 20, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', fontSize: 13, fontWeight: 600, marginBottom: 20 }}>
          🧠 AI Powered College Predictor
        </div>
        <h1 style={{ color: '#1e293b', fontSize: 'clamp(28px, 5vw, 42px)', fontWeight: 900, lineHeight: 1.2, marginBottom: 16 }}>
          Find Your <span style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Best College</span>
        </h1>
        <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, maxWidth: 500, margin: '0 auto' }}>
          Enter your academic details and preferences — our AI engine will find the top universities matched for you.
        </p>
      </div>

      {/* Progress Bar */}
      {step < 3 && (
        <div style={{ maxWidth: 600, margin: '0 auto 32px', padding: '0 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            {['Basic Data & Academics', 'Preferences & Verify'].map((s, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700, transition: 'all 0.3s',
                  background: step > i + 1 ? 'linear-gradient(135deg, #10b981, #059669)' : step === i + 1 ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#e2e8f0',
                  color: step >= i + 1 ? '#fff' : '#64748b',
                  border: step === i + 1 ? '2px solid rgba(99,102,241,0.5)' : '2px solid transparent',
                  boxShadow: step === i + 1 ? '0 0 20px rgba(99,102,241,0.3)' : 'none',
                }}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span style={{ color: step >= i + 1 ? '#1e293b' : '#64748b', fontSize: 11, fontWeight: 600, textAlign: 'center' }}>{s}</span>
              </div>
            ))}
          </div>
          <div style={{ height: 3, background: '#e2e8f0', borderRadius: 4 }}>
            <div style={{ height: '100%', borderRadius: 4, transition: 'width 0.5s ease', width: `${((step - 1) / 1) * 100}%`, background: 'linear-gradient(90deg, #6366f1, #a855f7)' }} />
          </div>
        </div>
      )}

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 20px 60px' }}>
        {msg && (
          <div style={{
            padding: '12px 18px', borderRadius: 12, marginBottom: 20, fontSize: 13, fontWeight: 500,
            background: msg.startsWith('✅') ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
            color: msg.startsWith('✅') ? '#34d399' : '#fb7185',
            border: `1px solid ${msg.startsWith('✅') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
          }}>{msg}</div>
        )}

        {/* ===== STEP 1: Basic Info & Academics ===== */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={cardStyle}>
            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 4 }}>📋 Basic Information</h2>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 24 }}>Tell us about yourself</p>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Your full name" style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
              </div>
              <div>
                <label style={labelStyle}>Mobile Number *</label>
                <input value={form.mobile_number} onChange={e => set('mobile_number', e.target.value)} placeholder="10-digit mobile" style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
              </div>
              <div>
                <label style={labelStyle}>Email (Optional)</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>State</label>
                  <input value={form.state} onChange={e => set('state', e.target.value)} placeholder="e.g. Telangana" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                <div>
                  <label style={labelStyle}>City</label>
                  <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="e.g. Hyderabad" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
              </div>
            </div>
          </div>

            {/* ===== Academic Info ===== */}
            <div style={cardStyle}>
            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 4 }}>🎓 Academic Details</h2>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 24 }}>Your scores help us match better colleges</p>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>10th Percentage</label>
                  <input type="number" value={form.tenth_percentage} onChange={e => set('tenth_percentage', e.target.value)} placeholder="e.g. 85" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                <div>
                  <label style={labelStyle}>12th / Diploma %</label>
                  <input type="number" value={form.twelfth_percentage} onChange={e => set('twelfth_percentage', e.target.value)} placeholder="e.g. 78" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Entrance Exam</label>
                <select value={form.entrance_exam} onChange={e => set('entrance_exam', e.target.value)} style={{ ...inputStyle, appearance: 'auto' as any }}>
                  <option value="" style={{ background: '#fff', color: '#1e293b' }}>Select exam (optional)</option>
                  <option value="EAMCET" style={{ background: '#fff', color: '#1e293b' }}>EAMCET</option>
                  <option value="JEE" style={{ background: '#fff', color: '#1e293b' }}>JEE Main</option>
                  <option value="JEE_ADV" style={{ background: '#fff', color: '#1e293b' }}>JEE Advanced</option>
                  <option value="NEET" style={{ background: '#fff', color: '#1e293b' }}>NEET</option>
                  <option value="CAT" style={{ background: '#fff', color: '#1e293b' }}>CAT</option>
                  <option value="MAT" style={{ background: '#fff', color: '#1e293b' }}>MAT</option>
                  <option value="GATE" style={{ background: '#fff', color: '#1e293b' }}>GATE</option>
                  <option value="CLAT" style={{ background: '#fff', color: '#1e293b' }}>CLAT</option>
                  <option value="OTHER" style={{ background: '#fff', color: '#1e293b' }}>Other</option>
                </select>
              </div>
              {form.entrance_exam === 'OTHER' && (
                <div>
                  <label style={labelStyle}>Other Exam Name</label>
                  <input value={form.other_entrance_exam} onChange={e => set('other_entrance_exam', e.target.value)} placeholder="Enter exam name" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Rank</label>
                  <input type="number" value={form.entrance_rank} onChange={e => set('entrance_rank', e.target.value)} placeholder="e.g. 15000" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                <div>
                  <label style={labelStyle}>Score</label>
                  <input type="number" value={form.entrance_score} onChange={e => set('entrance_score', e.target.value)} placeholder="e.g. 250" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
              </div>
            </div>
          </div>
          </div>
        )}

        {/* ===== STEP 2: Preferences & Verify ===== */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={cardStyle}>
            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 4 }}>⚙️ Your Preferences</h2>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 24 }}>Help us narrow down the best options</p>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Preferred Course</label>
                <select value={form.preferred_course} onChange={e => set('preferred_course', e.target.value)} style={{ ...inputStyle, appearance: 'auto' as any }}>
                  <option value="" style={{ background: '#fff', color: '#1e293b' }}>Any course</option>
                  <option value="B.Tech" style={{ background: '#fff', color: '#1e293b' }}>B.Tech / Engineering</option>
                  <option value="MBA" style={{ background: '#fff', color: '#1e293b' }}>MBA</option>
                  <option value="BBA" style={{ background: '#fff', color: '#1e293b' }}>BBA</option>
                  <option value="B.Com" style={{ background: '#fff', color: '#1e293b' }}>B.Com</option>
                  <option value="BCA" style={{ background: '#fff', color: '#1e293b' }}>BCA</option>
                  <option value="MCA" style={{ background: '#fff', color: '#1e293b' }}>MCA</option>
                  <option value="Data Science" style={{ background: '#fff', color: '#1e293b' }}>Data Science</option>
                  <option value="Computer Science" style={{ background: '#fff', color: '#1e293b' }}>Computer Science</option>
                  <option value="Mechanical" style={{ background: '#fff', color: '#1e293b' }}>Mechanical Engineering</option>
                  <option value="MBBS" style={{ background: '#fff', color: '#1e293b' }}>MBBS / Medicine</option>
                  <option value="Law" style={{ background: '#fff', color: '#1e293b' }}>Law</option>
                  <option value="Design" style={{ background: '#fff', color: '#1e293b' }}>Design</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Budget Min (₹)</label>
                  <input type="number" value={form.budget_min} onChange={e => set('budget_min', e.target.value)} placeholder="e.g. 50000" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                <div>
                  <label style={labelStyle}>Budget Max (₹)</label>
                  <input type="number" value={form.budget_max} onChange={e => set('budget_max', e.target.value)} placeholder="e.g. 500000" style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Preferred Location</label>
                <input value={form.preferred_location} onChange={e => set('preferred_location', e.target.value)} placeholder="State, City or Country" style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
              </div>
              <div>
                <label style={labelStyle}>College Type</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[{ v: 'any', l: '🏫 Any' }, { v: 'private', l: '🏢 Private' }, { v: 'public', l: '🏛️ Government' }].map(t => (
                    <button key={t.v} onClick={() => set('college_type', t.v)} style={{
                      flex: 1, padding: '11px 0', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                      background: form.college_type === t.v ? 'rgba(99,102,241,0.2)' : '#f1f5f9',
                      border: form.college_type === t.v ? '1px solid rgba(99,102,241,0.4)' : '1px solid #cbd5e1',
                      color: form.college_type === t.v ? '#6366f1' : '#475569',
                    }}>{t.l}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>

            {/* ===== OTP Verification ===== */}
            <div style={cardStyle}>
            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 4 }}>🔐 Verify Your Mobile</h2>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 24 }}>OTP verification is required to view your personalized results</p>

            <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div style={{ color: '#475569', fontSize: 12, fontWeight: 600 }}>Mobile Number</div>
              <div style={{ color: '#1e293b', fontSize: 18, fontWeight: 700 }}>📱 {form.mobile_number}</div>
            </div>

            {!otpSent ? (
              <button onClick={sendOtp} disabled={loading} style={{
                width: '100%', padding: '14px', borderRadius: 12, border: 'none',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
                fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 24px rgba(99,102,241,0.4)', transition: 'all 0.3s',
              }}>{loading ? '⏳ Sending...' : '📲 Send OTP'}</button>
            ) : !otpVerified ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {demoOtp && (
                  <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: '10px 14px', color: '#fbbf24', fontSize: 12, fontWeight: 600 }}>
                    🛠️ Demo OTP: <span style={{ fontSize: 18, letterSpacing: 4 }}>{demoOtp}</span> (Remove in production)
                  </div>
                )}
                <div>
                  <label style={labelStyle}>Enter 6-digit OTP</label>
                  <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="______" maxLength={6}
                    style={{ ...inputStyle, fontSize: 24, textAlign: 'center', letterSpacing: 12, fontWeight: 800 }}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                <button onClick={verifyOtp} disabled={loading || otp.length !== 6} style={{
                  width: '100%', padding: '14px', borderRadius: 12, border: 'none',
                  background: otp.length === 6 ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.1)',
                  color: '#fff', fontSize: 15, fontWeight: 700,
                  cursor: loading || otp.length !== 6 ? 'not-allowed' : 'pointer',
                  boxShadow: otp.length === 6 ? '0 4px 24px rgba(16,185,129,0.4)' : 'none',
                  transition: 'all 0.3s',
                }}>{loading ? '⏳ Verifying...' : '✅ Verify & Find Colleges'}</button>
                <button onClick={sendOtp} disabled={loading} style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
                  Resend OTP
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#34d399', fontSize: 16, fontWeight: 700 }}>✅ Verified! Loading results...</div>
            )}
          </div>
          </div>
        )}

        {/* ===== Navigation Buttons ===== */}
        {step < 2 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, gap: 12 }}>
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} style={{
                padding: '13px 28px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#f1f5f9',
                color: '#475569', fontSize: 14, fontWeight: 600, cursor: 'pointer',
              }}>← Back</button>
            ) : <div />}
            <button onClick={nextStep} disabled={!canGoNext()} style={{
              padding: '13px 32px', borderRadius: 12, border: 'none',
              background: canGoNext() ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.1)',
              color: '#fff', fontSize: 14, fontWeight: 700, cursor: canGoNext() ? 'pointer' : 'not-allowed',
              boxShadow: canGoNext() ? '0 4px 20px rgba(99,102,241,0.4)' : 'none', transition: 'all 0.3s',
            }}>Next →</button>
          </div>
        )}
      </div>

      {/* ===== STEP 3: RESULTS ===== */}
      {step === 3 && results && (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 20px 80px' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ color: '#1e293b', fontSize: 'clamp(22px, 4vw, 32px)', fontWeight: 900, marginBottom: 8 }}>
              🎓 Best Colleges for <span style={{ color: '#6366f1' }}>{results.student?.full_name}</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: 14 }}>
              Found <span style={{ color: '#6366f1', fontWeight: 700 }}>{results.total_matched}</span> matching universities • Showing top {results.results?.length}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {results.results?.map((r: any, idx: number) => (
              <div key={r.university_id} style={{
                ...cardStyle, padding: 0, overflow: 'hidden',
                borderLeft: `4px solid ${r.chanceColor}`,
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  {/* Rank */}
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: idx < 3 ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#f1f5f9',
                    color: idx < 3 ? '#fff' : '#475569', fontSize: idx < 3 ? 18 : 14, fontWeight: 800, flexShrink: 0,
                  }}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <h3 style={{ color: '#1e293b', fontSize: 17, fontWeight: 800, marginBottom: 4 }}>{r.name}</h3>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: '#94a3b8' }}>
                      <span>📍 {r.city}{r.state ? `, ${r.state}` : ''}, {r.country}</span>
                      {r.ranking && <span>🏆 Rank #{r.ranking}</span>}
                      <span>🏫 {r.type || 'Private'}</span>
                    </div>
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', fontSize: 11, fontWeight: 600 }}>
                        💰 {r.fee_currency} {Number(r.fee_min).toLocaleString()} - {Number(r.fee_max).toLocaleString()}
                      </span>
                      {r.scholarships && <span style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(16,185,129,0.12)', color: '#34d399', fontSize: 11, fontWeight: 600 }}>🎁 Scholarships</span>}
                      {r.courses?.length > 0 && <span style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(245,158,11,0.12)', color: '#fbbf24', fontSize: 11, fontWeight: 600 }}>📚 {r.courses.length} course(s)</span>}
                    </div>
                  </div>

                  {/* Chance Badge */}
                  <div style={{ textAlign: 'center', flexShrink: 0, minWidth: 100 }}>
                    <div style={{
                      padding: '8px 16px', borderRadius: 10,
                      background: `${r.chanceColor}15`, border: `1px solid ${r.chanceColor}30`,
                      color: r.chanceColor, fontSize: 13, fontWeight: 800,
                    }}>
                      {chanceIcon(r.admissionChance)} {r.admissionChance}
                    </div>
                    <div style={{ color: '#64748b', fontSize: 11, marginTop: 4 }}>{r.matchPercentage}% match</div>
                  </div>
                </div>

                {/* Score Factors */}
                <div style={{ padding: '0 24px 16px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {r.factors?.map((f: any, fi: number) => (
                    <span key={fi} style={{
                      padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600,
                      background: f.score > 15 ? 'rgba(16,185,129,0.1)' : f.score > 8 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                      color: f.score > 15 ? '#34d399' : f.score > 8 ? '#fbbf24' : '#fb7185',
                    }}>{f.factor}: {f.detail}</span>
                  ))}
                </div>

                {/* CTA */}
                <div style={{ padding: '12px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link href="/apply" style={{
                    padding: '8px 20px', borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    color: '#fff', fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.2s',
                  }}>📝 Apply Now</Link>
                  <button onClick={() => { /* TODO: implement */ }} style={{
                    padding: '8px 20px', borderRadius: 8, border: '1px solid #cbd5e1',
                    background: '#f1f5f9', color: '#475569', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  }}>📞 Talk to Expert</button>
                  <button onClick={() => { /* TODO: implement */ }} style={{
                    padding: '8px 20px', borderRadius: 8, border: '1px solid #cbd5e1',
                    background: '#f1f5f9', color: '#475569', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  }}>❤️ Save</button>
                </div>
              </div>
            ))}

            {results.results?.length === 0 && (
              <div style={{ ...cardStyle, textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                <div style={{ color: '#1e293b', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No matching colleges found</div>
                <div style={{ color: '#64748b', fontSize: 14 }}>Try adjusting your preferences or budget range.</div>
                <button onClick={() => setStep(2)} style={{
                  marginTop: 20, padding: '12px 28px', borderRadius: 12, border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
                  fontSize: 14, fontWeight: 700, cursor: 'pointer',
                }}>← Modify Preferences</button>
              </div>
            )}
          </div>

          {/* Try Again */}
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <button onClick={() => { setStep(1); setResults(null); setOtpSent(false); setOtpVerified(false); setOtp(''); setMsg(''); }}
              style={{ padding: '12px 28px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              🔄 Try Again with Different Details
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '40px 20px', borderTop: '1px solid #e2e8f0' }}>
        <p style={{ color: '#475569', fontSize: 12 }}>🧠 AI University Predictor by Way2Vidyalaya — Powered by intelligent matching algorithms</p>
      </div>
    </div>
  );
}
