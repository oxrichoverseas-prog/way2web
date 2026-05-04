'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const getAgentToken = () => typeof window !== 'undefined' ? localStorage.getItem('agentToken') : null;
const agentHeaders = () => ({ Authorization: `Bearer ${getAgentToken()}`, 'Content-Type': 'application/json' });

export default function AgentDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [agent, setAgent] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [universities, setUniversities] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [wallet, setWallet] = useState<any>({ transactions: [], summary: {} });
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uniSearch, setUniSearch] = useState('');
  const [refStatusFilter, setRefStatusFilter] = useState('');
  const [refDetailModal, setRefDetailModal] = useState<any>(null);
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [inviteModal, setInviteModal] = useState(false);
  const [agentEditForm, setAgentEditForm] = useState({ full_name: '', city: '', bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // Referral form
  const [refForm, setRefForm] = useState({
    full_name: '', date_of_birth: '', gender: 'male', nationality: 'Indian', resident_status: 'Indian',
    aadhar_number: '', email: '', mobile_numbers: '', alternate_mobile: '',
    permanent_address: '', correspondence_address: '', father_name: '', father_occupation: '', father_mobile: '', father_email: '',
    mother_name: '', mother_contact: '',
    tenth_school: '', tenth_board: '', tenth_year: '', tenth_percentage: '',
    twelfth_school: '', twelfth_board: '', twelfth_year: '', twelfth_stream: '', twelfth_first_year_marks: '', twelfth_total_percentage: '',
    universities_count: '1', university_1: '', course_preference: '', specialization: '', admission_mode: 'Direct Admission / Management',
    hostel_requirement: 'No', declaration_agreed: true, student_signature: '', parent_signature: '',
  });
  const [refFiles, setRefFiles] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  // Withdraw form
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('UPI');
  const [bankDetails, setBankDetails] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankFullName, setBankFullName] = useState('');
  const [withdrawMsg, setWithdrawMsg] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  // Profile edit
  const [editProfile, setEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', city: '' });

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/agent/profile`, { headers: agentHeaders() });
      const data = await res.json();
      if (data.success) {
        setAgent(data.data.agent);
        setStats(data.data.stats);
        setAgentEditForm({
          full_name: data.data.agent.full_name || '',
          city: data.data.agent.city || '',
          bank_name: data.data.agent.bank_name || '',
          bank_account_number: data.data.agent.bank_account_number || '',
          bank_ifsc: data.data.agent.bank_ifsc || '',
          bank_full_name: data.data.agent.bank_full_name || ''
        });
        setProfileForm({ full_name: data.data.agent.full_name, email: data.data.agent.email, city: data.data.agent.city || '' });
      } else if (res.status === 401) {
        router.push('/agent/login');
      }
    } catch { }
  }, [router]);

  const fetchUniversities = async () => {
    try {
      const res = await fetch(`${API_URL}/agent/universities?limit=200`, { headers: agentHeaders() });
      const data = await res.json();
      if (data.success) setUniversities(data.data);
      else console.error('API returned error for universities:', data.message);
    } catch (err) { console.error('Failed to fetch universities:', err); }
  };

  const fetchReferrals = async () => {
    try {
      const url = refStatusFilter 
        ? `${API_URL}/agent/referrals?limit=100&status=${refStatusFilter}` 
        : `${API_URL}/agent/referrals?limit=100`;
      const res = await fetch(url, { headers: agentHeaders() });
      const data = await res.json();
      if (data.success) setReferrals(data.data);
    } catch { }
  };

  const fetchWallet = async () => {
    try {
      const res = await fetch(`${API_URL}/agent/wallet/transactions?limit=100`, { headers: agentHeaders() });
      const data = await res.json();
      if (data.success) setWallet(data.data);
    } catch { }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/agent/notifications?limit=50`, { headers: agentHeaders() });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data.notifications);
        setUnreadCount(data.data.unreadCount);
      }
    } catch { }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await fetch(`${API_URL}/agent/notifications/${id}/read`, { method: 'PUT', headers: agentHeaders() });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { }
  };

  const markAllRead = async () => {
    try {
      await fetch(`${API_URL}/agent/notifications/read-all`, { method: 'PUT', headers: agentHeaders() });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch { }
  };

  useEffect(() => {
    if (!getAgentToken()) { router.push('/agent/login'); return; }
    const init = async () => {
      await fetchProfile();
      setLoading(false);
    };
    init();
  }, [fetchProfile, router]);

  useEffect(() => {
    if (tab === 'universities' || tab === 'add-referral') fetchUniversities();
    if (tab === 'referrals') fetchReferrals();
    if (tab === 'wallet') fetchWallet();
    if (tab === 'notifications') fetchNotifications();
  }, [tab, refStatusFilter]);

  // Fetch notification count on load
  useEffect(() => {
    if (!loading && agent) {
      fetchNotifications();
      // Fetch public settings for logo
      (async () => {
        try {
          const res = await fetch(`${API_URL}/settings/public`);
          const data = await res.json();
          if (data.success) setSiteSettings(data.data);
        } catch {}
      })();
    }
  }, [loading, agent]);

  const handleRefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setMsg('');
    try {
      const fd = new FormData();
      Object.entries(refForm).forEach(([k, v]) => fd.append(k, String(v)));
      Object.entries(refFiles).forEach(([k, v]) => { if (v) fd.append(k, v as File); });
      const res = await fetch(`${API_URL}/agent/referrals`, {
        method: 'POST', headers: { Authorization: `Bearer ${getAgentToken()}` }, body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setMsg('✅ Referral submitted successfully!');
        // Reset form
        setRefForm({
          full_name: '', date_of_birth: '', gender: 'male', nationality: 'Indian', resident_status: 'Indian',
          aadhar_number: '', email: '', mobile_numbers: '', alternate_mobile: '',
          permanent_address: '', correspondence_address: '', father_name: '', father_occupation: '', father_mobile: '', father_email: '',
          mother_name: '', mother_contact: '',
          tenth_school: '', tenth_board: '', tenth_year: '', tenth_percentage: '',
          twelfth_school: '', twelfth_board: '', twelfth_year: '', twelfth_stream: '', twelfth_first_year_marks: '', twelfth_total_percentage: '',
          universities_count: '1', university_1: '', course_preference: '', specialization: '', admission_mode: 'Direct Admission / Management',
          hostel_requirement: 'No', declaration_agreed: true, student_signature: '', parent_signature: '',
        });
        setRefFiles({});
        setTab('referrals');
        fetchReferrals();
        fetchProfile();
      } else {
        setMsg(`❌ ${data.message}`);
      }
    } catch { setMsg('❌ Network error.'); }
    setSubmitting(false);
  };

  const handleUpdateProfile = async () => {
    setUpdatingProfile(true); setProfileMsg('');
    try {
      const res = await fetch(`${API_URL}/agent/profile`, {
        method: 'PUT', headers: agentHeaders(), body: JSON.stringify(agentEditForm),
      });
      const data = await res.json();
      if (data.success) {
        setProfileMsg('✅ Profile updated successfully!');
        fetchProfile();
      } else setProfileMsg(`❌ ${data.message}`);
    } catch { setProfileMsg('❌ Network error.'); }
    setUpdatingProfile(false);
    setTimeout(() => setProfileMsg(''), 5000);
  };

  const handleWithdraw = async () => {
    setWithdrawMsg('');
    if (!withdrawAmount || parseFloat(withdrawAmount) < 1000) { setWithdrawMsg('❌ Minimum withdrawal amount is ₹1,000.'); return; }
    
    let finalDetails = bankDetails;
    if (withdrawMethod === 'Bank Account') {
      const bName = bankName || agent?.bank_name;
      const bAcc = bankAccountNo || agent?.bank_account_number;
      const bIfsc = bankIfsc || agent?.bank_ifsc;
      const bFull = bankFullName || agent?.bank_full_name;

      if (!bName || !bAcc || !bIfsc || !bFull) {
        setWithdrawMsg('❌ Please fill all bank account details in profile or below.'); return;
      }
      finalDetails = `Bank: ${bName}, A/C: ${bAcc}, IFSC: ${bIfsc}, Name: ${bFull}`;
    } else {
      if (!bankDetails.trim()) { setWithdrawMsg('❌ Please enter your UPI ID.'); return; }
      finalDetails = `UPI: ${bankDetails}`;
    }

    const balance = parseFloat(String(wallet.summary?.withdrawable || agent?.wallet_balance || 0));
    if (parseFloat(withdrawAmount) > balance) { setWithdrawMsg('❌ Insufficient balance. Your withdrawable amount is ₹' + balance.toLocaleString()); return; }
    setWithdrawing(true);
    try {
      const res = await fetch(`${API_URL}/agent/wallet/withdraw`, {
        method: 'POST', headers: agentHeaders(),
        body: JSON.stringify({ amount: parseFloat(withdrawAmount), bank_details: finalDetails })
      });
      const data = await res.json();
      if (data.success) { 
        setWithdrawMsg('✅ Withdrawal requested! Admin will process within 3-7 business days.'); 
        setWithdrawAmount(''); setBankDetails(''); setBankName(''); setBankAccountNo(''); setBankIfsc(''); setBankFullName('');
        fetchWallet(); fetchProfile(); 
      }
      else setWithdrawMsg(`❌ ${data.message}`);
    } catch { setWithdrawMsg('❌ Network error. Please try again.'); }
    setWithdrawing(false);
  };

  const handleLogout = () => { localStorage.removeItem('agentToken'); localStorage.removeItem('agentData'); router.push('/agent/login'); };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 48, height: 48, border: '4px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <span style={{ color: '#64748b', fontSize: 14, fontWeight: 600 }}>Loading Dashboard...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  // Styles
  const S = {
    bg: '#f8fafc',
    card: { background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24 } as React.CSSProperties,
    input: { width: '100%', padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const, transition: 'border-color 0.2s, box-shadow 0.2s' } as React.CSSProperties,
    label: { color: '#334155', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 } as React.CSSProperties,
    btn: { padding: '12px 28px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#ffffff', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.3)', transition: 'all 0.2s' } as React.CSSProperties,
    btnOutline: { padding: '10px 20px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' } as React.CSSProperties,
    sectionTitle: { color: '#1e293b', fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 } as React.CSSProperties,
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'universities', label: 'Universities', icon: '🏛️' },
    { id: 'add-referral', label: 'Add Student', icon: '➕' },
    { id: 'referrals', label: 'My Students', icon: '👥' },
    { id: 'wallet', label: 'Wallet', icon: '💰' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'profile', label: 'My Profile', icon: '👤' },
  ];

  const statusColor = (s: string) => {
    const map: Record<string, string> = { submitted: '#3b82f6', under_review: '#f59e0b', approved: '#10b981', rejected: '#ef4444', admission_confirmed: '#8b5cf6', pending: '#f59e0b', PENDING: '#f59e0b', APPROVED: '#10b981', REJECTED: '#ef4444' };
    return map[s] || '#64748b';
  };

  const statusLabel = (s: string) => {
    const map: Record<string, string> = { submitted: 'Submitted', under_review: 'Under Review', approved: 'Approved', rejected: 'Rejected', admission_confirmed: 'Confirmed', pending: 'Pending', PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected' };
    return map[s] || s?.replace(/_/g, ' ');
  };

  const filteredUniversities = universities.filter(u => 
    !uniSearch || u.name?.toLowerCase().includes(uniSearch.toLowerCase()) || u.city?.toLowerCase().includes(uniSearch.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: S.bg, display: 'flex' }}>
      {/* Mobile header */}
      <div className="lg:hidden" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', color: '#334155', fontSize: 24, cursor: 'pointer' }}>☰</button>
        {siteSettings.site_logo ? (
          <img src={`${API_URL.replace('/api', '')}${siteSettings.site_logo}`} alt="Logo" style={{ height: 32, width: 'auto', objectFit: 'contain' }} />
        ) : (
          <span style={{ color: '#1e293b', fontWeight: 800, fontSize: 15 }}>Campus Advisor</span>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => { setTab('notifications'); fetchNotifications(); setSidebarOpen(false); }} style={{ background: 'none', border: 'none', color: '#334155', fontSize: 18, cursor: 'pointer', position: 'relative' }}>
            🔔
            {unreadCount > 0 && <span style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: '50%', background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unreadCount}</span>}
          </button>
          <button onClick={handleLogout} style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      {/* Sidebar overlay */}
      {sidebarOpen && <div className="lg:hidden" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 55 }} onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside style={{
        width: 260, minHeight: '100vh', background: '#ffffff', borderRight: '1px solid #e2e8f0',
        padding: '24px 16px', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: sidebarOpen ? 0 : -260, zIndex: 60,
        transition: 'left 0.3s ease', boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
      }} className="lg:!left-0">
        {/* Logo */}
        <div style={{ padding: '0 0 24px 0', display: 'flex', justifyContent: 'center' }}>
          <Link href="/">
            {siteSettings.site_logo ? (
              <img src={`${API_URL.replace('/api', '')}${siteSettings.site_logo}`} alt="Logo" style={{ height: 50, width: 'auto', objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: 20, fontWeight: 800, color: '#6366f1' }}>Way2Vidyalaya</span>
            )}
          </Link>
        </div>

        {/* Nav */}
        {tabs.map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setSidebarOpen(false); }} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 10, border: 'none',
            background: tab === t.id ? '#eef2ff' : 'transparent', color: tab === t.id ? '#4338ca' : '#64748b',
            fontSize: 14, fontWeight: tab === t.id ? 700 : 500, cursor: 'pointer', marginBottom: 2, transition: 'all 0.2s', width: '100%', textAlign: 'left',
          }}>
            <span style={{ fontSize: 16 }}>{t.icon}</span> {t.label}
            {t.id === 'notifications' && unreadCount > 0 && (
              <span style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 10 }}>{unreadCount}</span>
            )}
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          {/* Status Badge */}
          <div style={{ marginBottom: 16, padding: '8px 12px', borderRadius: 10, background: agent?.status === 'APPROVED' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${agent?.status === 'APPROVED' ? '#bbf7d0' : '#fecaca'}`, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: agent?.status === 'APPROVED' ? '#22c55e' : '#ef4444' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: agent?.status === 'APPROVED' ? '#15803d' : '#dc2626' }}>
                Account {agent?.status === 'APPROVED' ? 'Active' : agent?.status}
              </span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginTop: 4 }}>
              🌟 Level {agent?.level || 1} Advisor
            </div>
          </div>

          {/* Agent info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#ffffff', fontWeight: 800 }}>
              {agent?.full_name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{agent?.full_name}</div>
              <div style={{ color: '#64748b', fontSize: 10, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{agent?.email}</div>
            </div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 12 }}>
            <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>Wallet Balance</div>
            <div style={{ color: '#1e293b', fontSize: 20, fontWeight: 800 }}>₹{Number(agent?.wallet_balance || 0).toLocaleString()}</div>
          </div>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 10, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%', textAlign: 'left' }}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 0, padding: '24px', paddingTop: 80, minHeight: '100vh' }} className="lg:!ml-[260px] lg:!pt-8">
        {msg && (
          <div style={{ background: msg.startsWith('✅') ? '#f0fdf4' : '#fef2f2', border: `1px solid ${msg.startsWith('✅') ? '#bbf7d0' : '#fecaca'}`, borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: msg.startsWith('✅') ? '#15803d' : '#dc2626', fontSize: 14, fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {msg} <button onClick={() => setMsg('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 20, fontWeight: 700 }}>×</button>
          </div>
        )}

        {/* ===== OVERVIEW TAB ===== */}
        {tab === 'overview' && (
          <>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ color: '#1e293b', fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Welcome back, {agent?.full_name?.split(' ')[0]} 👋</h1>
              <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Here&apos;s your dashboard overview for today.</p>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Total Referrals', value: stats.totalReferrals || 0, color: '#6366f1', bg: '#eef2ff', icon: '👥' },
                { label: 'Admissions Confirmed', value: stats.confirmedAdmissions || 0, color: '#10b981', bg: '#f0fdf4', icon: '✅' },
                { label: 'Pending Applications', value: stats.pendingApplications || 0, color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
                { label: 'Wallet Balance', value: `₹${Number(agent?.wallet_balance || 0).toLocaleString()}`, color: '#8b5cf6', bg: '#f5f3ff', icon: '💰' },
              ].map((s, i) => (
                <div key={i} style={{ ...S.card, borderLeft: `4px solid ${s.color}`, background: '#fff', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{s.icon}</div>
                    <div>
                      <div style={{ color: '#64748b', fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{s.label}</div>
                      <div style={{ color: '#1e293b', fontSize: 24, fontWeight: 800 }}>{s.value}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <h2 style={{ color: '#1e293b', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
              <button onClick={() => setTab('add-referral')} style={{ ...S.card, border: '2px solid #eef2ff', cursor: 'pointer', textAlign: 'center' as const, transition: 'all 0.2s', padding: 28 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(99,102,241,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#eef2ff'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 14, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>➕</div>
                <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 15 }}>Add New Student</div>
                <div style={{ color: '#64748b', fontSize: 13, marginTop: 6 }}>Submit a student application</div>
              </button>
              <button onClick={() => setInviteModal(true)} style={{ ...S.card, border: '2px solid #fff7ed', cursor: 'pointer', textAlign: 'center' as const, transition: 'all 0.2s', padding: 28 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#f97316'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(249,115,22,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#fff7ed'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 14, background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>🔗</div>
                <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 15 }}>Invite Student</div>
                <div style={{ color: '#64748b', fontSize: 13, marginTop: 6 }}>QR Code & Referral Link</div>
              </button>
              <button onClick={() => setTab('universities')} style={{ ...S.card, border: '2px solid #f0fdf4', cursor: 'pointer', textAlign: 'center' as const, transition: 'all 0.2s', padding: 28 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(16,185,129,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#f0fdf4'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 14, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>🏛️</div>
                <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 15 }}>View Universities</div>
                <div style={{ color: '#64748b', fontSize: 13, marginTop: 6 }}>Browse colleges & commissions</div>
              </button>
              <button onClick={() => setTab('wallet')} style={{ ...S.card, border: '2px solid #f5f3ff', cursor: 'pointer', textAlign: 'center' as const, transition: 'all 0.2s', padding: 28 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#8b5cf6'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(139,92,246,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#f5f3ff'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 14, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>💸</div>
                <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 15 }}>Withdraw Earnings</div>
                <div style={{ color: '#64748b', fontSize: 13, marginTop: 6 }}>Request bank transfer</div>
              </button>
            </div>

            {/* Recent Referrals on Overview */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>📋 Recent Students</h3>
                <button onClick={() => setTab('referrals')} style={{ ...S.btnOutline, fontSize: 12, padding: '6px 14px' }}>View All →</button>
              </div>
              {referrals.length === 0 && stats.totalReferrals === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>📝</div>
                  <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>No students yet</div>
                  <div style={{ fontSize: 13 }}>Submit your first student to start earning!</div>
                  <button onClick={() => setTab('add-referral')} style={{ ...S.btn, marginTop: 16, fontSize: 13, padding: '10px 20px' }}>Add First Student</button>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: '#64748b' }}>You have {stats.totalReferrals || 0} total referral(s). Click "View All" to see details.</div>
              )}
            </div>
          </>
        )}

        {/* ===== UNIVERSITIES TAB ===== */}
        {tab === 'universities' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800 }}>Universities & Commissions</h1>
              <span style={{ color: '#64748b', fontSize: 13, fontWeight: 600 }}>{filteredUniversities.length} universities</span>
            </div>
            {/* Search */}
            <div style={{ marginBottom: 20 }}>
              <input placeholder="🔍 Search universities by name or city..." value={uniSearch} onChange={e => setUniSearch(e.target.value)}
                style={{ ...S.input, maxWidth: 420, background: '#ffffff', border: '1px solid #e2e8f0', padding: '12px 16px' }} />
            </div>

            <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['University', 'Location', 'Fee Range', 'Commission', 'Courses'].map(h => (
                        <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#64748b', fontSize: 12, fontWeight: 700, borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUniversities.map((u: any) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '14px 16px', color: '#1e293b', fontSize: 14, fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {u.logo && <img src={`${API_URL.replace('/api', '')}${u.logo}`} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' }} />}
                            <span>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{u.city}{u.country ? `, ${u.country}` : ''}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>
                          {u.tuition_fee_min && u.tuition_fee_max ? `₹${Number(u.tuition_fee_min).toLocaleString()} - ₹${Number(u.tuition_fee_max).toLocaleString()}` : 'N/A'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ background: '#f0fdf4', color: '#15803d', padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700, border: '1px solid #bbf7d0' }}>
                            ₹{Number(u[`commission_level_${agent?.level || 1}`] || u.commission_amount || 0).toLocaleString()}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{u.courses?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredUniversities.length === 0 && <div style={{ textAlign: 'center', padding: 50, color: '#94a3b8' }}>{uniSearch ? 'No universities match your search.' : 'No universities found.'}</div>}
              </div>
            </div>
          </>
        )}

        {/* ===== ADD REFERRAL TAB ===== */}
        {tab === 'add-referral' && (
          <>
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Add a Student</h1>
              <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Fill out the student&apos;s details below. All fields marked * are required.</p>
            </div>
            <form onSubmit={handleRefSubmit}>
              {/* Personal Details */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>📋 Student Personal Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {[
                    { name: 'full_name', label: 'Full Name *', req: true },
                    { name: 'date_of_birth', label: 'Date of Birth *', type: 'date', req: true },
                    { name: 'email', label: 'Email *', type: 'email', req: true },
                    { name: 'mobile_numbers', label: 'Mobile Number *', req: true },
                    { name: 'aadhar_number', label: 'Aadhar Number *', req: true },
                    { name: 'alternate_mobile', label: 'Alternate Mobile' },
                    { name: 'permanent_address', label: 'Permanent Address *', req: true },
                  ].map(f => (
                    <div key={f.name}>
                      <label style={S.label}>{f.label}</label>
                      <input name={f.name} type={f.type || 'text'} required={f.req} value={(refForm as any)[f.name]}
                        onChange={e => setRefForm(p => ({ ...p, [f.name]: e.target.value }))} style={S.input}
                        onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                        onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                      />
                    </div>
                  ))}
                  <div>
                    <label style={S.label}>Gender *</label>
                    <select value={refForm.gender} onChange={e => setRefForm(p => ({ ...p, gender: e.target.value }))} style={S.input}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Parent / Guardian */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>👨‍👩‍👧 Parent / Guardian</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {[
                    { name: 'father_name', label: "Father's Name *", req: true },
                    { name: 'father_occupation', label: "Father's Occupation *", req: true },
                    { name: 'father_mobile', label: "Father's Mobile *", req: true },
                    { name: 'father_email', label: "Father's Email *", type: 'email', req: true },
                    { name: 'mother_name', label: "Mother's Name *", req: true },
                    { name: 'mother_contact', label: "Mother's Contact" },
                  ].map(f => (
                    <div key={f.name}>
                      <label style={S.label}>{f.label}</label>
                      <input name={f.name} type={f.type || 'text'} required={f.req} value={(refForm as any)[f.name]}
                        onChange={e => setRefForm(p => ({ ...p, [f.name]: e.target.value }))} style={S.input}
                        onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                        onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Academic Details */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>📚 Academic Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {[
                    { name: 'tenth_school', label: '10th School *', req: true },
                    { name: 'tenth_board', label: '10th Board *', req: true },
                    { name: 'tenth_year', label: '10th Year *', req: true },
                    { name: 'tenth_percentage', label: '10th Percentage *', req: true },
                    { name: 'twelfth_school', label: '12th School *', req: true },
                    { name: 'twelfth_board', label: '12th Board *', req: true },
                    { name: 'twelfth_year', label: '12th Year *', req: true },
                    { name: 'twelfth_stream', label: '12th Stream *', req: true },
                    { name: 'twelfth_first_year_marks', label: '1st Year Marks *', req: true },
                    { name: 'twelfth_total_percentage', label: '12th Total % *', req: true },
                  ].map(f => (
                    <div key={f.name}>
                      <label style={S.label}>{f.label}</label>
                      <input name={f.name} required={f.req} value={(refForm as any)[f.name]}
                        onChange={e => setRefForm(p => ({ ...p, [f.name]: e.target.value }))} style={S.input}
                        onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                        onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Program Preferences */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>🎯 Program Preferences</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  <div>
                    <label style={S.label}>University *</label>
                    <select value={refForm.university_1} onChange={e => setRefForm(p => ({ ...p, university_1: e.target.value }))} required style={S.input}>
                      <option value="">-- Select University --</option>
                      {universities.map((u: any) => {
                        const comm = Number(u[`commission_level_${agent?.level || 1}`] || u.commission_amount || 0);
                        return <option key={u.id} value={u.name}>{u.name} {comm > 0 ? `(₹${comm.toLocaleString()} commission)` : ''}</option>
                      })}
                    </select>
                  </div>
                  {[
                    { name: 'course_preference', label: 'Course *', req: true },
                    { name: 'specialization', label: 'Specialization *', req: true },
                  ].map(f => (
                    <div key={f.name}>
                      <label style={S.label}>{f.label}</label>
                      <input name={f.name} required={f.req} value={(refForm as any)[f.name]}
                        onChange={e => setRefForm(p => ({ ...p, [f.name]: e.target.value }))} style={S.input}
                        onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                        onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                      />
                    </div>
                  ))}
                  <div>
                    <label style={S.label}>Admission Mode</label>
                    <select value={refForm.admission_mode} onChange={e => setRefForm(p => ({ ...p, admission_mode: e.target.value }))} style={S.input}>
                      {['Direct Admission / Management', 'Entrance Exam', 'JEE Mains', 'NRI / International Admission', 'Other'].map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={S.label}>Hostel Requirement</label>
                    <select value={refForm.hostel_requirement} onChange={e => setRefForm(p => ({ ...p, hostel_requirement: e.target.value }))} style={S.input}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>📄 Documents Upload</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {[
                    { key: 'photo', label: 'Student Photo' },
                    { key: 'tenth_marksheet', label: '10th Marksheet' },
                    { key: 'twelfth_marksheet', label: '12th Marksheet' },
                    { key: 'id_proof', label: 'ID Proof (Aadhar)' },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={S.label}>{f.label}</label>
                      <input type="file" accept="image/*,application/pdf" onChange={e => setRefFiles((p: any) => ({ ...p, [f.key]: e.target.files?.[0] }))}
                        style={{ ...S.input, padding: '10px 12px', fontSize: 13 }} />
                      {refFiles[f.key] && <span style={{ fontSize: 11, color: '#10b981', marginTop: 4, display: 'block' }}>✓ {refFiles[f.key].name}</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Declaration */}
              <div style={{ ...S.card, marginBottom: 16 }}>
                <h3 style={S.sectionTitle}>✍️ Declaration</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  <div>
                    <label style={S.label}>Student Signature (Name) *</label>
                    <input required value={refForm.student_signature} onChange={e => setRefForm(p => ({ ...p, student_signature: e.target.value }))} style={S.input}
                      onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <div>
                    <label style={S.label}>Parent Signature (Name)</label>
                    <input value={refForm.parent_signature} onChange={e => setRefForm(p => ({ ...p, parent_signature: e.target.value }))} style={S.input}
                      onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" checked={refForm.declaration_agreed} onChange={e => setRefForm(p => ({ ...p, declaration_agreed: e.target.checked }))} style={{ width: 18, height: 18, cursor: 'pointer' }} />
                  <span style={{ color: '#475569', fontSize: 13 }}>I declare that all information provided is true and accurate.</span>
                </div>
              </div>

              <button type="submit" disabled={submitting} style={{ ...S.btn, width: '100%', padding: '16px 0', fontSize: 16, opacity: submitting ? 0.6 : 1, marginBottom: 40 }}>
                {submitting ? '⏳ Submitting...' : '🚀 Submit Student Application'}
              </button>
            </form>
          </>
        )}

        {/* ===== MY REFERRALS TAB ===== */}
        {tab === 'referrals' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800 }}>My Students</h1>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['', 'submitted', 'under_review', 'approved', 'rejected', 'admission_confirmed'].map(s => (
                  <button key={s} onClick={() => setRefStatusFilter(s)} style={{
                    padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                    background: refStatusFilter === s ? '#eef2ff' : '#ffffff',
                    color: refStatusFilter === s ? '#4338ca' : '#64748b',
                    border: `1px solid ${refStatusFilter === s ? '#c7d2fe' : '#e2e8f0'}`,
                  }}>
                    {s ? statusLabel(s) : 'All'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['#', 'Student', 'Mobile', 'Course', 'University', 'Status', 'Date', ''].map(h => (
                        <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#64748b', fontSize: 12, fontWeight: 700, borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.map((r: any, i: number) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '14px 16px', color: '#94a3b8', fontSize: 13, fontWeight: 600 }}>{r.application_number || i + 1}</td>
                        <td style={{ padding: '14px 16px', color: '#1e293b', fontSize: 14, fontWeight: 600 }}>{r.full_name}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{r.mobile_numbers}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{r.course_preference}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{r.university_1}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ background: `${statusColor(r.status)}15`, color: statusColor(r.status), padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, border: `1px solid ${statusColor(r.status)}30`, whiteSpace: 'nowrap' }}>
                            {statusLabel(r.status)}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#94a3b8', fontSize: 12, whiteSpace: 'nowrap' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <button onClick={() => setRefDetailModal(r)} style={{ ...S.btnOutline, padding: '4px 12px', fontSize: 11 }}>View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {referrals.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 50, color: '#94a3b8' }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>📋</div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{refStatusFilter ? 'No students with this status' : 'No students yet'}</div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>{!refStatusFilter && 'Start by adding your first student!'}</div>
                    {!refStatusFilter && <button onClick={() => setTab('add-referral')} style={{ ...S.btn, marginTop: 16, fontSize: 13, padding: '10px 20px' }}>Add Student</button>}
                  </div>
                )}
              </div>
            </div>

            {/* Referral Detail Modal */}
            {refDetailModal && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setRefDetailModal(null)}>
                <div style={{ background: '#fff', borderRadius: 20, padding: 32, maxWidth: 500, width: '100%', maxHeight: '80vh', overflow: 'auto', boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h3 style={{ color: '#1e293b', fontSize: 18, fontWeight: 800 }}>Student Details</h3>
                    <button onClick={() => setRefDetailModal(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 32, height: 32, fontSize: 18, cursor: 'pointer', color: '#64748b' }}>×</button>
                  </div>
                  <div style={{ display: 'grid', gap: 12 }}>
                    {[
                      { l: 'Application #', v: refDetailModal.application_number },
                      { l: 'Student Name', v: refDetailModal.full_name },
                      { l: 'Email', v: refDetailModal.email },
                      { l: 'Mobile', v: refDetailModal.mobile_numbers },
                      { l: 'Course', v: refDetailModal.course_preference },
                      { l: 'University', v: refDetailModal.university_1 },
                      { l: 'Status', v: statusLabel(refDetailModal.status), color: statusColor(refDetailModal.status) },
                      { l: 'Payment Status', v: refDetailModal.payment_status },
                      { l: 'Tracking ID', v: refDetailModal.tracking_id || 'N/A' },
                      { l: 'Submitted', v: new Date(refDetailModal.createdAt).toLocaleString() },
                    ].map(item => (
                      <div key={item.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b', fontSize: 13, fontWeight: 600 }}>{item.l}</span>
                        <span style={{ color: item.color || '#1e293b', fontSize: 13, fontWeight: 700 }}>{item.v || 'N/A'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== WALLET TAB ===== */}
        {tab === 'wallet' && (
          <>
            <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Wallet & Earnings</h1>

            {/* Wallet summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 28 }}>
              {[
                { label: 'Total Earned', value: `₹${Number(wallet.summary?.totalEarned || 0).toLocaleString()}`, color: '#10b981', bg: '#f0fdf4', icon: '📈' },
                { label: 'Wallet Balance', value: `₹${Number(wallet.summary?.wallet_balance || 0).toLocaleString()}`, color: '#6366f1', bg: '#eef2ff', icon: '💰' },
                { label: 'Pending Earnings', value: `₹${Number(wallet.summary?.pendingEarnings || 0).toLocaleString()}`, color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
                { label: 'Total Withdrawn', value: `₹${Number(wallet.summary?.totalWithdrawn || 0).toLocaleString()}`, color: '#ef4444', bg: '#fef2f2', icon: '💸' },
                { label: 'Withdrawable', value: `₹${Number(wallet.summary?.withdrawable || 0).toLocaleString()}`, color: '#8b5cf6', bg: '#f5f3ff', icon: '🏦' },
              ].map((s, i) => (
                <div key={i} style={{ ...S.card, borderTop: `3px solid ${s.color}`, padding: 18 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 10 }}>{s.icon}</div>
                  <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>{s.label}</div>
                  <div style={{ color: '#1e293b', fontSize: 22, fontWeight: 800, marginTop: 2 }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Withdraw section */}
            <div style={{ ...S.card, marginBottom: 24, padding: 24 }}>
              <h3 style={{ ...S.sectionTitle, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>🏦</span> Request Withdrawal
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 20 }}>
                <div>
                  <label style={{ ...S.label, marginBottom: 8, display: 'block' }}>Amount to Withdraw (₹)</label>
                  <input type="number" min="1000" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} placeholder="Min ₹1,000" style={S.input} />
                </div>
                <div>
                  <label style={{ ...S.label, marginBottom: 8, display: 'block' }}>Payment Method</label>
                  <select value={withdrawMethod} onChange={e => setWithdrawMethod(e.target.value)} style={{ ...S.input, cursor: 'pointer' }}>
                    <option value="UPI">UPI ID</option>
                    <option value="Bank Account">Bank Account Details</option>
                  </select>
                </div>
              </div>

              <div style={{ background: 'rgba(99,102,241,0.03)', padding: 20, borderRadius: 16, border: '1px solid rgba(99,102,241,0.08)', marginBottom: 20 }}>
                {withdrawMethod === 'UPI' ? (
                  <div>
                    <label style={{ ...S.label, marginBottom: 8, display: 'block' }}>Your UPI ID</label>
                    <input value={bankDetails} onChange={e => setBankDetails(e.target.value)} placeholder="e.g. name@upi" style={S.input} />
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                    <div>
                      <label style={{ ...S.label, marginBottom: 6, display: 'block' }}>Bank Name</label>
                      <input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. HDFC Bank" style={S.input} />
                    </div>
                    <div>
                      <label style={{ ...S.label, marginBottom: 6, display: 'block' }}>Account Number</label>
                      <input value={bankAccountNo} onChange={e => setBankAccountNo(e.target.value)} placeholder="Enter A/C Number" style={S.input} />
                    </div>
                    <div>
                      <label style={{ ...S.label, marginBottom: 6, display: 'block' }}>IFSC Code</label>
                      <input value={bankIfsc} onChange={e => setBankIfsc(e.target.value)} placeholder="e.g. HDFC0001234" style={S.input} />
                    </div>
                    <div>
                      <label style={{ ...S.label, marginBottom: 6, display: 'block' }}>Full Name (As per Bank)</label>
                      <input value={bankFullName} onChange={e => setBankFullName(e.target.value)} placeholder="Account Holder Name" style={S.input} />
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <button 
                  style={{ ...S.btnPrimary, flex: 1, minWidth: 200, height: 48, fontSize: 15 }} 
                  onClick={handleWithdraw}
                  disabled={withdrawing}
                >
                  {withdrawing ? '⏳ Processing...' : '🚀 Submit Withdrawal Request'}
                </button>
                <span style={{ color: '#94a3b8', fontSize: 12 }}>⏱ Processing time: 3-7 business days</span>
              </div>
              {withdrawMsg && (
                <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, background: withdrawMsg.startsWith('✅') ? '#f0fdf4' : '#fef2f2', color: withdrawMsg.startsWith('✅') ? '#15803d' : '#dc2626', border: `1px solid ${withdrawMsg.startsWith('✅') ? '#bbf7d0' : '#fecaca'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {withdrawMsg}
                  <button onClick={() => setWithdrawMsg('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 18, fontWeight: 700, marginLeft: 8 }}>×</button>
                </div>
              )}
            </div>

            {/* Transaction table */}
            <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ ...S.sectionTitle, marginBottom: 0 }}>📜 Transaction History</h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['Type', 'Amount', 'Status', 'Description', 'Date'].map(h => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#64748b', fontSize: 12, fontWeight: 700, borderBottom: '2px solid #e2e8f0' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {wallet.transactions?.map((t: any) => (
                      <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ color: t.type === 'CREDIT' ? '#10b981' : t.type === 'PENALTY' ? '#ef4444' : '#f59e0b', fontWeight: 700, fontSize: 13 }}>
                            {t.type === 'CREDIT' ? '↑ Credit' : t.type === 'PENALTY' ? '↓ Penalty' : '↓ Withdrawal'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#1e293b', fontSize: 15, fontWeight: 700 }}>₹{Number(t.amount).toLocaleString()}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ background: `${statusColor(t.status)}15`, color: statusColor(t.status), padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700, border: `1px solid ${statusColor(t.status)}30` }}>{t.status}</span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</td>
                        <td style={{ padding: '14px 16px', color: '#94a3b8', fontSize: 12 }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!wallet.transactions || wallet.transactions.length === 0) && (
                  <div style={{ textAlign: 'center', padding: 50, color: '#94a3b8' }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>📜</div>
                    <div style={{ fontWeight: 600 }}>No transactions yet</div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>Your commission credits and withdrawals will appear here.</div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ===== NOTIFICATIONS TAB ===== */}
        {tab === 'notifications' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800 }}>🔔 Notifications</h1>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{ padding: '8px 18px', borderRadius: 10, border: '1px solid #c7d2fe', background: '#eef2ff', color: '#4338ca', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  ✓ Mark All as Read ({unreadCount})
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.map((n: any) => {
                const iconMap: Record<string, string> = { success: '✅', error: '❌', warning: '⚠️', wallet: '💰', referral: '📋', withdrawal: '💸', payment: '💳', info: 'ℹ️', application: '📝' };
                return (
                  <div key={n.id}
                    onClick={() => { if (!n.is_read) markNotificationRead(n.id); }}
                    style={{
                      ...S.card,
                      background: n.is_read ? '#ffffff' : '#fefce8',
                      borderLeft: n.is_read ? '3px solid #e2e8f0' : '3px solid #6366f1',
                      cursor: n.is_read ? 'default' : 'pointer',
                      padding: '16px 20px',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 22, flexShrink: 0, marginTop: 2 }}>{iconMap[n.type] || '🔔'}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <span style={{ color: n.is_read ? '#64748b' : '#1e293b', fontSize: 14, fontWeight: n.is_read ? 500 : 700 }}>{n.title}</span>
                          {!n.is_read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', flexShrink: 0 }} />}
                        </div>
                        <p style={{ color: n.is_read ? '#94a3b8' : '#475569', fontSize: 13, margin: 0, lineHeight: 1.5 }}>{n.message}</p>
                        <span style={{ color: '#94a3b8', fontSize: 11, marginTop: 6, display: 'block' }}>
                          {new Date(n.createdAt).toLocaleDateString()} — {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {notifications.length === 0 && (
                <div style={{ ...S.card, textAlign: 'center', padding: 60 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔕</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>No notifications yet</div>
                  <div style={{ fontSize: 13, marginTop: 4, color: '#94a3b8' }}>You&apos;ll receive updates about your students, wallet & account here.</div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== PROFILE TAB ===== */}
        {tab === 'profile' && (
          <>
            <h1 style={{ color: '#1e293b', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>👤 My Profile</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {/* Profile Info Card */}
              <div style={S.card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, color: '#fff', fontWeight: 800 }}>
                    {agent?.full_name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ color: '#1e293b', fontSize: 20, fontWeight: 800 }}>{agent?.full_name}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>Campus Advisor • Level {agent?.level}</div>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gap: 16 }}>
                  <div>
                    <label style={S.label}>Full Name</label>
                    <input style={S.input} value={agentEditForm.full_name} onChange={e => setAgentEditForm(p => ({ ...p, full_name: e.target.value }))} />
                  </div>
                  <div>
                    <label style={S.label}>City / District</label>
                    <input style={S.input} value={agentEditForm.city} onChange={e => setAgentEditForm(p => ({ ...p, city: e.target.value }))} />
                  </div>
                  <div>
                    <label style={S.label}>Email (Read-only)</label>
                    <input style={{ ...S.input, opacity: 0.6, cursor: 'not-allowed' }} value={agent?.email} disabled />
                  </div>

                  <div style={{ marginTop: 12, padding: 16, background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1D5D9B', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><span>🏦</span> Banking Details</div>
                    <div style={{ display: 'grid', gap: 12 }}>
                      <div>
                        <label style={{ ...S.label, fontSize: 11 }}>Bank Name</label>
                        <input style={{ ...S.input, padding: '8px 12px' }} value={agentEditForm.bank_name} onChange={e => setAgentEditForm(p => ({ ...p, bank_name: e.target.value }))} placeholder="e.g. HDFC Bank" />
                      </div>
                      <div>
                        <label style={{ ...S.label, fontSize: 11 }}>Account Number</label>
                        <input style={{ ...S.input, padding: '8px 12px' }} value={agentEditForm.bank_account_number} onChange={e => setAgentEditForm(p => ({ ...p, bank_account_number: e.target.value }))} placeholder="Account No." />
                      </div>
                      <div>
                        <label style={{ ...S.label, fontSize: 11 }}>IFSC Code</label>
                        <input style={{ ...S.input, padding: '8px 12px' }} value={agentEditForm.bank_ifsc} onChange={e => setAgentEditForm(p => ({ ...p, bank_ifsc: e.target.value }))} placeholder="IFSC Code" />
                      </div>
                      <div>
                        <label style={{ ...S.label, fontSize: 11 }}>Full Name (As in Bank)</label>
                        <input style={{ ...S.input, padding: '8px 12px' }} value={agentEditForm.bank_full_name} onChange={e => setAgentEditForm(p => ({ ...p, bank_full_name: e.target.value }))} placeholder="Full Name" />
                      </div>
                    </div>
                  </div>

                  <button onClick={handleUpdateProfile} disabled={updatingProfile} style={{ ...S.btn, marginTop: 8 }}>
                    {updatingProfile ? 'Saving...' : '💾 Save Profile Changes'}
                  </button>
                  {profileMsg && <div style={{ fontSize: 12, color: profileMsg.includes('✅') ? '#059669' : '#dc2626', textAlign: 'center' }}>{profileMsg}</div>}
                </div>
              </div>

              {/* Performance Stats Card */}
              <div style={S.card}>
                <h3 style={S.sectionTitle}>📊 Performance Summary</h3>
                <div style={{ display: 'grid', gap: 16 }}>
                  {[
                    { label: 'Total Students', value: stats.totalReferrals || 0, color: '#6366f1', bg: '#eef2ff' },
                    { label: 'Confirmed Admissions', value: stats.confirmedAdmissions || 0, color: '#10b981', bg: '#f0fdf4' },
                    { label: 'Pending Applications', value: stats.pendingApplications || 0, color: '#f59e0b', bg: '#fffbeb' },
                    { label: 'Total Earnings', value: `₹${Number(wallet.summary?.totalEarned || agent?.wallet_balance || 0).toLocaleString()}`, color: '#8b5cf6', bg: '#f5f3ff' },
                    { label: 'Conversion Rate', value: stats.totalReferrals > 0 ? `${Math.round(((stats.confirmedAdmissions || 0) / stats.totalReferrals) * 100)}%` : '0%', color: '#ec4899', bg: '#fdf2f8' },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 12, background: item.bg }}>
                      <span style={{ color: '#475569', fontSize: 14, fontWeight: 600 }}>{item.label}</span>
                      <span style={{ color: item.color, fontSize: 20, fontWeight: 800 }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      {/* Invite Modal */}
      {inviteModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} onClick={() => setInviteModal(false)} />
          <div style={{ ...S.card, width: '100%', maxWidth: 440, position: 'relative', zIndex: 1001, textAlign: 'center', padding: 32 }}>
            <button onClick={() => setInviteModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#64748b', fontSize: 20, cursor: 'pointer' }}>×</button>
            <div style={{ fontSize: 24, marginBottom: 16 }}>🔗</div>
            <h2 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Invite Students</h2>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>Students who register via this QR code or link will be automatically linked to your account.</p>

            <div style={{ background: '#fff', padding: 20, borderRadius: 16, border: '1px solid #e2e8f0', display: 'inline-block', marginBottom: 24 }}>
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent((typeof window !== 'undefined' ? window.location.origin : '') + '/register?ref=' + agent?.id)}`} 
                alt="Referral QR Code" 
                style={{ width: 180, height: 180 }}
              />
            </div>

            <div style={{ position: 'relative', marginBottom: 12 }}>
              <input readOnly value={(typeof window !== 'undefined' ? window.location.origin : '') + '/register?ref=' + agent?.id} 
                style={{ ...S.input, paddingRight: 80, fontSize: 12, background: '#f8fafc' }} />
              <button onClick={() => { navigator.clipboard.writeText((window.location.origin) + '/register?ref=' + agent?.id); alert('Link copied!'); }}
                style={{ position: 'absolute', right: 8, top: 8, bottom: 8, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, padding: '0 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>Copy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
