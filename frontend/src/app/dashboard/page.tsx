'use client';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { useCurrency } from '@/lib/useCurrency';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('token') : null;
const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

async function api(path: string, opts?: any) {
  try {
    const r = await fetch(`${API}${path}`, { headers: authHeaders(), ...opts });
    if (r.status === 401) { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; return { success: false }; }
    return await r.json();
  } catch { return { success: false, data: null }; }
}

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'applications', label: 'Applications', icon: '📋' },
  { id: 'universities', label: 'My Universities', icon: '🏛️' },
  { id: 'documents', label: 'Documents', icon: '📁' },
  { id: 'receipts', label: 'Admission Confirmation Receipt', icon: '🧾' },
  { id: 'payments', label: 'Payments', icon: '💳' },
  { id: 'loans', label: 'Loan Requests', icon: '🏦' },
  { id: 'messages', label: 'Messages', icon: '💬' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    document.documentElement.setAttribute('data-theme', 'light');

    // Fetch public settings for logo & notifications
    (async () => {
      try {
        const res = await fetch(`${API}/settings/public`);
        const data = await res.json();
        if (data.success) setSiteSettings(data.data);

        // Fetch unread count
        const notifR = await api('/auth/notifications?limit=1');
        if (notifR.success) setUnreadCount(notifR.data.unreadCount);
      } catch {}
    })();
  }, []);

  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; };

  const isDark = false;

  const sidebarBg = isDark
    ? 'linear-gradient(180deg, #080c28 0%, #060920 100%)'
    : 'linear-gradient(180deg, #ffffff 0%, #f8f9ff 100%)';
  const sidebarBorder = isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.06)';
  const headerBg = isDark ? 'rgba(5,8,22,0.92)' : 'rgba(245,247,255,0.92)';
  const mainBg = isDark ? '#050816' : '#f0f2fc';
  const textPrimary = isDark ? '#eef0ff' : '#0c0e24';
  const textSecondary = isDark ? '#c0c6e8' : '#2a2e58';
  const textMuted = isDark ? '#535c99' : '#585e93';
  const cardBg = isDark
    ? 'linear-gradient(145deg, rgba(12,15,55,0.75), rgba(10,15,46,0.6))'
    : 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(248,249,255,0.85))';
  const cardBorder = isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.08)';
  const inputBg = isDark ? 'rgba(12,15,55,0.85)' : '#eef1fb';
  const inputBorder = isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)';
  const hoverBg = isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.04)';
  const activeItemBg = isDark
    ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.08))'
    : 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(168,85,247,0.05))';
  const activeItemColor = isDark ? '#a5b4fc' : '#4f46e5';
  const badgeColors: Record<string, { bg: string; color: string }> = {
    green: { bg: isDark ? 'rgba(52,211,153,0.14)' : 'rgba(5,150,105,0.1)', color: isDark ? '#34d399' : '#059669' },
    yellow: { bg: isDark ? 'rgba(251,191,36,0.14)' : 'rgba(245,158,11,0.1)', color: isDark ? '#fbbf24' : '#b45309' },
    blue: { bg: isDark ? 'rgba(99,102,241,0.14)' : 'rgba(99,102,241,0.1)', color: isDark ? '#a5b4fc' : '#4f46e5' },
    red: { bg: isDark ? 'rgba(251,113,133,0.14)' : 'rgba(225,29,72,0.1)', color: isDark ? '#fb7185' : '#e11d48' },
    purple: { bg: isDark ? 'rgba(168,85,247,0.14)' : 'rgba(168,85,247,0.1)', color: isDark ? '#c4b5fd' : '#7c3aed' },
    cyan: { bg: isDark ? 'rgba(34,211,238,0.14)' : 'rgba(6,182,212,0.1)', color: isDark ? '#22d3ee' : '#0891b2' },
  };

  const badge = (c: string) => ({
    display: 'inline-block', padding: '3px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600,
    background: badgeColors[c]?.bg || badgeColors.blue.bg, color: badgeColors[c]?.color || badgeColors.blue.color,
  });

  const card: React.CSSProperties = {
    background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 16,
    backdropFilter: 'blur(20px)', boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)' : '0 4px 20px rgba(99,102,241,0.06), inset 0 1px 0 rgba(255,255,255,0.6)',
    transition: 'all 0.3s',
  };

  const { symbol: cs } = useCurrency();
  const S = { card, badge, textPrimary, textSecondary, textMuted, cardBg, cardBorder, inputBg, inputBorder, hoverBg, isDark, cs };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: mainBg, fontFamily: "'Inter', -apple-system, sans-serif", transition: 'background 0.4s ease' }}>
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`} style={{
        width: 260, background: sidebarBg, borderRight: `1px solid ${sidebarBorder}`,
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50,
        transition: 'all 0.3s',
        boxShadow: isDark ? '4px 0 24px rgba(0,0,0,0.3)' : '4px 0 24px rgba(99,102,241,0.04)',
      }}>
        <div style={{ padding: '24px 20px', borderBottom: `1px solid ${sidebarBorder}`, background: isDark ? 'linear-gradient(135deg, #0c1036, #111640)' : 'linear-gradient(135deg, #1D5D9B, #2a6fad)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            {siteSettings.site_logo ? (
              <img src={`${API.replace('/api', '')}${siteSettings.site_logo}`} alt="Logo" style={{ height: 44, width: 'auto', objectFit: 'contain' }} />
            ) : (
              <>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
                  <span style={{ color: '#fff', fontWeight: 800, fontSize: 18 }}>W</span>
                </div>
                <span style={{ color: '#ffffff', fontWeight: 700, fontSize: 17 }}>OXRICH</span>
              </>
            )}
          </Link>
        </div>

        <nav style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          {sidebarItems.map((item) => (
            <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12,
                border: activeTab === item.id ? `1px solid ${isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.15)'}` : '1px solid transparent',
                background: activeTab === item.id ? activeItemBg : 'transparent',
                color: activeTab === item.id ? activeItemColor : textMuted,
                fontWeight: activeTab === item.id ? 600 : 500, fontSize: 14, cursor: 'pointer',
                transition: 'all 0.2s', width: '100%', textAlign: 'left',
                boxShadow: activeTab === item.id ? (isDark ? '0 2px 8px rgba(99,102,241,0.1)' : '0 2px 8px rgba(99,102,241,0.06)') : 'none',
              }}
              onMouseEnter={e => { if (activeTab !== item.id) e.currentTarget.style.background = hoverBg; }}
              onMouseLeave={e => { if (activeTab !== item.id) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span style={{ 
                  background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 700, 
                  padding: '2px 6px', borderRadius: 10, minWidth: 20, textAlign: 'center' 
                }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ padding: 12, borderTop: `1px solid ${sidebarBorder}` }}>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12,
            background: 'transparent', border: 'none', color: '#fb7185', fontWeight: 500, fontSize: 14,
            cursor: 'pointer', width: '100%', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(251,113,133,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="dashboard-overlay" onClick={() => setSidebarOpen(false)} style={{ display: 'none' }} />
      )}

      {/* Main Content */}
      <div className="dashboard-main" style={{ flex: 1, marginLeft: 260, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Header */}
        <header className="dashboard-header" style={{
          position: 'sticky', top: 0, zIndex: 30, background: headerBg, backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: `1px solid ${sidebarBorder}`, padding: '0 32px', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Mobile hamburger */}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="mobile-menu-btn" style={{
              display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: textPrimary,
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            </button>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: textPrimary, textTransform: 'capitalize' }}>{activeTab}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Cart */}
            <Link href="/cart" style={{
              width: 40, height: 40, borderRadius: 12, border: `1px solid ${cardBorder}`,
              background: isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.04)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', position: 'relative',
              transition: 'all 0.3s',
            }}>
              <span style={{ fontSize: 16 }}>🛒</span>
            </Link>
            {/* User */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #a855f7, #06b6d4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 10px rgba(99,102,241,0.3)',
              }}>
                <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>{user?.first_name?.[0] || 'S'}</span>
              </div>
              <span style={{ color: textSecondary, fontSize: 14, fontWeight: 500 }}>{user?.first_name || 'Student'}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="dashboard-content" style={{ flex: 1, padding: 32 }}>
          {activeTab === 'overview' && <OverviewTab S={S} setActiveTab={setActiveTab} />}
          {activeTab === 'notifications' && <NotificationsTab S={S} setUnreadCount={setUnreadCount} />}
          {activeTab === 'applications' && <ApplicationsTab S={S} />}
          {activeTab === 'universities' && <MyUniversitiesTab S={S} />}
          {activeTab === 'documents' && <DocumentsTab S={S} />}
          {activeTab === 'receipts' && <ReceiptsTab S={S} />}
          {activeTab === 'payments' && <PaymentsTab S={S} />}
          {activeTab === 'loans' && <LoansTab S={S} />}
          {activeTab === 'messages' && <MessagesTab S={S} />}
          {activeTab === 'profile' && <ProfileTab S={S} user={user} setUser={setUser} />}
        </main>
      </div>
    </div>
  );
}

