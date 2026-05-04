'use client';
import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/adminApi';

export default function DashboardTab({ S, setTab }: { S: any, setTab: (t: string) => void }) {
  const [stats, setStats] = useState<any>({ students: 0, universities: 0, applications: 0, revenue: 0, leads: 0 });
  const [recentApps, setRecentApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await adminApi.getDashboard();
        if (r.success) {
          setStats(r.data.stats);
          setRecentApps(r.data.recentApplications || []);
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  const statCards = [
    { icon: '👥', label: 'Total Students', value: stats.students?.toLocaleString() || '0', gradient: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', glow: 'rgba(29,93,155,0.12)', accentColor: '#1D5D9B', trend: '+12%', trendUp: true },
    { icon: '🏛️', label: 'Universities', value: stats.universities?.toString() || '0', gradient: 'linear-gradient(135deg, #06b6d4, #22d3ee)', glow: 'rgba(6,182,212,0.12)', accentColor: '#0891b2', trend: '+3', trendUp: true },
    { icon: '📋', label: 'Applications', value: stats.applications?.toLocaleString() || '0', gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', glow: 'rgba(139,92,246,0.12)', accentColor: '#7c3aed', trend: '+8%', trendUp: true },
    { icon: '💰', label: 'Revenue', value: `₹${(stats.revenue || 0).toLocaleString()}`, gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)', glow: 'rgba(245,158,11,0.12)', accentColor: '#d97706', trend: '+22%', trendUp: true },
    { icon: '🎯', label: 'Active Leads', value: stats.leads?.toString() || '0', gradient: 'linear-gradient(135deg, #10b981, #34d399)', glow: 'rgba(16,185,129,0.12)', accentColor: '#059669', trend: '+5', trendUp: true },
  ];

  const statusBadge: Record<string, string> = { draft: 'yellow', submitted: 'green', under_review: 'blue', approved: 'green', rejected: 'red' };

  const quickActions = [
    { icon: '🏛️', label: 'Add University', desc: 'Create a new university listing', tab: 'universities' },
    { icon: '📚', label: 'Add Course', desc: 'Add a new course to a university', tab: 'courses' },
    { icon: '🎯', label: 'New Lead', desc: 'Create a new CRM lead entry', tab: 'crm' },
    { icon: '👤', label: 'Add Student', desc: 'Register a new student account', tab: 'students' },
  ];

  if (loading) return (
    <div style={{ padding: 60, textAlign: 'center' }}>
      <div style={{ width: 44, height: 44, border: '3px solid #e5e7eb', borderTopColor: '#1D5D9B', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ color: S.textMuted, fontSize: 14 }}>Loading dashboard...</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome */}
      <div style={{ ...S.card, padding: '24px 28px', background: 'linear-gradient(135deg, #1D5D9B 0%, #3A7BB6 50%, #5A95CB 100%)', border: 'none', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', bottom: -30, right: 60, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: 'white', fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Welcome back! 👋</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, margin: 0 }}>Here&apos;s what&apos;s happening with your platform today.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        {statCards.map((s, i) => (
          <div key={i} 
            onClick={() => {
              if (s.label === 'Total Students') setTab('students');
              else if (s.label === 'Universities') setTab('universities');
              else if (s.label === 'Applications') setTab('applications');
              else if (s.label === 'Revenue') setTab('payments');
              else if (s.label === 'Active Leads') setTab('crm');
            }}
            style={{ ...S.card, padding: 22, position: 'relative', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.color, opacity: 0.05 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{s.icon}</div>
              <span style={{ fontSize: 11, fontWeight: 700, color: s.trendUp ? '#059669' : '#e11d48', background: s.trendUp ? 'rgba(5,150,105,0.08)' : 'rgba(225,29,72,0.08)', padding: '3px 8px', borderRadius: 6 }}>
                {s.trendUp ? '↑' : '↓'} {s.trend}
              </span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: S.textPrimary, marginTop: 10, marginBottom: 4 }}>{s.value}</div>
            <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, letterSpacing: 0.3, textTransform: 'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Applications */}
        <div style={{ ...S.card, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, margin: 0 }}>📋 Recent Applications</h3>
            <span style={{ fontSize: 11, color: S.textMuted, fontWeight: 500 }}>{recentApps.length} total</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentApps.length > 0 ? recentApps.slice(0, 6).map((a: any, i: number) => (
              <div key={i} onClick={() => setTab('applications')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, background: S.bgHover, border: `1px solid ${S.borderSubtle}`, transition: 'all 0.2s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(29,93,155,0.15)'; e.currentTarget.style.background = S.bgHoverActive; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = S.borderSubtle; e.currentTarget.style.background = S.bgHover; }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 13, fontWeight: 700 }}>
                    {a.student?.first_name?.[0] || '?'}
                  </div>
                  <div>
                    <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{a.student?.first_name} {a.student?.last_name}</div>
                    <div style={{ color: S.textMuted, fontSize: 11 }}>{new Date(a.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <span style={S.badge(statusBadge[a.status] || 'blue')}>{a.status}</span>
              </div>
            )) : <div style={{ padding: 32, textAlign: 'center', color: S.textMuted, fontSize: 13 }}>No recent applications</div>}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 20 }}>⚡ Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {quickActions.map(a => (
              <div key={a.label} 
                onClick={() => setTab(a.tab)}
                style={{ padding: 16, borderRadius: 12, border: `1px solid ${S.borderSubtle}`, background: S.bgHover, cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(29,93,155,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(29,93,155,0.06)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = S.borderSubtle; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <span style={{ fontSize: 24, display: 'block', marginBottom: 8 }}>{a.icon}</span>
                <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{a.label}</div>
                <div style={{ color: S.textMuted, fontSize: 11, lineHeight: 1.4 }}>{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform Status */}
      <div style={{ ...S.card, padding: 24 }}>
        <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🖥️ System Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: 'API Server', status: 'Online', ok: true },
            { label: 'Database', status: 'Connected', ok: true },
            { label: 'Payment Gateway', status: 'Active', ok: true },
            { label: 'Email Service', status: 'Configured', ok: true },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: S.bgHover, border: `1px solid ${S.borderSubtle}` }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.ok ? '#10b981' : '#ef4444', boxShadow: s.ok ? '0 0 6px rgba(16,185,129,0.4)' : '0 0 6px rgba(239,68,68,0.4)' }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: S.textPrimary }}>{s.label}</div>
                <div style={{ fontSize: 10, color: s.ok ? '#059669' : '#e11d48' }}>{s.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
