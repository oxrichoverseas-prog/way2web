'use client';
import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function PredictorLeadsTab({ S }: { S: any }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLeads, setTotalLeads] = useState(0);
  const [search, setSearch] = useState('');
  const [detailModal, setDetailModal] = useState<any>(null);

  const getToken = () => localStorage.getItem('admin_token');

  const fetchLeads = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/predictor/leads?page=${p}&limit=20`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.data || []);
        setTotalPages(data.pagination?.pages || 1);
        setTotalLeads(data.pagination?.total || 0);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchLeads(page); }, [page]);

  const filtered = search
    ? leads.filter(l =>
        (l.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (l.mobile_number || '').includes(search) ||
        (l.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (l.city || '').toLowerCase().includes(search.toLowerCase())
      )
    : leads;

  const chanceColor = (chance: string) => {
    if (chance === 'High') return '#10b981';
    if (chance === 'Medium') return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: S.textPrimary, fontSize: 22, fontWeight: 800, margin: 0 }}>🔮 AI Predictor Leads</h2>
          <p style={{ color: S.textMuted, fontSize: 13, marginTop: 4 }}>{totalLeads} total prediction requests</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            placeholder="🔍 Search by name, phone, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ ...S.input, width: 280, fontSize: 12 }}
          />
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        {[
          { label: 'Total Leads', value: totalLeads, icon: '📊', color: '#6366f1' },
          { label: 'Today', value: leads.filter(l => new Date(l.createdAt).toDateString() === new Date().toDateString()).length, icon: '📅', color: '#10b981' },
          { label: 'With Email', value: leads.filter(l => l.email).length, icon: '✉️', color: '#f59e0b' },
          { label: 'Avg Results', value: leads.length ? Math.round(leads.reduce((s, l) => s + (l.prediction_count || 0), 0) / leads.length) : 0, icon: '🎯', color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} style={{ ...S.card, padding: '20px 18px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color, borderRadius: '16px 16px 0 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{s.icon}</div>
              <div>
                <div style={{ color: S.textPrimary, fontSize: 22, fontWeight: 800 }}>{s.value}</div>
                <div style={{ color: S.textMuted, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: S.bgHover }}>
                {['Student', 'Contact', 'Location', 'Academics', 'Preferences', 'Results', 'Date'].map(h => (
                  <th key={h} style={{ ...S.th, textAlign: 'left' as const, whiteSpace: 'nowrap' as const }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ ...S.td, textAlign: 'center', padding: 40, color: S.textMuted }}>Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ ...S.td, textAlign: 'center', padding: 40, color: S.textMuted }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>No predictor leads yet
                </td></tr>
              ) : filtered.map(lead => (
                <tr key={lead.id} style={{ cursor: 'pointer', transition: 'background 0.15s' }}
                  onClick={() => {
                    let parsedLead = { ...lead };
                    if (typeof parsedLead.results === 'string') {
                      try { parsedLead.results = JSON.parse(parsedLead.results); } catch(e) { parsedLead.results = []; }
                    }
                    setDetailModal(parsedLead);
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = S.bgHover}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{lead.full_name}</div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textSecondary }}>{lead.mobile_number}</div>
                    {lead.email && <div style={{ fontSize: 11, color: S.textMuted, marginTop: 2 }}>{lead.email}</div>}
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textSecondary }}>{lead.city || '-'}{lead.state ? `, ${lead.state}` : ''}</div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textSecondary }}>10th: {lead.tenth_percentage || '-'}%</div>
                    <div style={{ fontSize: 12, color: S.textSecondary }}>12th: {lead.twelfth_percentage || '-'}%</div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textSecondary }}>{lead.preferred_course || '-'}</div>
                    <div style={{ fontSize: 11, color: S.textMuted }}>Budget: ₹{(lead.budget_min || 0).toLocaleString()} - ₹{(lead.budget_max || 0).toLocaleString()}</div>
                  </td>
                  <td style={S.td}>
                    <span style={{ ...S.badge('blue'), fontSize: 11 }}>{lead.prediction_count || 0} matches</span>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textMuted, whiteSpace: 'nowrap' as const }}>{new Date(lead.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                    <div style={{ fontSize: 10, color: S.textFaint }}>{new Date(lead.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '16px 20px', borderTop: `1px solid ${S.borderSubtle}` }}>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
              style={{ ...S.actionBtn, opacity: page <= 1 ? 0.4 : 1 }}>← Prev</button>
            <span style={{ color: S.textMuted, fontSize: 12, display: 'flex', alignItems: 'center' }}>Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
              style={{ ...S.actionBtn, opacity: page >= totalPages ? 0.4 : 1 }}>Next →</button>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} onClick={() => setDetailModal(null)} />
          <div style={{ ...S.card, width: '100%', maxWidth: 600, maxHeight: '85vh', overflowY: 'auto' as const, position: 'relative', zIndex: 1001, padding: 28 }}>
            <button onClick={() => setDetailModal(null)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: S.textMuted, fontSize: 20, cursor: 'pointer' }}>×</button>

            <h3 style={{ color: S.textPrimary, fontSize: 18, fontWeight: 800, marginBottom: 20 }}>🔮 Prediction Details</h3>

            {/* Student Info */}
            <div style={{ padding: 16, borderRadius: 12, background: S.bgHover, marginBottom: 16 }}>
              <h4 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>👤 Student Information</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Name</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.full_name}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Phone</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.mobile_number}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Email</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.email || '-'}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Location</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.city || '-'}{detailModal.state ? `, ${detailModal.state}` : ''}</div></div>
              </div>
            </div>

            {/* Academic Info */}
            <div style={{ padding: 16, borderRadius: 12, background: S.bgHover, marginBottom: 16 }}>
              <h4 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>📚 Academic Details</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>10th %</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.tenth_percentage || '-'}%</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>12th %</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.twelfth_percentage || '-'}%</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Entrance Exam</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.entrance_exam || '-'}{detailModal.other_entrance_exam ? ` (${detailModal.other_entrance_exam})` : ''}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Rank / Score</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>Rank: {detailModal.entrance_rank || '-'} | Score: {detailModal.entrance_score || '-'}</div></div>
              </div>
            </div>

            {/* Preferences */}
            <div style={{ padding: 16, borderRadius: 12, background: S.bgHover, marginBottom: 16 }}>
              <h4 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🎯 Preferences</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Course</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.preferred_course || '-'}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Location</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.preferred_location || 'Any'}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>Budget Range</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>₹{(detailModal.budget_min || 0).toLocaleString()} - ₹{(detailModal.budget_max || 0).toLocaleString()}</div></div>
                <div><span style={{ color: S.textMuted, fontSize: 11 }}>College Type</span><div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{detailModal.college_type || 'Any'}</div></div>
              </div>
            </div>

            {/* Matched Results */}
            {detailModal.results && detailModal.results.length > 0 && (
              <div style={{ padding: 16, borderRadius: 12, background: S.bgHover }}>
                <h4 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🏛️ Matched Universities ({detailModal.results.length})</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {detailModal.results.slice(0, 5).map((r: any, i: number) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.5)', border: `1px solid ${S.borderSubtle}` }}>
                      <div>
                        <div style={{ color: S.textPrimary, fontSize: 12, fontWeight: 600 }}>{r.name}</div>
                        <div style={{ color: S.textMuted, fontSize: 11 }}>{r.city}, {r.country}</div>
                      </div>
                      <div style={{ textAlign: 'right' as const }}>
                        <div style={{ color: chanceColor(r.admissionChance), fontSize: 12, fontWeight: 700 }}>{r.matchPercentage}%</div>
                        <div style={{ color: chanceColor(r.admissionChance), fontSize: 10 }}>{r.admissionChance}</div>
                      </div>
                    </div>
                  ))}
                  {detailModal.results.length > 5 && (
                    <div style={{ color: S.textMuted, fontSize: 11, textAlign: 'center' as const }}>+{detailModal.results.length - 5} more results</div>
                  )}
                </div>
              </div>
            )}

            {/* Meta */}
            <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' as const }}>
              <div style={{ color: S.textMuted, fontSize: 11 }}>📅 {new Date(detailModal.createdAt).toLocaleString('en-IN')}</div>
              {detailModal.ip_address && <div style={{ color: S.textMuted, fontSize: 11 }}>🌐 IP: {detailModal.ip_address}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