/* ===== OVERVIEW TAB ===== */
function OverviewTab({ S, setActiveTab }: { S: any; setActiveTab: (tab: string) => void }) {
  const [data, setData] = useState<any>({ apps: 0, unis: 0, docs: 0, pending: 0 });
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const cs = S.cs || '₹';

  useEffect(() => {
    (async () => {
      const [appR, docR] = await Promise.all([api('/master-applications/my'), api('/documents/my')]);
      const myApps = appR.data || [];
      const myDocs = docR.data || [];
      const pendingAmt = myApps.filter((a: any) => a.payment_status === 'pending').reduce((s: number, a: any) => s + (parseFloat(a.payment_amount) || 0), 0);
      setData({ apps: myApps.length, unis: new Set([...myApps.map((a: any) => a.university_1), ...myApps.map((a: any) => a.university_2), ...myApps.map((a: any) => a.university_3)].filter(Boolean)).size || 0, docs: myDocs.length, pending: pendingAmt });
      setApps(myApps.slice(0, 5));
      setLoading(false);
    })();
  }, []);

  const stats = [
    { label: 'Universities Applied', value: String(data.unis), icon: '🏛️', gradient: 'linear-gradient(135deg, #6366f1, #a855f7)', glow: 'rgba(99,102,241,0.15)', accentColor: '#818cf8' },
    { label: 'Applications', value: String(data.apps), icon: '📋', gradient: 'linear-gradient(135deg, #06b6d4, #22d3ee)', glow: 'rgba(6,182,212,0.15)', accentColor: '#22d3ee' },
    { label: 'Documents Uploaded', value: String(data.docs), icon: '📁', gradient: 'linear-gradient(135deg, #a855f7, #c084fc)', glow: 'rgba(168,85,247,0.15)', accentColor: '#c084fc' },
    { label: 'Pending Payments', value: `${cs}${data.pending}`, icon: '💳', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)', glow: 'rgba(245,158,11,0.15)', accentColor: '#fbbf24' },
  ];

  const statusColor: Record<string, string> = { new: 'blue', pending_payment: 'yellow', paid: 'cyan', in_progress: 'yellow', contacted: 'cyan', completed: 'green', rejected: 'red' };

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: S.textMuted }}>Loading...</div>;

  const quickActions = [
    { icon: '🔍', label: 'Browse Universities', desc: 'Explore top universities worldwide', href: '/universities', color: '#6366f1' },
    { icon: '📝', label: 'Apply Now', desc: 'Fill application & pay for university admissions', href: '/apply', color: '#a855f7' },
    { icon: '🔍', label: 'Track Application', desc: 'Check real-time status of your application', href: '/track', color: '#10b981' },
    { icon: '💬', label: 'Contact Counselor', desc: 'Get guidance from our experts', tab: 'messages', color: '#06b6d4' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div className="dashboard-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
        {stats.map(s => (
          <div key={s.label} style={{ ...S.card, padding: 24, position: 'relative', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${s.glow}`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
            {/* Accent stripe */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.gradient }} />
            <div style={{ position: 'absolute', top: -16, right: -16, width: 72, height: 72, borderRadius: '50%', background: s.gradient, opacity: 0.12 }} />
            <span style={{ fontSize: 28, display: 'block', marginBottom: 8 }}>{s.icon}</span>
            <div style={{ fontSize: 30, fontWeight: 800, color: S.textPrimary, marginBottom: 4 }}>{s.value}</div>
            <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Applications */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Recent Applications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {apps.length > 0 ? apps.map((a: any, i: number) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, background: S.hoverBg, border: `1px solid ${S.cardBorder}`, transition: 'all 0.2s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; }}>
                <div>
                  <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{a.application_number}</div>
                  <div style={{ color: S.textMuted, fontSize: 11, marginTop: 2 }}>{new Date(a.createdAt || a.created_at).toLocaleDateString()}</div>
                </div>
                <span style={S.badge(statusColor[a.status] || 'blue')}>{a.status?.replace(/_/g, ' ')}</span>
              </div>
            )) : <div style={{ padding: 20, textAlign: 'center', color: S.textMuted, fontSize: 13 }}>No applications yet. Start by browsing universities!</div>}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quickActions.map((item, i) => (
              <div key={i} onClick={() => item.tab ? setActiveTab(item.tab) : (window.location.href = item.href!)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, background: S.hoverBg, border: `1px solid ${S.cardBorder}`, cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${item.color}33`; e.currentTarget.style.transform = 'translateX(4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.transform = 'translateX(0)'; }}
              >
                {/* Color accent line */}
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: item.color, opacity: 0.4, borderRadius: '0 3px 3px 0' }} />
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <div>
                  <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{item.label}</div>
                  <div style={{ color: S.textMuted, fontSize: 11, marginTop: 1 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== APPLICATIONS TAB ===== */
function ApplicationsTab({ S }: { S: any }) {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const cs = S.cs || '₹';

  const loadApps = useCallback(async () => {
    const r = await api('/master-applications/my');
    setApps(r.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadApps(); }, [loadApps]);

  const statusColor: Record<string, string> = {
    new: 'blue', pending_payment: 'yellow', paid: 'cyan', in_progress: 'yellow',
    contacted: 'cyan', completed: 'green', rejected: 'red',
  };
  const payColor: Record<string, string> = { pending: 'yellow', completed: 'green', failed: 'red' };

  const openDetail = (app: any) => {
    setSelected(app);
    setEditing(false);
    setMsg('');
  };

  const startEditing = () => {
    setEditForm({
      full_name: selected.full_name || '', date_of_birth: selected.date_of_birth || '',
      gender: selected.gender || '', nationality: selected.nationality || '',
      resident_status: selected.resident_status || '', aadhar_number: selected.aadhar_number || '',
      email: selected.email || '', mobile_numbers: selected.mobile_numbers || '',
      alternate_mobile: selected.alternate_mobile || '',
      permanent_address: selected.permanent_address || '', correspondence_address: selected.correspondence_address || '',
      father_name: selected.father_name || '', father_occupation: selected.father_occupation || '',
      father_mobile: selected.father_mobile || '', father_email: selected.father_email || '',
      mother_name: selected.mother_name || '', mother_contact: selected.mother_contact || '',
      tenth_school: selected.tenth_school || '', tenth_board: selected.tenth_board || '',
      tenth_year: selected.tenth_year || '', tenth_percentage: selected.tenth_percentage || '',
      twelfth_school: selected.twelfth_school || '', twelfth_board: selected.twelfth_board || '',
      twelfth_year: selected.twelfth_year || '', twelfth_stream: selected.twelfth_stream || '',
      twelfth_first_year_marks: selected.twelfth_first_year_marks || '', twelfth_total_percentage: selected.twelfth_total_percentage || '',
      universities_count: selected.universities_count || '', university_1: selected.university_1 || '',
      university_2: selected.university_2 || '', university_3: selected.university_3 || '',
      course_preference: selected.course_preference || '', specialization: selected.specialization || '',
      admission_mode: selected.admission_mode || '', hostel_requirement: selected.hostel_requirement || '',
      student_signature: selected.student_signature || '', parent_signature: selected.parent_signature || '',
    });
    setEditing(true);
    setMsg('');
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const r = await api(`/master-applications/my/${selected.id}`, {
        method: 'PUT',
        body: JSON.stringify(editForm),
      });
      if (r.success) {
        setMsg('✅ Application updated successfully!');
        setSelected(r.data);
        setEditing(false);
        await loadApps();
      } else {
        setMsg(`❌ ${r.message || 'Failed to update.'}`);
      }
    } catch {
      setMsg('❌ Network error. Please try again.');
    }
    setSaving(false);
    setTimeout(() => setMsg(''), 5000);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${S.inputBorder}`,
    background: S.inputBg, color: S.textPrimary, fontSize: 13, outline: 'none', transition: 'all 0.2s',
    boxSizing: 'border-box',
  };

  const InfoRow = ({ label, value }: { label: string; value: string | null | undefined }) => (
    value ? (
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${S.cardBorder}`, gap: 10 }}>
        <span style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, minWidth: 120, flexShrink: 0 }}>{label}</span>
        <span style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
      </div>
    ) : null
  );

  const EditField = ({ label, field, type = 'text' }: { label: string; field: string; type?: string }) => (
    <div>
      <label style={{ color: S.textMuted, fontSize: 11, fontWeight: 500, display: 'block', marginBottom: 4 }}>{label}</label>
      {type === 'textarea' ? (
        <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} value={editForm[field] || ''}
          onChange={e => setEditForm({ ...editForm, [field]: e.target.value })} />
      ) : (
        <input type={type} style={inputStyle} value={editForm[field] || ''}
          onChange={e => setEditForm({ ...editForm, [field]: e.target.value })} />
      )}
    </div>
  );

  // Detail / Edit View
  if (selected) {
    const canEdit = !['completed', 'rejected'].includes(selected.status);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <button onClick={() => { setSelected(null); setEditing(false); }} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12,
            border: `1px solid ${S.cardBorder}`, background: 'transparent', color: S.textSecondary,
            fontWeight: 600, fontSize: 13, cursor: 'pointer',
          }}>← Back to Applications</button>
          <div style={{ display: 'flex', gap: 10 }}>
            {canEdit && !editing && (
              <button onClick={startEditing} style={{
                padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
                boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
              }}>✏️ Edit Application</button>
            )}
            {editing && (
              <>
                <button onClick={() => { setEditing(false); setMsg(''); }} style={{
                  padding: '10px 20px', borderRadius: 12, border: `1px solid ${S.cardBorder}`,
                  background: 'transparent', color: S.textSecondary, fontWeight: 600, fontSize: 13, cursor: 'pointer',
                }}>✕ Cancel</button>
                <button onClick={handleSave} disabled={saving} style={{
                  padding: '10px 20px', borderRadius: 12, border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
                  background: saving ? '#9ca3af' : 'linear-gradient(135deg, #10b981, #059669)', color: '#fff',
                  fontWeight: 600, fontSize: 13, boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                }}>{saving ? 'Saving...' : '💾 Save Changes'}</button>
              </>
            )}
          </div>
        </div>

        {msg && (
          <div style={{
            padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500,
            background: msg.includes('✅') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
            color: msg.includes('✅') ? (S.isDark ? '#34d399' : '#059669') : '#fb7185',
            border: `1px solid ${msg.includes('✅') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
          }}>{msg}</div>
        )}

        {/* Status Banner */}
        <div style={{ ...S.card, padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: S.textMuted, fontWeight: 500, marginBottom: 4 }}>Application</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#6366f1', fontFamily: 'monospace', letterSpacing: 1 }}>{selected.application_number}</div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {selected.tracking_id && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: S.textMuted, fontWeight: 500 }}>Tracking ID</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#10b981', letterSpacing: 2 }}>{selected.tracking_id}</div>
              </div>
            )}
            <span style={S.badge(statusColor[selected.status] || 'blue')}>{selected.status?.replace(/_/g, ' ')}</span>
            <span style={S.badge(payColor[selected.payment_status] || 'yellow')}>Pay: {selected.payment_status || 'pending'}</span>
          </div>
        </div>

        {editing ? (
          /* EDIT MODE */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Personal Details */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>👤 Personal Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                <EditField label="Full Name" field="full_name" />
                <EditField label="Date of Birth" field="date_of_birth" type="date" />
                <EditField label="Gender" field="gender" />
                <EditField label="Nationality" field="nationality" />
                <EditField label="Resident Status" field="resident_status" />
                <EditField label="Aadhar Number" field="aadhar_number" />
                <EditField label="Email" field="email" type="email" />
                <EditField label="Mobile Numbers" field="mobile_numbers" />
                <EditField label="Alternate Mobile" field="alternate_mobile" />
              </div>
            </div>

            {/* Address & Parents */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>🏠 Address & Parent Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ gridColumn: '1 / -1' }}><EditField label="Permanent Address" field="permanent_address" type="textarea" /></div>
                <div style={{ gridColumn: '1 / -1' }}><EditField label="Correspondence Address" field="correspondence_address" type="textarea" /></div>
                <EditField label="Father Name" field="father_name" />
                <EditField label="Father Occupation" field="father_occupation" />
                <EditField label="Father Mobile" field="father_mobile" />
                <EditField label="Father Email" field="father_email" />
                <EditField label="Mother Name" field="mother_name" />
                <EditField label="Mother Contact" field="mother_contact" />
              </div>
            </div>

            {/* Academic Info */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>📚 Academic Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                <EditField label="10th School" field="tenth_school" />
                <EditField label="10th Board" field="tenth_board" />
                <EditField label="10th Year" field="tenth_year" />
                <EditField label="10th Percentage" field="tenth_percentage" />
                <EditField label="12th School" field="twelfth_school" />
                <EditField label="12th Board" field="twelfth_board" />
                <EditField label="12th Year" field="twelfth_year" />
                <EditField label="12th Stream" field="twelfth_stream" />
                <EditField label="12th 1st Year Marks" field="twelfth_first_year_marks" />
                <EditField label="12th Total %" field="twelfth_total_percentage" />
              </div>
            </div>

            {/* Program Preferences */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>🎯 Program Preferences</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                <EditField label="Universities Count" field="universities_count" />
                <EditField label="University 1" field="university_1" />
                <EditField label="University 2" field="university_2" />
                <EditField label="University 3" field="university_3" />
                <EditField label="Course Preference" field="course_preference" />
                <EditField label="Specialization" field="specialization" />
                <EditField label="Admission Mode" field="admission_mode" />
                <EditField label="Hostel Requirement" field="hostel_requirement" />
              </div>
            </div>
          </div>
        ) : (
          /* VIEW MODE */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {/* Personal */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>👤 Personal</h3>
              <InfoRow label="Full Name" value={selected.full_name} />
              <InfoRow label="Date of Birth" value={selected.date_of_birth} />
              <InfoRow label="Gender" value={selected.gender} />
              <InfoRow label="Nationality" value={selected.nationality} />
              <InfoRow label="Resident Status" value={selected.resident_status} />
              <InfoRow label="Aadhar Number" value={selected.aadhar_number} />
              <InfoRow label="Email" value={selected.email} />
              <InfoRow label="Mobile" value={selected.mobile_numbers} />
              <InfoRow label="Alternate Mobile" value={selected.alternate_mobile} />
            </div>

            {/* Address & Parents */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>🏠 Address & Parents</h3>
              <InfoRow label="Permanent Address" value={selected.permanent_address} />
              <InfoRow label="Correspondence" value={selected.correspondence_address} />
              <InfoRow label="Father Name" value={selected.father_name} />
              <InfoRow label="Father Occupation" value={selected.father_occupation} />
              <InfoRow label="Father Mobile" value={selected.father_mobile} />
              <InfoRow label="Father Email" value={selected.father_email} />
              <InfoRow label="Mother Name" value={selected.mother_name} />
              <InfoRow label="Mother Contact" value={selected.mother_contact} />
            </div>

            {/* Academic */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>📚 Academic</h3>
              <InfoRow label="10th School" value={selected.tenth_school} />
              <InfoRow label="10th Board" value={selected.tenth_board} />
              <InfoRow label="10th Year" value={selected.tenth_year} />
              <InfoRow label="10th Percentage" value={selected.tenth_percentage} />
              <InfoRow label="12th School" value={selected.twelfth_school} />
              <InfoRow label="12th Board" value={selected.twelfth_board} />
              <InfoRow label="12th Year" value={selected.twelfth_year} />
              <InfoRow label="12th Stream" value={selected.twelfth_stream} />
              <InfoRow label="12th 1st Year Marks" value={selected.twelfth_first_year_marks} />
              <InfoRow label="12th Total %" value={selected.twelfth_total_percentage} />
            </div>

            {/* Program */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>🎯 Program</h3>
              <InfoRow label="No. of Universities" value={selected.universities_count} />
              <InfoRow label="University 1" value={selected.university_1} />
              <InfoRow label="University 2" value={selected.university_2} />
              <InfoRow label="University 3" value={selected.university_3} />
              <InfoRow label="Course" value={selected.course_preference} />
              <InfoRow label="Specialization" value={selected.specialization} />
              <InfoRow label="Admission Mode" value={selected.admission_mode} />
              <InfoRow label="Hostel" value={selected.hostel_requirement} />
            </div>

            {/* Payment & Dates */}
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>💳 Payment & Status</h3>
              <InfoRow label="Payment Status" value={selected.payment_status} />
              <InfoRow label="Payment Amount" value={selected.payment_amount ? `${cs}${selected.payment_amount}` : null} />
              <InfoRow label="Razorpay ID" value={selected.razorpay_payment_id} />
              <InfoRow label="Submitted" value={selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null} />
              <InfoRow label="Last Updated" value={selected.updatedAt ? new Date(selected.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null} />
              {selected.admin_notes && <InfoRow label="Admin Notes" value={selected.admin_notes} />}
            </div>

            {/* Track CTA */}
            <div style={{ ...S.card, padding: 22, background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(168,85,247,0.04))' }}>
              <h3 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>🔍 Track Your Application</h3>
              <p style={{ color: S.textMuted, fontSize: 12, marginBottom: 14, lineHeight: 1.7 }}>
                Visit the track page with your tracking ID <strong style={{ color: '#10b981', letterSpacing: 1 }}>{selected.tracking_id}</strong> to see real-time status updates.
              </p>
              <Link href={`/track`} style={{
                display: 'inline-flex', padding: '10px 20px', borderRadius: 12,
                background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff',
                fontWeight: 600, fontSize: 13, textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
              }}>🔍 Go to Track Page →</Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Applications List
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>My Applications</h2>
        <Link href="/apply" style={{ padding: '10px 20px', borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none', border: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>+ New Application</Link>
      </div>
      {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : apps.length === 0 ? (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 16 }}>📋</span>
          <p style={{ color: S.textMuted, fontSize: 15, marginBottom: 8 }}>No applications yet.</p>
          <p style={{ color: S.textMuted, fontSize: 13, marginBottom: 20 }}>Start by filling the application form to apply to multiple universities!</p>
          <Link href="/apply" style={{ display: 'inline-block', marginTop: 8, padding: '12px 28px', borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>📝 Apply Now</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {apps.map((a: any) => (
            <div key={a.id} onClick={() => openDetail(a)} style={{ ...S.card, padding: 22, transition: 'all 0.2s', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.transform = 'translateX(0)'; }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ color: S.textPrimary, fontWeight: 700, fontFamily: 'monospace', fontSize: 14 }}>{a.application_number}</span>
                    <span style={S.badge(statusColor[a.status] || 'blue')}>{a.status?.replace(/_/g, ' ')}</span>
                    <span style={S.badge(payColor[a.payment_status] || 'yellow')}>{a.payment_status || 'pending'}</span>
                  </div>
                  <div style={{ color: S.textPrimary, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{a.full_name}</div>
                  <div style={{ color: S.textMuted, fontSize: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span>🎯 {a.course_preference} — {a.specialization}</span>
                    <span>🏛️ {a.university_1}{a.university_2 ? `, ${a.university_2}` : ''}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {a.tracking_id && (
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#10b981', letterSpacing: 1, marginBottom: 4 }}>
                      ID: {a.tracking_id}
                    </div>
                  )}
                  <div style={{ color: S.textMuted, fontSize: 11 }}>
                    {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <div style={{ color: '#6366f1', fontSize: 11, fontWeight: 600, marginTop: 4 }}>View Details →</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===== MY UNIVERSITIES TAB ===== */
function MyUniversitiesTab({ S }: { S: any }) {
  const [appliedUnis, setAppliedUnis] = useState<any[]>([]);
  const [cartUnis, setCartUnis] = useState<any[]>([]);
  const [allUnis, setAllUnis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUni, setSelectedUni] = useState<any>(null);
  const [tab, setTab] = useState<'applied' | 'cart' | 'browse'>('applied');
  const cs = S.cs || '₹';

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace('/api', '');

  useEffect(() => {
    (async () => {
      // 1. Fetch student's applications to get applied university names
      const appR = await api('/master-applications/my');
      const myApps = appR.data || [];

      // Extract unique university names from applications
      const appliedNames = new Set<string>();
      myApps.forEach((a: any) => {
        if (a.university_1) appliedNames.add(a.university_1);
        if (a.university_2) appliedNames.add(a.university_2);
        if (a.university_3) appliedNames.add(a.university_3);
      });

      // 2. Fetch all universities
      const uniR = await api('/universities?limit=200');
      const allU = uniR.data?.universities || uniR.data || [];
      setAllUnis(allU);

      // 3. Match applied universities
      const applied = allU.filter((u: any) => appliedNames.has(u.name)).map((u: any) => {
        const relatedApps = myApps.filter((a: any) => a.university_1 === u.name || a.university_2 === u.name || a.university_3 === u.name);
        return { ...u, applications: relatedApps };
      });
      setAppliedUnis(applied);

      // 4. Get cart items from localStorage
      try {
        const cartIds = JSON.parse(localStorage.getItem('w2v_cart') || '[]');
        const cartU = allU.filter((u: any) => cartIds.includes(u.id?.toString()) || cartIds.includes(u.id));
        setCartUnis(cartU);
      } catch { setCartUnis([]); }

      setLoading(false);
    })();
  }, []);

  const formatFee = (amount: number, currency?: string) => {
    if (!amount) return 'N/A';
    const sym: Record<string, string> = { INR: '₹', USD: '$', GBP: '£', EUR: '€' };
    return `${sym[currency || 'INR'] || cs}${Number(amount).toLocaleString()}`;
  };

  const filteredBrowse = allUnis.filter((u: any) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name?.toLowerCase().includes(q) || u.city?.toLowerCase().includes(q) || u.country?.toLowerCase().includes(q);
  });

  // Detail view
  if (selectedUni) {
    const u = selectedUni;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <button onClick={() => setSelectedUni(null)} style={{
          alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', borderRadius: 12, border: `1px solid ${S.cardBorder}`,
          background: 'transparent', color: S.textSecondary, fontWeight: 600, fontSize: 13, cursor: 'pointer',
        }}>← Back to Universities</button>

        {/* Hero Card */}
        <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ height: 120, background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1), rgba(6,182,212,0.08))', position: 'relative', display: 'flex', alignItems: 'flex-end', padding: '0 28px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, transform: 'translateY(30px)' }}>
              <div style={{
                width: 72, height: 72, borderRadius: 18, background: S.isDark ? '#1e1b4b' : '#fff',
                border: `3px solid ${S.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden',
              }}>
                {u.logo ? (
                  <img src={u.logo.startsWith('http') ? u.logo : `${API_BASE}${u.logo}`} alt={u.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 28, fontWeight: 800, color: '#818cf8' }}>{u.name?.[0]}</span>
                )}
              </div>
              <div>
                <h2 style={{ color: S.textPrimary, fontSize: 22, fontWeight: 800, margin: 0 }}>{u.name}</h2>
                <p style={{ color: S.textMuted, fontSize: 13, margin: 0 }}>📍 {u.city}{u.state ? `, ${u.state}` : ''}, {u.country}</p>
              </div>
            </div>
          </div>
          <div style={{ padding: '40px 28px 28px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {u.ranking && <span style={S.badge('purple')}>#{u.ranking} {u.ranking_source || 'NIRF'}</span>}
            <span style={S.badge('cyan')}>{u.type}</span>
            {u.naac_rating && <span style={S.badge('green')}>NAAC {u.naac_rating}</span>}
            {u.scholarships_available && <span style={S.badge('yellow')}>🎓 Scholarships</span>}
            {u.established_year && <span style={S.badge('blue')}>Est. {u.established_year}</span>}
          </div>
        </div>

        {/* Info Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {/* Fees */}
          <div style={{ ...S.card, padding: 24 }}>
            <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14 }}>💰 Fees</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: S.textMuted, fontSize: 12 }}>Application Fee</span>
                <span style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700 }}>{u.application_fee == 0 ? 'Free' : formatFee(u.application_fee, u.application_fee_currency)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: S.textMuted, fontSize: 12 }}>Tuition (Min)</span>
                <span style={{ color: '#6366f1', fontSize: 14, fontWeight: 700 }}>{formatFee(u.tuition_fee_min, u.tuition_fee_currency)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: S.textMuted, fontSize: 12 }}>Tuition (Max)</span>
                <span style={{ color: '#6366f1', fontSize: 14, fontWeight: 700 }}>{formatFee(u.tuition_fee_max, u.tuition_fee_currency)}</span>
              </div>
              {u.acceptance_rate && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: S.textMuted, fontSize: 12 }}>Acceptance Rate</span>
                  <span style={{ color: '#10b981', fontSize: 14, fontWeight: 700 }}>{u.acceptance_rate}%</span>
                </div>
              )}
            </div>
          </div>

          {/* Courses */}
          <div style={{ ...S.card, padding: 24 }}>
            <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📚 Courses ({u.courses?.length || 0})</h3>
            {u.courses?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
                {u.courses.map((c: any) => (
                  <div key={c.id} style={{ padding: '8px 12px', borderRadius: 10, background: S.isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.04)', border: `1px solid ${S.cardBorder}` }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: S.textPrimary }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: S.textMuted, display: 'flex', gap: 12, marginTop: 4 }}>
                      {c.duration && <span>⏱️ {c.duration}</span>}
                      {c.level && <span style={{ textTransform: 'capitalize' }}>📋 {c.level}</span>}
                      {c.tuition_fee && <span>💰 {formatFee(c.tuition_fee, c.tuition_fee_currency)}/{c.fee_per || 'yr'}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: S.textMuted, fontSize: 13, textAlign: 'center', padding: 20 }}>No courses listed</p>
            )}
          </div>

          {/* Application Status (if applied) */}
          {u.applications?.length > 0 && (
            <div style={{ ...S.card, padding: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📋 Your Applications</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {u.applications.map((a: any) => (
                  <div key={a.id} style={{ padding: '10px 14px', borderRadius: 10, background: S.isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.04)', border: `1px solid rgba(16,185,129,0.12)` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: '#6366f1' }}>{a.application_number}</span>
                      <span style={S.badge(a.status === 'completed' ? 'green' : a.status === 'rejected' ? 'red' : 'blue')}>{a.status?.replace(/_/g, ' ')}</span>
                    </div>
                    <div style={{ fontSize: 11, color: S.textMuted }}>
                      {a.tracking_id && <span>ID: <strong style={{ color: '#10b981' }}>{a.tracking_id}</strong> • </span>}
                      {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overview */}
          {u.overview && (
            <div style={{ ...S.card, padding: 24, gridColumn: '1 / -1' }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📖 Overview</h3>
              <p style={{ color: S.textMuted, fontSize: 13, lineHeight: 1.8, whiteSpace: 'pre-line' }}>{u.overview}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href={`/universities/${u.slug}`} style={{
            padding: '12px 24px', borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none',
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
          }}>🏛️ View Full Profile</Link>
          <Link href="/apply" style={{
            padding: '12px 24px', borderRadius: 12, border: `1px solid ${S.cardBorder}`,
            background: 'transparent', color: S.textSecondary, fontWeight: 600, fontSize: 13, textDecoration: 'none',
          }}>📝 Apply Now</Link>
        </div>
      </div>
    );
  }

  // Tabs and List View
  const tabs = [
    { key: 'applied', label: '📋 Applied', count: appliedUnis.length },
    { key: 'cart', label: '🛒 In Cart', count: cartUnis.length },
    { key: 'browse', label: '🔍 Browse All', count: allUnis.length },
  ];

  const currentList = tab === 'applied' ? appliedUnis : tab === 'cart' ? cartUnis : filteredBrowse;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>My Universities</h2>
        <Link href="/universities" style={{ padding: '10px 20px', borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13, textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>Browse All →</Link>
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)} style={{
            padding: '10px 18px', borderRadius: 12, border: `1.5px solid ${tab === t.key ? '#6366f1' : S.cardBorder}`,
            background: tab === t.key ? (S.isDark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.06)') : 'transparent',
            color: tab === t.key ? '#6366f1' : S.textMuted, fontWeight: 600, fontSize: 13, cursor: 'pointer',
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {t.label}
            <span style={{
              padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
              background: tab === t.key ? '#6366f1' : S.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
              color: tab === t.key ? '#fff' : S.textMuted,
            }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Search (Only in Browse tab) */}
      {tab === 'browse' && (
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 16, opacity: 0.4, pointerEvents: 'none' }}>🔍</span>
          <input type="text" placeholder="Search universities by name, city, country..." value={search} onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px 12px 44px', borderRadius: 14, fontSize: 13,
              border: `1.5px solid ${S.cardBorder}`, background: S.isDark ? 'rgba(255,255,255,0.03)' : '#f8f9ff',
              color: S.textPrimary, outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.08)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
      )}

      {/* University List */}
      {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : currentList.length === 0 ? (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 16 }}>
            {tab === 'applied' ? '📋' : tab === 'cart' ? '🛒' : '🔍'}
          </span>
          <p style={{ color: S.textMuted, fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
            {tab === 'applied' ? 'No applications yet' : tab === 'cart' ? 'Your cart is empty' : 'No universities found'}
          </p>
          <p style={{ color: S.textMuted, fontSize: 13, marginBottom: 20 }}>
            {tab === 'applied' ? 'Submit an application to see your universities here.' : tab === 'cart' ? 'Browse universities and add them to your cart.' : 'Try adjusting your search.'}
          </p>
          {tab !== 'browse' && (
            <Link href={tab === 'applied' ? '/apply' : '/universities'} style={{
              display: 'inline-block', padding: '12px 28px', borderRadius: 12,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff',
              fontWeight: 600, fontSize: 13, textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
            }}>{tab === 'applied' ? '📝 Apply Now' : '🔍 Browse Universities'}</Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {currentList.map((u: any) => (
            <div key={u.id} onClick={() => setSelectedUni(u)} style={{
              ...S.card, padding: 22, cursor: 'pointer', transition: 'all 0.3s',
              position: 'relative', overflow: 'hidden',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.boxShadow = S.isDark ? '0 12px 40px rgba(99,102,241,0.12)' : '0 12px 40px rgba(99,102,241,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.boxShadow = ''; }}>
              {/* Accent stripe */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: u.applications?.length ? 'linear-gradient(90deg, #10b981, #059669, transparent)' : 'linear-gradient(90deg, #6366f1, #a855f7, transparent)', opacity: 0.6 }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, overflow: 'hidden',
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(168,85,247,0.12))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {u.logo ? (
                    <img src={u.logo.startsWith('http') ? u.logo : `${API_BASE}${u.logo}`} alt={u.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 20, fontWeight: 800, color: '#818cf8' }}>{u.name?.[0]}</span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</div>
                  <div style={{ color: S.textMuted, fontSize: 12 }}>📍 {u.city}{u.state ? `, ${u.state}` : ''}, {u.country}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {u.ranking && <span style={S.badge('purple')}>#{u.ranking} {u.ranking_source || 'NIRF'}</span>}
                <span style={S.badge('cyan')}>{u.type}</span>
                {u.scholarships_available && <span style={S.badge('green')}>Scholarships</span>}
                {u.naac_rating && <span style={S.badge('yellow')}>NAAC {u.naac_rating}</span>}
              </div>

              {/* Applied indicator */}
              {u.applications?.length > 0 && (
                <div style={{
                  padding: '6px 12px', borderRadius: 8, marginBottom: 10, fontSize: 11, fontWeight: 600,
                  background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#10b981',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  ✅ Applied ({u.applications.length} application{u.applications.length > 1 ? 's' : ''})
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: S.textMuted, fontSize: 11 }}>
                  Fee: {formatFee(u.tuition_fee_min, u.tuition_fee_currency)} - {formatFee(u.tuition_fee_max, u.tuition_fee_currency)}
                </span>
                <span style={{ color: S.textMuted, fontSize: 11 }}>{u.courses?.length || 0} courses</span>
              </div>

              <div style={{ color: '#6366f1', fontSize: 11, fontWeight: 600, marginTop: 8, textAlign: 'right' }}>View Details →</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===== DOCUMENTS TAB ===== */
function DocumentsTab({ S }: { S: any }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadType, setUploadType] = useState('other');
  const [uploadMsg, setUploadMsg] = useState('');

  const loadDocs = useCallback(async () => {
    const r = await api('/documents/my');
    setDocs(r.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadDocs(); }, [loadDocs]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadMsg('');
    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('type', uploadType);
        formData.append('name', files[i].name);
        const token = getToken();
        await fetch(`${API}/documents/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
      }
      setUploadMsg(`${files.length} document(s) uploaded successfully!`);
      setShowUpload(false);
      setUploadType('other');
      await loadDocs();
    } catch {
      setUploadMsg('Upload failed. Please try again.');
    }
    setUploading(false);
    e.target.value = '';
    setTimeout(() => setUploadMsg(''), 4000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    const r = await api(`/documents/${id}`, { method: 'DELETE' });
    if (r.success) {
      setDocs(prev => prev.filter(d => d.id !== id));
      setUploadMsg('Document deleted.');
      setTimeout(() => setUploadMsg(''), 3000);
    }
  };

  const typeIcons: Record<string, string> = {
    passport: '🛂', transcript: '📜', certificate_10th: '🎓', certificate_12th: '🎓',
    bachelors_degree: '📚', masters_degree: '📚', sop: '📝', recommendation_letter: '✉️',
    resume: '📄', ielts: '🅰️', toefl: '🅱️', gre: '📊', gmat: '📊', photo: '📸', other: '📎',
  };

  const docTypes = [
    'passport', 'transcript', 'certificate_10th', 'certificate_12th',
    'bachelors_degree', 'masters_degree', 'sop', 'recommendation_letter',
    'resume', 'ielts', 'toefl', 'gre', 'gmat', 'photo', 'other',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>My Documents</h2>
        <button onClick={() => setShowUpload(!showUpload)} style={{
          padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
          boxShadow: '0 4px 16px rgba(99,102,241,0.3)', transition: 'all 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >+ Upload Document</button>
      </div>

      {uploadMsg && (
        <div style={{
          padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500,
          background: uploadMsg.includes('success') || uploadMsg.includes('deleted') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
          color: uploadMsg.includes('success') || uploadMsg.includes('deleted') ? (S.isDark ? '#34d399' : '#059669') : '#fb7185',
          border: `1px solid ${uploadMsg.includes('success') || uploadMsg.includes('deleted') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
        }}>{uploadMsg}</div>
      )}

      {showUpload && (
        <div style={{ ...S.card, padding: 28 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Upload New Document</h3>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Document Type</label>
              <select value={uploadType} onChange={e => setUploadType(e.target.value)} style={{
                width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${S.inputBorder}`,
                background: S.inputBg, color: S.textPrimary, fontSize: 13, outline: 'none', cursor: 'pointer',
              }}>
                {docTypes.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 12,
                background: S.isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)',
                border: `1px dashed ${S.isDark ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.2)'}`,
                color: S.isDark ? '#a5b4fc' : '#4f46e5', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s',
              }}>
                {uploading ? '⏳ Uploading...' : '📎 Choose File(s)'}
                <input type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
              </label>
            </div>
          </div>
          <p style={{ color: S.textMuted, fontSize: 11, marginTop: 10 }}>Supported: PDF, DOC, DOCX, JPG, PNG, WEBP • Max 10MB per file</p>
        </div>
      )}

      {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : docs.length === 0 ? (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 16 }}>📁</span>
          <p style={{ color: S.textMuted, fontSize: 15, marginBottom: 16 }}>No documents uploaded yet.</p>
          <button onClick={() => setShowUpload(true)} style={{
            padding: '10px 24px', borderRadius: 12, border: 'none', cursor: 'pointer',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
          }}>Upload Your First Document</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {docs.map((d: any) => (
            <div key={d.id} style={{ ...S.card, padding: 20, display: 'flex', alignItems: 'flex-start', gap: 14, transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: 22 }}>{typeIcons[d.type] || '📄'}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.original_name || d.name}</div>
                <div style={{ color: S.textMuted, fontSize: 11, marginTop: 4 }}>
                  {d.file_size ? `${(d.file_size / 1024 / 1024).toFixed(1)} MB` : '-'} • {d.type?.replace(/_/g, ' ')}
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={S.badge(d.is_verified ? 'green' : 'yellow')}>{d.is_verified ? '✓ Verified' : '⏳ Pending'}</span>
                  <button onClick={() => handleDelete(d.id)} style={{
                    background: 'none', border: 'none', color: '#fb7185', fontSize: 11, fontWeight: 500,
                    cursor: 'pointer', padding: '2px 6px', borderRadius: 6, transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(251,113,133,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >🗑 Delete</button>
                  <a href={`${API}/documents/download/${d.id}?token=${getToken()}`} target="_blank" rel="noreferrer" style={{
                    color: S.isDark ? '#818cf8' : '#4f46e5', fontSize: 11, fontWeight: 500, textDecoration: 'none',
                    padding: '2px 6px', borderRadius: 6, transition: 'all 0.2s',
                  }}>⬇ Download</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===== PAYMENTS TAB ===== */
function PaymentsTab({ S }: { S: any }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const cs = S.cs || '₹';

  useEffect(() => { (async () => { const r = await api('/payments/history'); setPayments(r.data || []); setLoading(false); })(); }, []);

  const total = payments.filter(p => p.status === 'completed').reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
  const completed = payments.filter(p => p.status === 'completed').length;
  const pending = payments.filter(p => p.status === 'pending' || p.status === 'created').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Payment History</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { icon: '💰', label: 'Total Paid', value: `${cs}${total.toLocaleString()}`, gradient: 'linear-gradient(135deg, #10b981, #34d399)', glow: 'rgba(16,185,129,0.15)' },
          { icon: '✅', label: 'Completed', value: String(completed), gradient: 'linear-gradient(135deg, #6366f1, #a855f7)', glow: 'rgba(99,102,241,0.15)' },
          { icon: '⏳', label: 'Pending', value: String(pending), gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)', glow: 'rgba(245,158,11,0.15)' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: 22, position: 'relative', overflow: 'hidden', transition: 'all 0.3s', cursor: 'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 12px 32px ${s.glow}`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
            {/* Accent stripe */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.gradient }} />
            <div style={{ position: 'absolute', top: -14, right: -14, width: 60, height: 60, borderRadius: '50%', background: s.gradient, opacity: 0.12 }} />
            <span style={{ fontSize: 24 }}>{s.icon}</span>
            <div style={{ fontSize: 26, fontWeight: 800, color: S.textPrimary, marginTop: 6 }}>{s.value}</div>
            <div style={{ color: S.textMuted, fontSize: 11, fontWeight: 500, textTransform: 'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : payments.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>No payments yet</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.cardBorder}` }}>
              {['Date', 'Description', 'Amount', 'Method', 'Status'].map(h => (
                <th key={h} style={{ padding: '14px 20px', color: S.textMuted, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {payments.map((p: any) => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${S.cardBorder}`, transition: 'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = S.hoverBg}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 20px', color: S.textSecondary, fontSize: 13 }}>{new Date(p.paid_at || p.createdAt || p.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 20px', color: S.textPrimary, fontSize: 13, fontWeight: 500 }}>{p.description || 'Application Fee'}</td>
                  <td style={{ padding: '14px 20px', color: S.textPrimary, fontSize: 14, fontWeight: 700 }}>{cs}{parseFloat(p.amount || 0).toLocaleString()}</td>
                  <td style={{ padding: '14px 20px' }}><span style={S.badge('purple')}>{p.payment_method || p.gateway}</span></td>
                  <td style={{ padding: '14px 20px' }}><span style={S.badge(p.status === 'completed' ? 'green' : p.status === 'failed' ? 'red' : 'yellow')}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ===== PROFILE TAB ===== */
function ProfileTab({ S, user, setUser }: { S: any; user: any; setUser: (u: any) => void }) {
  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', country: '', city: '', nationality: '', bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

  useEffect(() => {
    if (user) setForm({ 
      first_name: user.first_name || '', 
      last_name: user.last_name || '', 
      phone: user.phone || '', 
      country: user.country || '', 
      city: user.city || '', 
      nationality: user.nationality || '',
      bank_name: user.bank_name || '',
      bank_account_number: user.bank_account_number || '',
      bank_ifsc: user.bank_ifsc || '',
      bank_full_name: user.bank_full_name || ''
    });
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    const r = await api('/auth/profile', { method: 'PUT', body: JSON.stringify(form) });
    if (r.success) {
      setMsg('Profile updated successfully!');
      const updated = { ...user, ...form };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    } else setMsg(r.message || 'Error updating profile');
    setSaving(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMsg('Photo must be less than 5MB.'); setTimeout(() => setMsg(''), 4000); return;
    }
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const fd = new FormData();
      fd.append('photo', file);
      const res = await fetch(`${API_BASE}/auth/profile/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setMsg('Profile photo updated!');
        const updated = { ...user, profile_image: data.data.profile_image };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      } else {
        setMsg(data.message || 'Photo upload failed.');
      }
    } catch {
      setMsg('Failed to upload photo.');
    }
    setUploading(false);
    setTimeout(() => setMsg(''), 3000);
    e.target.value = '';
  };

  const photoUrl = user?.profile_image
    ? `${API_BASE.replace('/api', '')}${user.profile_image}`
    : null;

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12, border: `1px solid ${S.inputBorder}`,
    background: S.inputBg, color: S.textPrimary, fontSize: 14, outline: 'none', transition: 'all 0.2s',
  };

  return (
    <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Profile Settings</h2>
      {msg && <div style={{ padding: '12px 18px', borderRadius: 12, background: msg.includes('success') || msg.includes('updated') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)', color: msg.includes('success') || msg.includes('updated') ? '#34d399' : '#fb7185', fontSize: 13, fontWeight: 500, border: `1px solid ${msg.includes('success') || msg.includes('updated') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}` }}>{msg}</div>}
      <div style={{ ...S.card, padding: 32 }}>
        {/* Profile Photo + Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
          <div style={{ position: 'relative' }}>
            <label style={{ cursor: 'pointer', display: 'block' }}>
              <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handlePhotoUpload} />
              {photoUrl ? (
                <img src={photoUrl} alt="Profile" style={{
                  width: 80, height: 80, borderRadius: 22, objectFit: 'cover',
                  border: '3px solid rgba(99,102,241,0.2)',
                  boxShadow: '0 8px 24px rgba(99,102,241,0.2)',
                }} />
              ) : (
                <div style={{
                  width: 80, height: 80, borderRadius: 22,
                  background: 'linear-gradient(135deg, #6366f1, #a855f7, #06b6d4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(99,102,241,0.3)',
                }}>
                  <span style={{ color: '#fff', fontSize: 30, fontWeight: 800 }}>{user?.first_name?.[0] || 'S'}</span>
                </div>
              )}
              {/* Camera overlay */}
              <div style={{
                position: 'absolute', bottom: -2, right: -2,
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid white', boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
                cursor: 'pointer',
              }}>
                {uploading ? (
                  <div style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                ) : (
                  <span style={{ color: '#fff', fontSize: 13 }}>📷</span>
                )}
              </div>
            </label>
          </div>
          <div>
            <div style={{ color: S.textPrimary, fontSize: 18, fontWeight: 700 }}>{user?.first_name} {user?.last_name}</div>
            <div style={{ color: S.textMuted, fontSize: 13, marginTop: 2 }}>{user?.email}</div>
            <div style={{ color: S.textMuted, fontSize: 11, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 12 }}>📷</span> Click photo to change
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: 'First Name', key: 'first_name' }, { label: 'Last Name', key: 'last_name' },
            { label: 'Phone', key: 'phone' }, { label: 'Country', key: 'country' },
            { label: 'City', key: 'city' }, { label: 'Nationality', key: 'nationality' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>{f.label}</label>
              <input style={inputStyle} value={(form as any)[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                onFocus={e => { e.currentTarget.style.borderColor = '#818cf8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = S.inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
          <div>
            <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Email</label>
            <input style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} value={user?.email || ''} disabled />
          </div>
        </div>

        <div style={{ marginTop: 24, padding: '20px', background: S.hoverBg, borderRadius: 16, border: `1px solid ${S.cardBorder}` }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: S.textPrimary, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><span>🏦</span> Banking Details</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: 'Bank Name', key: 'bank_name', placeholder: 'e.g. HDFC Bank' },
              { label: 'Account Number', key: 'bank_account_number', placeholder: 'Your Account No.' },
              { label: 'IFSC Code', key: 'bank_ifsc', placeholder: 'IFSC Code' },
              { label: 'Full Name (As in Bank)', key: 'bank_full_name', placeholder: 'Full Name' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>{f.label}</label>
                <input style={inputStyle} value={(form as any)[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder}
                  onFocus={e => { e.currentTarget.style.borderColor = '#818cf8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = S.inputBorder; e.currentTarget.style.boxShadow = 'none'; }} />
              </div>
            ))}
          </div>
        </div>
        <button onClick={handleSave} disabled={saving} style={{
          marginTop: 24, padding: '12px 32px', borderRadius: 12, border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 14,
          opacity: saving ? 0.7 : 1, transition: 'all 0.3s', boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
        }}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}


/* ===== MESSAGES TAB ===== */
function MessagesTab({ S }: { S: any }) {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const chatEndRef = useCallback((node: HTMLDivElement | null) => { node?.scrollIntoView({ behavior: 'smooth' }); }, []);

  const loadConversations = useCallback(async () => {
    const r = await api('/messages/student/conversations');
    setConversations(r.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadConversations(); const t = setInterval(loadConversations, 15000); return () => clearInterval(t); }, [loadConversations]);

  const openThread = async (conv: any) => {
    setSelectedAdmin({ id: conv.admin_id, name: conv.admin_name, role: conv.admin_role });
    const r = await api(`/messages/student/thread/${conv.admin_id}`);
    setMessages(r.data || []);
    loadConversations();
  };

  const handleSend = async () => {
    if (!newMsg.trim()) return;
    setSending(true);
    const adminId = selectedAdmin?.id;
    await api('/messages/student/send', { method: 'POST', body: JSON.stringify({ content: newMsg.trim(), admin_id: adminId || undefined }) });
    setNewMsg('');
    if (adminId) {
      const r = await api(`/messages/student/thread/${adminId}`);
      setMessages(r.data || []);
    }
    loadConversations();
    setSending(false);
  };

  // Auto-refresh active thread
  useEffect(() => {
    if (!selectedAdmin) return;
    const t = setInterval(async () => {
      const r = await api(`/messages/student/thread/${selectedAdmin.id}`);
      setMessages(r.data || []);
    }, 10000);
    return () => clearInterval(t);
  }, [selectedAdmin]);

  const formatTime = (d: string) => {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const totalUnread = conversations.reduce((s, c) => s + (c.unread || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, height: 'calc(100vh - 160px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>💬 Messages</h2>
          {totalUnread > 0 && <span style={{ background: '#6366f1', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>{totalUnread}</span>}
        </div>
        {!selectedAdmin && conversations.length === 0 && (
          <button onClick={async () => {
            setSending(true);
            await api('/messages/student/send', { method: 'POST', body: JSON.stringify({ content: 'Hello! I need help with my application.', subject: 'Application Help' }) });
            await loadConversations();
            setSending(false);
          }} style={{
            padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)', opacity: sending ? 0.6 : 1,
          }}>{sending ? 'Starting...' : '+ Start Conversation'}</button>
        )}
      </div>

      <div style={{ display: 'flex', flex: 1, gap: 0, overflow: 'hidden', borderRadius: 16, border: `1px solid ${S.cardBorder}`, background: S.cardBg }}>
        {/* Conversations */}
        <div style={{ width: 280, borderRight: `1px solid ${S.cardBorder}`, display: 'flex', flexDirection: 'column', background: S.hoverBg }}>
          <div style={{ padding: 14, borderBottom: `1px solid ${S.cardBorder}`, fontWeight: 700, fontSize: 13, color: S.textPrimary }}>
            📋 Conversations ({conversations.length})
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? <div style={{ padding: 30, textAlign: 'center', color: S.textMuted, fontSize: 12 }}>Loading...</div>
            : conversations.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center', color: S.textMuted, fontSize: 12 }}>
                No conversations yet.<br />Click &quot;Start Conversation&quot; above.
              </div>
            ) : conversations.map(c => (
              <div key={c.admin_id} onClick={() => openThread(c)} style={{
                padding: '12px 14px', cursor: 'pointer', borderBottom: `1px solid ${S.cardBorder}`,
                background: selectedAdmin?.id === c.admin_id ? 'rgba(99,102,241,0.08)' : 'transparent',
                borderLeft: selectedAdmin?.id === c.admin_id ? '3px solid #6366f1' : '3px solid transparent',
                transition: 'all 0.2s',
              }}
                onMouseEnter={e => { if (selectedAdmin?.id !== c.admin_id) e.currentTarget.style.background = S.hoverBg; }}
                onMouseLeave={e => { if (selectedAdmin?.id !== c.admin_id) e.currentTarget.style.background = 'transparent'; }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: c.unread > 0 ? 700 : 600, fontSize: 13, color: S.textPrimary }}>{c.admin_name}</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 10, color: S.textMuted }}>{formatTime(c.last_message_at)}</span>
                    {c.unread > 0 && <span style={{ background: '#6366f1', color: 'white', fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 8 }}>{c.unread}</span>}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: S.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.last_message?.substring(0, 50)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedAdmin ? (
            <>
              <div style={{ padding: '12px 20px', borderBottom: `1px solid ${S.cardBorder}`, display: 'flex', alignItems: 'center', gap: 10, background: S.hoverBg }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>{selectedAdmin.name?.[0]}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: S.textPrimary }}>{selectedAdmin.name}</div>
                  <div style={{ fontSize: 10, color: S.textMuted, textTransform: 'capitalize' }}>{selectedAdmin.role?.replace('_', ' ')}</div>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.length === 0 && <div style={{ textAlign: 'center', color: S.textMuted, fontSize: 13, padding: 40 }}>No messages yet.</div>}
                {messages.map((m: any) => {
                  const isMe = m.sender_type === 'student';
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: '70%', padding: '10px 16px',
                        borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isMe ? 'linear-gradient(135deg, #6366f1, #a855f7)' : S.hoverBg,
                        color: isMe ? 'white' : S.textPrimary,
                        border: isMe ? 'none' : `1px solid ${S.cardBorder}`,
                        fontSize: 13, lineHeight: 1.5,
                      }}>
                        <div>{m.content}</div>
                        <div style={{ fontSize: 10, marginTop: 6, opacity: 0.6, textAlign: 'right' }}>
                          {formatTime(m.created_at)}
                          {isMe && m.is_read && ' ✓✓'}
                          {isMe && !m.is_read && ' ✓'}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>
              <div style={{ padding: '12px 20px', borderTop: `1px solid ${S.cardBorder}`, display: 'flex', gap: 10, background: S.hoverBg }}>
                <input placeholder="Type your message..." style={{ flex: 1, padding: '10px 14px', borderRadius: 12, border: `1px solid ${S.inputBorder}`, background: S.inputBg, color: S.textPrimary, fontSize: 13, outline: 'none' }}
                  value={newMsg} onChange={e => setNewMsg(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  disabled={sending} />
                <button onClick={handleSend} disabled={sending || !newMsg.trim()} style={{
                  padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer',
                  background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
                  opacity: sending || !newMsg.trim() ? 0.5 : 1,
                }}>{sending ? '...' : 'Send →'}</button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: S.textMuted }}>
              <span style={{ fontSize: 48 }}>💬</span>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Select a conversation</div>
              <div style={{ fontSize: 13 }}>or start a new one with your counselor</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===== LOANS TAB ===== */
function LoansTab({ S }: { S: any }) {
  const [showForm, setShowForm] = useState(false);
  const [loans, setLoans] = useState<any[]>([]);
  const [form, setForm] = useState({ amount: '', purpose: 'tuition', university: '', notes: '' });
  const [msg, setMsg] = useState('');
  const cs = S.cs || '₹';

  const handleSubmit = () => {
    if (!form.amount || !form.university) { setMsg('Please fill required fields.'); setTimeout(() => setMsg(''), 3000); return; }
    const newLoan = {
      id: Date.now(), amount: form.amount, purpose: form.purpose, university: form.university,
      notes: form.notes, status: 'under_review', created_at: new Date().toISOString(),
    };
    setLoans(prev => [newLoan, ...prev]);
    setShowForm(false);
    setForm({ amount: '', purpose: 'tuition', university: '', notes: '' });
    setMsg('Loan request submitted successfully! Our team will contact you shortly.');
    setTimeout(() => setMsg(''), 5000);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${S.inputBorder}`,
    background: S.inputBg, color: S.textPrimary, fontSize: 13, outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Loan Requests</h2>
        <button onClick={() => setShowForm(!showForm)} style={{
          padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
          boxShadow: '0 4px 16px rgba(99,102,241,0.3)', transition: 'all 0.2s',
        }}>+ Request Loan</button>
      </div>

      {msg && (
        <div style={{
          padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500,
          background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
          color: msg.includes('success') ? (S.isDark ? '#34d399' : '#059669') : '#fb7185',
          border: `1px solid ${msg.includes('success') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
        }}>{msg}</div>
      )}

      {showForm && (
        <div style={{ ...S.card, padding: 28 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Request Education Loan</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Loan Amount (USD) *</label>
              <input type="number" style={inputStyle} placeholder="e.g. 25000" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Purpose</label>
              <select value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} style={inputStyle}>
                <option value="tuition">Tuition Fees</option>
                <option value="living">Living Expenses</option>
                <option value="both">Tuition + Living</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>University Name *</label>
              <input style={inputStyle} placeholder="e.g. Harvard University" value={form.university} onChange={e => setForm({ ...form, university: e.target.value })} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Additional Notes</label>
              <input style={inputStyle} placeholder="Any specific requirements" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button onClick={handleSubmit} style={{
              padding: '10px 24px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
              boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
            }}>Submit Request</button>
            <button onClick={() => setShowForm(false)} style={{
              padding: '10px 24px', borderRadius: 12, border: `1px solid ${S.cardBorder}`, background: 'transparent',
              color: S.textSecondary, fontWeight: 500, fontSize: 13, cursor: 'pointer',
            }}>Cancel</button>
          </div>
        </div>
      )}

      {loans.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {loans.map((loan: any) => (
            <div key={loan.id} style={{ ...S.card, padding: 22, transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateX(3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.transform = 'translateX(0)'; }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{cs}{Number(loan.amount).toLocaleString()} — {loan.university}</div>
                  <div style={{ color: S.textMuted, fontSize: 12 }}>Purpose: {loan.purpose} • Submitted: {new Date(loan.created_at).toLocaleDateString()}</div>
                </div>
                <span style={S.badge('purple')}>{loan.status?.replace(/_/g, ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 52, display: 'block', marginBottom: 16 }}>🏦</span>
          <div style={{ color: S.textPrimary, fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No Loan Requests</div>
          <p style={{ color: S.textMuted, fontSize: 13, maxWidth: 360, margin: '0 auto', marginBottom: 20 }}>Apply for education loans to fund your international education.</p>
          <button onClick={() => setShowForm(true)} style={{
            padding: '10px 24px', borderRadius: 12, border: 'none', cursor: 'pointer',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', fontWeight: 600, fontSize: 13,
            boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
          }}>Request Your First Loan</button>
        </div>
      )}
    </div>
  );
}

/* ===== RECEIPTS TAB ===== */
function ReceiptsTab({ S }: { S: any }) {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace('/api', '');

  useEffect(() => {
    (async () => {
      const r = await api('/receipts/my-receipts');
      if (r.success) setReceipts(r.data);
      setLoading(false);
    })();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Admission Confirmation Receipts</h2>
      
      {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : receipts.length === 0 ? (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 52, display: 'block', marginBottom: 16 }}>🧾</span>
          <div style={{ color: S.textPrimary, fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No Receipts Found</div>
          <p style={{ color: S.textMuted, fontSize: 13, maxWidth: 360, margin: '0 auto' }}>Your admission confirmation receipts will appear here once uploaded by the admin.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {receipts.map((r: any) => (
            <div key={r.id} style={{ ...S.card, padding: 20, display: 'flex', alignItems: 'center', gap: 16, transition: 'all 0.2s', cursor: 'pointer' }}
              onClick={() => window.open(`${API_BASE}${r.file_url}`, '_blank')}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = S.cardBorder; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                📄
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{r.title}</div>
                <div style={{ color: S.textMuted, fontSize: 11 }}>Uploaded: {new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ color: '#6366f1', fontSize: 20 }}>⬇️</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===== NOTIFICATIONS TAB ===== */
function NotificationsTab({ S, setUnreadCount }: { S: any; setUnreadCount: (c: number) => void }) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    const res = await api('/auth/notifications');
    if (res.success) {
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    }
    setLoading(false);
  }, [setUnreadCount]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    const res = await api(`/auth/notifications/${id}/read`, { method: 'PUT' });
    if (res.success) fetchNotifications();
  };

  const markAllAsRead = async () => {
    const res = await api('/auth/notifications/read-all', { method: 'PUT' });
    if (res.success) fetchNotifications();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'payment': return '💳';
      case 'application': return '📋';
      default: return 'ℹ️';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Notifications</h2>
        {notifications.some(n => !n.is_read) && (
          <button onClick={markAllAsRead} style={{
            background: 'none', border: 'none', color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer'
          }}>Mark all as read</button>
        )}
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div>
      ) : notifications.length === 0 ? (
        <div style={{ ...S.card, padding: 60, textAlign: 'center' }}>
          <span style={{ fontSize: 52, display: 'block', marginBottom: 16 }}>🔔</span>
          <div style={{ color: S.textPrimary, fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No Notifications</div>
          <p style={{ color: S.textMuted, fontSize: 13 }}>We'll notify you here about your application updates and other important news.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.map((n) => (
            <div key={n.id} onClick={() => !n.is_read && markAsRead(n.id)}
              style={{
                ...S.card, padding: 18, transition: 'all 0.2s', cursor: n.is_read ? 'default' : 'pointer',
                borderLeft: n.is_read ? S.cardBorder : '4px solid #6366f1',
                opacity: n.is_read ? 0.8 : 1,
              }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: S.hoverBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                }}>
                  {getIcon(n.type)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 15 }}>{n.title}</div>
                    <div style={{ color: S.textMuted, fontSize: 11 }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ color: S.textSecondary, fontSize: 13, lineHeight: 1.5 }}>{n.message}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
