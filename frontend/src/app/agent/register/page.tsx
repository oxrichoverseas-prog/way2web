'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function AgentRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: '', mobile_number: '', email: '', password: '', confirm_password: '', city: '', experience: '' });
  const [idProof, setIdProof] = useState<File | null>(null);
  const [businessProof, setBusinessProof] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.'); return;
    }
    if (!idProof) {
      setError('Please upload your ID proof (Aadhar/PAN).'); return;
    }
    if (!businessProof) {
      setError('Please upload your Business Proof.'); return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('full_name', form.full_name);
      fd.append('mobile_number', form.mobile_number);
      fd.append('email', form.email);
      fd.append('password', form.password);
      fd.append('city', form.city);
      fd.append('experience', form.experience);
      fd.append('id_proof', idProof);
      fd.append('business_proof', businessProof);
      const res = await fetch(`${API_URL}/agent-auth/register`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setSuccess('Registration successful! Your account is pending admin approval. You will be notified once approved.');
        setForm({ full_name: '', mobile_number: '', email: '', password: '', confirm_password: '', city: '', experience: '' });
        setIdProof(null);
        setBusinessProof(null);
      } else {
        setError(data.message || 'Registration failed.');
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
      <div style={{ position: 'fixed', top: '10%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 520, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(16,185,129,0.2)' }}>
              <span style={{ color: '#fff', fontSize: 24 }}>🤝</span>
            </div>
            <span style={{ color: '#1e293b', fontSize: 22, fontWeight: 800 }}>Become a Campus Advisor</span>
          </div>
          <p style={{ color: '#64748b', fontSize: 14 }}>Join Way2Vidyalaya Partner Network</p>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(0,0,0,0.05)', borderRadius: 20,
          padding: '36px 28px', boxShadow: '0 25px 50px rgba(0,0,0,0.05)',
        }}>
          {success && (
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 12, padding: '14px 16px', marginBottom: 20, color: '#065f46', fontSize: 13 }}>
              ✅ {success}
            </div>
          )}
          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#991b1b', fontSize: 13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Full Name *</label>
                <input name="full_name" value={form.full_name} onChange={handleChange} placeholder="Full Name" required style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Mobile Number *</label>
                <input name="mobile_number" value={form.mobile_number} onChange={handleChange} placeholder="10-digit mobile" required style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Email Address *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" required style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>City / District *</label>
                <input name="city" value={form.city} onChange={handleChange} placeholder="Your city" required style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Experience (Optional)</label>
              <input name="experience" value={form.experience} onChange={handleChange} placeholder="e.g. 2 years" style={inputStyle} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Password *</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 chars" required style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Confirm Password *</label>
                <input name="confirm_password" type="password" value={form.confirm_password} onChange={handleChange} placeholder="Re-enter" required style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Upload ID Proof *</label>
                <label style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '18px 16px', borderRadius: 12, border: '2px dashed #cbd5e1',
                  background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s', height: '100%',
                }}>
                  <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={e => setIdProof(e.target.files?.[0] || null)} />
                  <span style={{ fontSize: 24, marginBottom: 4 }}>{idProof ? '✅' : '📄'}</span>
                  <span style={{ color: idProof ? '#059669' : '#64748b', fontSize: 12, fontWeight: 600, textAlign: 'center' }}>
                    {idProof ? idProof.name : 'Click to upload'}
                  </span>
                </label>
              </div>

              <div>
                <label style={{ color: '#475569', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Upload Business Proof *</label>
                <label style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '18px 16px', borderRadius: 12, border: '2px dashed #cbd5e1',
                  background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s', height: '100%',
                }}>
                  <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={e => setBusinessProof(e.target.files?.[0] || null)} />
                  <span style={{ fontSize: 24, marginBottom: 4 }}>{businessProof ? '✅' : '🏢'}</span>
                  <span style={{ color: businessProof ? '#059669' : '#64748b', fontSize: 12, fontWeight: 600, textAlign: 'center' }}>
                    {businessProof ? businessProof.name : 'Click to upload'}
                  </span>
                </label>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px 0', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 8px 25px rgba(16,185,129,0.3)', transition: 'all 0.3s',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Registering...' : 'Register as Campus Advisor'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <span style={{ color: '#64748b', fontSize: 13 }}>Already registered? </span>
            <Link href="/agent/login" style={{ color: '#10b981', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              Login here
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
