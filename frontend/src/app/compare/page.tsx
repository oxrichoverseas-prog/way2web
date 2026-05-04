'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function ComparePage() {
  const [allUniversities, setAllUniversities] = useState<any[]>([]);
  const [selected, setSelected] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API}/universities?limit=200`)
      .then(r => r.json())
      .then(res => {
        if (res?.data?.universities && Array.isArray(res.data.universities)) {
          setAllUniversities(res.data.universities);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addUniversity = (uni: any) => {
    if (selected.length >= 3 || selected.find(s => s.id === uni.id)) return;
    setSelected(prev => [...prev, uni]);
    setSearchTerm('');
    setDropdownOpen(false);
  };

  const removeUniversity = (id: string) => {
    setSelected(prev => prev.filter(u => u.id !== id));
  };

  const filteredOptions = allUniversities.filter(u =>
    !selected.find(s => s.id === u.id) &&
    (!searchTerm || (u?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || (u?.city?.toLowerCase() || '').includes(searchTerm.toLowerCase()))
  ).slice(0, 20);

  const formatFee = (amount: number, currency: string = 'INR') => {
    if (!amount) return 'N/A';
    return currency === 'INR' ? `₹${Number(amount).toLocaleString('en-IN')}` : `$${Number(amount).toLocaleString()}`;
  };

  return (
    <main style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      <Navbar />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 24px 60px' }}>
        {/* ═══════ SELECTOR SECTION ═══════ */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '28px 32px', marginBottom: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
            Select Universities (Max 3)
          </h2>

          {/* Dropdown */}
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <div onClick={() => { if (selected.length < 3) setDropdownOpen(!dropdownOpen); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px',
                borderRadius: 12, border: dropdownOpen ? '1px solid #0d9488' : '1px solid #e2e8f0', background: selected.length >= 3 ? '#f8fafc' : '#fff',
                cursor: selected.length >= 3 ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                ...(dropdownOpen ? { boxShadow: '0 0 0 3px rgba(13,148,136,0.1)' } : {})
              }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
              <input type="text" placeholder={selected.length >= 3 ? 'Maximum 3 universities selected' : '+ Add university to compare'}
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setDropdownOpen(true); }}
                onFocus={() => { if (selected.length < 3) setDropdownOpen(true); }}
                disabled={selected.length >= 3}
                style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: '#334155', cursor: selected.length >= 3 ? 'not-allowed' : 'text' }} />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
            </div>

            {/* Dropdown list */}
            {dropdownOpen && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, boxShadow: '0 12px 40px rgba(0,0,0,0.12)', maxHeight: 320, overflowY: 'auto', zIndex: 100 }}>
                {loading ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>Loading universities...</div>
                ) : filteredOptions.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>No universities found</div>
                ) : (
                  filteredOptions.map(uni => (
                    <button key={uni.id} onClick={() => addUniversity(uni)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', border: 'none', borderBottom: '1px solid #f1f5f9', background: '#fff', cursor: 'pointer', fontSize: 14, color: '#334155', textAlign: 'left', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                      {uni.logo ? (
                        <img src={uni.logo} alt="" style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                      ) : (
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#94a3b8', fontWeight: 700, flexShrink: 0 }}>{uni.name?.charAt(0)}</div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{uni.name}</div>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>{uni.city} · {uni.state || uni.country}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Selected universities tags */}
          {selected.length > 0 && (
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selected.map(uni => (
                <div key={uni.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{uni.name}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{uni.city} · {uni.state || uni.country}</div>
                  </div>
                  <button onClick={() => removeUniversity(uni.id)}
                    style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: 'rgba(239,68,68,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ═══════ COMPARISON CARDS ═══════ */}
        {selected.length >= 2 ? (
          <div className="compare-layout" style={{ display: 'grid', gridTemplateColumns: `repeat(${selected.length}, 1fr)`, gap: 16, alignItems: 'start' }}>
            {selected.map((uni) => (
              <div key={uni.id} style={{ background: '#fff', borderRadius: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {/* Card Header */}
                <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: 17, fontWeight: 700, color: '#1e293b', lineHeight: 1.3, marginBottom: 6 }}>{uni.name}</h3>
                      <p style={{ fontSize: 13, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        {uni.city} · {uni.state || uni.country}
                      </p>
                    </div>
                    {uni.logo ? (
                      <img src={uni.logo} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                    ) : (
                      <div style={{ width: 48, height: 48, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#fff', fontWeight: 800, flexShrink: 0 }}>{uni.name?.charAt(0)}</div>
                    )}
                  </div>
                </div>

                {/* Scrollable Content */}
                <div style={{ padding: '0 24px', maxHeight: 600, overflowY: 'auto' }}>

                  {/* Overview */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                      Overview
                    </h4>
                    <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.7 }}>{uni.overview || `${uni.name} is a prestigious institution located in ${uni.city}.`}</p>
                  </div>

                  {/* Campus Location */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      Campus Location
                    </h4>
                    <div style={{ padding: '10px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 13, color: '#475569' }}>
                      {uni.city}, {uni.state || uni.country}
                    </div>
                  </div>

                  {/* Available Courses */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
                      Available Courses
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(uni.courses || []).map((c: any) => (
                        <span key={c.id || c.name} style={{ padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: '#f0fdfa', color: '#0d9488', border: '1px solid #ccfbf1' }}>
                          {c.name?.replace('B.Tech in ', '').replace('B.E. in ', '') || c}
                        </span>
                      ))}
                      {(!uni.courses || uni.courses.length === 0) && <span style={{ fontSize: 13, color: '#94a3b8' }}>No course data</span>}
                    </div>
                  </div>

                  {/* Fees */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                      Fees (2025-26)
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: '#475569' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                        <span>Application Fee</span>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{formatFee(uni.application_fee, uni.application_fee_currency)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px dashed #e2e8f0' }}>
                        <span>Tuition (Min)</span>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{formatFee(uni.tuition_fee_min, uni.tuition_fee_currency)}/yr</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px dashed #e2e8f0' }}>
                        <span>Tuition (Max)</span>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{formatFee(uni.tuition_fee_max, uni.tuition_fee_currency)}/yr</span>
                      </div>
                    </div>
                  </div>

                  {/* Accreditation */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                      Accreditation
                    </h4>
                    {uni.naac_rating ? (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#16a34a' }}>NAAC {uni.naac_rating}</span>
                      </div>
                    ) : (
                      <span style={{ fontSize: 13, color: '#94a3b8' }}>Not Accredited / Data Pending</span>
                    )}
                    {uni.ranking && (
                      <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#2563eb' }}>NIRF #{uni.ranking}</span>
                      </div>
                    )}
                  </div>

                  {/* Placement */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><path d="M6 9l6 6 6-6"/><circle cx="12" cy="5" r="3"/></svg>
                      Placement Data
                    </h4>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div style={{ flex: 1, padding: '12px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4, fontWeight: 600 }}>HIGHEST</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#16a34a' }}>{uni.highest_package || 'N/A'}</div>
                      </div>
                      <div style={{ flex: 1, padding: '12px', borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4, fontWeight: 600 }}>AVERAGE</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#2563eb' }}>{uni.average_package || 'N/A'}</div>
                      </div>
                    </div>
                    {uni.placement_highlight && (
                      <p style={{ marginTop: 10, fontSize: 12, color: '#64748b', lineHeight: 1.5, fontStyle: 'italic' }}>{uni.placement_highlight}</p>
                    )}
                  </div>

                  {/* Highlights */}
                  <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0d9488', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      Highlights
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {Array.isArray(uni.highlights) && uni.highlights.length > 0 ? (
                        uni.highlights.map((h: string, i: number) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#475569' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2.5" style={{ marginTop: 2, flexShrink: 0 }}><path d="M20 6L9 17l-5-5"/></svg>
                            {h}
                          </div>
                        ))
                      ) : typeof uni.highlights === 'string' && uni.highlights.trim() ? (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#475569' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2.5" style={{ marginTop: 2, flexShrink: 0 }}><path d="M20 6L9 17l-5-5"/></svg>
                          {uni.highlights}
                        </div>
                      ) : (
                        <span style={{ fontSize: 13, color: '#94a3b8' }}>No highlights available</span>
                      )}
                    </div>
                  </div>

                  {/* Apply Now */}
                  <div style={{ padding: '20px 0' }}>
                    <Link href={`/universities/${uni.slug}`}
                      style={{ display: 'block', width: '100%', padding: '14px', borderRadius: 12, background: '#0d9488', color: '#fff', fontSize: 14, fontWeight: 700, textAlign: 'center', textDecoration: 'none', transition: 'all 0.2s', boxSizing: 'border-box' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#0f766e'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#0d9488'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                      View Details & Apply →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div style={{ background: '#fff', borderRadius: 16, padding: '80px 40px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '2px dashed #e2e8f0' }}>
            <div style={{ marginBottom: 20 }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1" style={{ margin: '0 auto' }}>
                <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
              </svg>
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
              {selected.length === 0 ? 'No Universities Selected' : 'Select one more to compare'}
            </h3>
            <p style={{ fontSize: 14, color: '#94a3b8', maxWidth: 400, margin: '0 auto', lineHeight: 1.6 }}>
              Select up to 3 universities from the dropdown above to<br />compare their courses, fees, and placements side-by-side.
            </p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
