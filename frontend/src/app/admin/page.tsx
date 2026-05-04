'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import DashboardTab from './components/DashboardTab';
import UniversitiesTab from './components/UniversitiesTab';
import CoursesTab from './components/CoursesTab';
import CRMLeadsTab from './components/CRMLeadsTab';
import ApplicantsTab from './components/ApplicantsTab';
import { AdminUsersTab, ApplicationsTab, StudentsTab, DocumentsTab, PaymentsTab, ConsultationsTab, CouponsTab } from './components/DataTabs';
import MessagesTab from './components/MessagesTab';
import AgentsTab from './components/AgentsTab';
import WhatsAppTab from './components/WhatsAppTab';
import PredictorLeadsTab from './components/PredictorLeadsTab';
import NotificationsTab from './components/NotificationsTab';

const sidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊', perm: 'dashboard' },
  { id: 'applicants', label: 'Master Applicants', icon: '📝', perm: 'master_applicants' },
  { id: 'universities', label: 'Universities', icon: '🏛️', perm: 'universities' },
  { id: 'courses', label: 'Courses', icon: '📚', perm: 'courses' },
  { id: 'applications', label: 'Applications', icon: '📋', perm: 'applications' },
  { id: 'students', label: 'Students', icon: '👥', perm: 'students' },
  { id: 'documents', label: 'Documents', icon: '📁', perm: 'documents' },
  { id: 'payments', label: 'Payments', icon: '💳', perm: 'payments' },
  { id: 'crm', label: 'CRM Leads', icon: '🎯', perm: 'crm_leads' },
  { id: 'agents', label: 'Campus Advisors', icon: '🤝', perm: 'campus_advisors' },
  { id: 'predictor', label: 'AI Predictor Leads', icon: '🔮', perm: 'predictor_leads' },
  { id: 'whatsapp', label: 'WhatsApp Alerts', icon: '📱', perm: 'whatsapp_alerts' },
  { id: 'messages', label: 'Messages', icon: '💬', perm: 'messages' },
  { id: 'notifications', label: 'Push Notifications', icon: '🔔', perm: 'notifications' },
  { id: 'consultations', label: 'Consultations', icon: '📞', perm: 'consultations' },
  { id: 'coupons', label: 'Coupons', icon: '🏷️', perm: 'coupons' },
  { id: 'users', label: 'Admin Users', icon: '🔐', perm: 'admin_users' },
  { id: 'settings', label: 'Settings', icon: '⚙️', perm: 'settings' },
];

const getStyles = (isDark: boolean) => ({
  page: { display: 'flex', minHeight: '100vh', background: isDark ? '#050816' : '#f0f2fc', fontFamily: "'Inter', sans-serif", transition: 'background 0.4s ease' } as React.CSSProperties,
  aside: (open: boolean): React.CSSProperties => ({
    width: 260,
    background: isDark
      ? 'linear-gradient(180deg, #080c28 0%, #060920 100%)'
      : 'linear-gradient(180deg, #ffffff 0%, #f8f9ff 100%)',
    borderRight: `1px solid ${isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.08)'}`,
    position: 'fixed' as const, top: 0, bottom: 0, left: 0, zIndex: 60,
    display: 'flex', flexDirection: 'column' as const, overflow: 'hidden',
    transform: open ? 'translateX(0)' : 'translateX(-100%)',
    transition: 'transform 0.3s, background 0.4s',
    boxShadow: isDark ? '4px 0 24px rgba(0,0,0,0.3)' : '4px 0 24px rgba(99,102,241,0.04)',
  }),
  asideLg: { transform: 'translateX(0)' } as React.CSSProperties,
  brand: { padding: '24px', borderBottom: `1px solid ${isDark ? 'rgba(29,93,155,0.08)' : 'rgba(29,93,155,0.06)'}`, display: 'flex', alignItems: 'center', gap: 12 } as React.CSSProperties,
  logo: { width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' } as React.CSSProperties,
  nav: { padding: '16px 12px', display: 'flex', flexDirection: 'column' as const, gap: 2, flex: 1, overflowY: 'auto' as const },
  navBtn: (active: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderRadius: 12,
    border: active ? `1px solid ${isDark ? 'rgba(29,93,155,0.2)' : 'rgba(29,93,155,0.15)'}` : '1px solid transparent',
    background: active
      ? isDark ? 'linear-gradient(135deg, rgba(29,93,155,0.12), rgba(58,123,182,0.06))' : 'linear-gradient(135deg, rgba(29,93,155,0.1), rgba(58,123,182,0.04))'
      : 'transparent',
    color: active ? (isDark ? '#5A95CB' : '#1D5D9B') : (isDark ? '#535c99' : '#6b7280'),
    fontSize: 13, fontWeight: active ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', width: '100%', textAlign: 'left' as const,
    boxShadow: active ? (isDark ? '0 2px 8px rgba(29,93,155,0.1)' : '0 2px 8px rgba(29,93,155,0.06)') : 'none',
  }),
  header: {
    position: 'sticky' as const, top: 0, zIndex: 40,
    background: isDark ? 'rgba(5,8,22,0.92)' : 'rgba(240,242,252,0.92)',
    backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
    borderBottom: `1px solid ${isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.06)'}`,
    padding: '0 28px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'background 0.4s',
  },
  content: { flex: 1, marginLeft: 260, minHeight: '100vh', display: 'flex', flexDirection: 'column' as const } as React.CSSProperties,
  main: { padding: '28px', flex: 1 } as React.CSSProperties,
  card: {
    background: isDark
      ? 'linear-gradient(145deg, rgba(12,15,45,0.75), rgba(10,15,46,0.6))'
      : 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(248,249,255,0.85))',
    border: `1px solid ${isDark ? 'rgba(29,93,155,0.1)' : 'rgba(29,93,155,0.08)'}`,
    borderRadius: 16, backdropFilter: 'blur(20px)', transition: 'all 0.3s',
    boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)' : '0 4px 20px rgba(29,93,155,0.06), inset 0 1px 0 rgba(255,255,255,0.6)',
  } as React.CSSProperties,
  th: { padding: '14px 20px', color: isDark ? '#535c99' : '#6b7280', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: 1.2 },
  td: { padding: '14px 20px', color: isDark ? '#c0c6e8' : '#374151', fontSize: 13, borderTop: `1px solid ${isDark ? 'rgba(99,102,241,0.04)' : 'rgba(99,102,241,0.04)'}` },
  badge: (c: string): React.CSSProperties => {
    const colors: Record<string, { bg: string; color: string }> = {
      green: { bg: isDark ? 'rgba(52,211,153,0.12)' : 'rgba(5,150,105,0.08)', color: isDark ? '#34d399' : '#059669' },
      blue: { bg: isDark ? 'rgba(99,102,241,0.12)' : 'rgba(79,70,229,0.08)', color: isDark ? '#a5b4fc' : '#4f46e5' },
      yellow: { bg: isDark ? 'rgba(251,191,36,0.12)' : 'rgba(245,158,11,0.08)', color: isDark ? '#fbbf24' : '#d97706' },
      red: { bg: isDark ? 'rgba(251,113,133,0.12)' : 'rgba(225,29,72,0.08)', color: isDark ? '#fb7185' : '#e11d48' },
      cyan: { bg: isDark ? 'rgba(34,211,238,0.12)' : 'rgba(8,145,178,0.08)', color: isDark ? '#22d3ee' : '#0891b2' },
      purple: { bg: isDark ? 'rgba(168,85,247,0.12)' : 'rgba(168,85,247,0.08)', color: isDark ? '#c4b5fd' : '#7c3aed' },
    };
    const col = colors[c] || colors.blue;
    return { display: 'inline-flex', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: col.bg, color: col.color, textTransform: 'uppercase' as const, letterSpacing: 0.5 };
  },
  btnPrimary: { padding: '10px 20px', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 16px rgba(29,93,155,0.3)', transition: 'all 0.2s' } as React.CSSProperties,
  actionBtn: { padding: '6px 14px', borderRadius: 8, border: `1px solid ${isDark ? 'rgba(29,93,155,0.18)' : 'rgba(29,93,155,0.2)'}`, background: isDark ? 'rgba(29,93,155,0.08)' : 'rgba(29,93,155,0.05)', color: isDark ? '#5A95CB' : '#1D5D9B', fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', marginRight: 6 } as React.CSSProperties,
  input: { padding: '10px 16px', background: isDark ? 'rgba(12,15,45,0.85)' : '#eef1fb', border: `1px solid ${isDark ? 'rgba(29,93,155,0.12)' : '#d8dcf0'}`, borderRadius: 10, color: isDark ? '#eef0ff' : '#0c0e24', fontSize: 13, outline: 'none', transition: 'border-color 0.2s' } as React.CSSProperties,
  textPrimary: isDark ? '#eef0ff' : '#0c0e24',
  textSecondary: isDark ? '#c0c6e8' : '#2a2e58',
  textMuted: isDark ? '#535c99' : '#585e93',
  textFaint: isDark ? '#7e86bf' : '#858bb8',
  borderSubtle: isDark ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.06)',
  bgHover: isDark ? 'rgba(29,93,155,0.04)' : 'rgba(29,93,155,0.03)',
  bgHoverActive: isDark ? 'rgba(29,93,155,0.06)' : 'rgba(29,93,155,0.04)',
  navHoverBg: isDark ? 'rgba(29,93,155,0.06)' : 'rgba(29,93,155,0.04)',
  navHoverColor: isDark ? '#c0c6e8' : '#374151',
  avatarGradient: isDark ? 'linear-gradient(135deg, rgba(29,93,155,0.18), rgba(58,123,182,0.12))' : 'linear-gradient(135deg, rgba(29,93,155,0.1), rgba(58,123,182,0.06))',
  avatarColor: isDark ? '#5A95CB' : '#1D5D9B',
  profileBg: isDark ? 'rgba(29,93,155,0.08)' : 'rgba(29,93,155,0.05)',
  profileBorder: isDark ? 'rgba(29,93,155,0.12)' : 'rgba(29,93,155,0.1)',
  bellColor: isDark ? '#7e86bf' : '#6b7280',
});

function SettingsTab({ S }: { S: any }) {
  const [activeSection, setActiveSection] = useState('');
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
  const getAdminToken = () => localStorage.getItem('admin_token');
  const adminHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getAdminToken()}` });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API_URL}/admin/settings`, { headers: adminHeaders() });
      const data = await r.json();
      if (data.success) setSettings(data.data || {});
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { loadSettings(); }, []);

  const saveSettings = async (newSettings: Record<string, string>, category = 'general') => {
    setSaving(true);
    setMsg('');
    try {
      const r = await fetch(`${API_URL}/admin/settings`, {
        method: 'PUT', headers: adminHeaders(),
        body: JSON.stringify({ settings: newSettings, category }),
      });
      const data = await r.json();
      if (data.success) {
        setMsg('Settings saved successfully!');
        setSettings(prev => ({ ...prev, ...newSettings }));
      } else setMsg(data.message || 'Save failed.');
    } catch { setMsg('Failed to save settings.'); }
    setSaving(false);
    setTimeout(() => setMsg(''), 4000);
  };

  const sections = [
    { id: 'site_content', title: 'Website Content', desc: 'Contact info, address, social links for footer', icon: '🌍' },
    { id: 'payments', title: 'Payment Gateways', desc: 'Razorpay & Stripe API keys', icon: '💳' },
    { id: 'general', title: 'General', desc: 'Platform name, logo, timezone', icon: '🌐' },
    { id: 'email', title: 'Email', desc: 'SMTP settings, email templates', icon: '✉️' },
    { id: 'notifications', title: 'Notifications', desc: 'Push, email, SMS alerts', icon: '🔔' },
  ];

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', borderRadius: 10,
    border: `1px solid ${S.borderSubtle}`, background: S.input?.background || (S.isDark ? 'rgba(12,15,45,0.85)' : '#eef1fb'),
    color: S.textPrimary, fontSize: 13, outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box',
  };

  if (activeSection === 'site_content') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setActiveSection('')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>🌍 Website Content Settings</h2>
        </div>

        {msg && (
          <div style={{
            padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500,
            background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
            color: msg.includes('success') ? '#34d399' : '#fb7185',
            border: `1px solid ${msg.includes('success') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
          }}>{msg}</div>
        )}

        {/* Logo Upload */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #059669, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20 }}>🖼️</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Site Logo</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>Displayed in Navbar, Footer, Preloader &amp; Login pages</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Current Logo Preview */}
            <div style={{
              width: 180, height: 80, borderRadius: 12,
              border: `2px dashed ${S.borderSubtle}`,
              background: S.input?.background || '#eef1fb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
            }}>
              <img
                src={settings.site_logo ? `${API_URL.replace('/api', '')}${settings.site_logo}` : '/images/logo.png'}
                alt="Current Logo"
                style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
              />
            </div>
            {/* Upload Area */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '20px 16px', borderRadius: 12,
                border: `2px dashed ${S.borderSubtle}`,
                background: S.input?.background || '#eef1fb',
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 5 * 1024 * 1024) {
                      setMsg('File too large. Max 5MB.'); setTimeout(() => setMsg(''), 4000); return;
                    }
                    setSaving(true); setMsg('');
                    try {
                      const formData = new FormData();
                      formData.append('logo', file);
                      const r = await fetch(`${API_URL}/admin/settings/logo`, {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${getAdminToken()}` },
                        body: formData,
                      });
                      const data = await r.json();
                      if (data.success) {
                        setMsg('Logo uploaded successfully! Refresh the page to see changes across the site.');
                        setSettings(p => ({ ...p, site_logo: data.data.logo_url }));
                      } else {
                        setMsg(data.message || 'Logo upload failed.');
                      }
                    } catch { setMsg('Failed to upload logo.'); }
                    setSaving(false);
                    setTimeout(() => setMsg(''), 5000);
                    e.target.value = '';
                  }}
                />
                <span style={{ fontSize: 28, marginBottom: 6 }}>📤</span>
                <span style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>
                  {saving ? 'Uploading...' : 'Click to upload new logo'}
                </span>
                <span style={{ color: S.textMuted, fontSize: 11, marginTop: 4 }}>PNG, JPG, WebP, or SVG • Max 5MB</span>
              </label>
            </div>
          </div>
        </div>

        {/* Hero Slider Images Upload */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20 }}>🖼️</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Hero Slider Images</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>Manage the scrolling background images on the home landing page.</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Current Sliders Preview */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {(() => {
                let sliders = [];
                if (settings.hero_sliders) {
                  try { sliders = JSON.parse(settings.hero_sliders); } catch(e){}
                }
                return sliders.map((url, i) => (
                  <div key={i} style={{
                    position: 'relative', width: 140, height: 80, borderRadius: 12,
                    border: `1px solid ${S.borderSubtle}`, overflow: 'hidden'
                  }}>
                    <img src={`${API_URL.replace('/api', '')}${url}`} alt={`Slider ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button 
                      onClick={async () => {
                        if (!confirm('Remove this slider image?')) return;
                        try {
                          const r = await fetch(`${API_URL}/admin/settings/sliders`, {
                            method: 'DELETE', headers: adminHeaders(), body: JSON.stringify({ url })
                          });
                          const data = await r.json();
                          if (data.success) {
                            setMsg('Slider removed!');
                            const updated = sliders.filter(u => u !== url);
                            setSettings(p => ({ ...p, hero_sliders: JSON.stringify(updated) }));
                            setTimeout(() => setMsg(''), 3000);
                          }
                        } catch(e) {}
                      }}
                      style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', borderRadius: 4, width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}
                    >✕</button>
                  </div>
                ));
              })()}
            </div>

            {/* Upload Area */}
            <div>
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '20px 16px', borderRadius: 12,
                border: `2px dashed ${S.borderSubtle}`,
                background: S.input?.background || '#eef1fb',
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
                <input
                  type="file" multiple
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (!files || files.length === 0) return;
                    setSaving(true); setMsg('');
                    try {
                      const formData = new FormData();
                      for (let i = 0; i < files.length; i++) formData.append('sliders', files[i]);
                      const r = await fetch(`${API_URL}/admin/settings/sliders`, {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${getAdminToken()}` },
                        body: formData,
                      });
                      const data = await r.json();
                      if (data.success) {
                        setMsg('Sliders uploaded successfully!');
                        setSettings(p => ({ ...p, hero_sliders: JSON.stringify(data.data.sliders) }));
                      } else {
                        setMsg(data.message || 'Slider upload failed.');
                      }
                    } catch { setMsg('Failed to upload sliders.'); }
                    setSaving(false);
                    setTimeout(() => setMsg(''), 5000);
                    e.target.value = '';
                  }}
                />
                <span style={{ fontSize: 28, marginBottom: 6 }}>📤</span>
                <span style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>
                  {saving ? 'Uploading...' : 'Click to add more slider images'}
                </span>
                <span style={{ color: S.textMuted, fontSize: 11, marginTop: 4 }}>PNG, JPG, or WebP</span>
              </label>
            </div>
          </div>
        </div>

        {/* Hero Background Video URL */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #ef4444, #dc2626)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20 }}>▶️</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Hero Video Background URL (YouTube)</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>If provided, a muted, looping YouTube video will play in the background instead of sliding images.</div>
            </div>
          </div>
          <div>
            <input
              type="text"
              value={settings.hero_video_url || ''}
              onChange={e => setSettings(p => ({ ...p, hero_video_url: e.target.value }))}
              placeholder="e.g. https://www.youtube.com/watch?v=XXXXXXXXXXX"
              style={{ ...inputStyle, maxWidth: 500, marginRight: 12, marginBottom: 12 }}
            />
            <button onClick={() => saveSettings({ hero_video_url: settings.hero_video_url || '' }, 'site_content')}
              style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(29,93,155,0.3)' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Video URL'}
            </button>
            {settings.hero_video_url && (
              <button onClick={() => {
                setSettings(p => ({ ...p, hero_video_url: '' }));
                saveSettings({ hero_video_url: '' }, 'site_content');
              }} style={{ marginLeft: 12, padding: '10px 20px', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(239,68,68,0.3)' }} disabled={saving}>
                Remove Video
              </button>
            )}
          </div>
        </div>

        {/* Contact Information */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20 }}>📞</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Contact Information</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>Displayed in the website footer &quot;Get in Touch&quot; section</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>✉️ Contact Email</label>
              <input style={inputStyle} placeholder="info@way2vidyalaya.com" value={settings.site_email || ''}
                onChange={e => setSettings(p => ({ ...p, site_email: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>📞 Phone Number</label>
              <input style={inputStyle} placeholder="9100040866" value={settings.site_phone || ''}
                onChange={e => setSettings(p => ({ ...p, site_phone: e.target.value }))} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>📍 Address</label>
              <input style={inputStyle} placeholder="Hyderabad, India" value={settings.site_address || ''}
                onChange={e => setSettings(p => ({ ...p, site_address: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20 }}>🔗</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Social Media Links</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>Social links shown in the footer icons</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>𝕏 Twitter / X URL</label>
              <input style={inputStyle} placeholder="https://twitter.com/yourpage" value={settings.social_twitter || ''}
                onChange={e => setSettings(p => ({ ...p, social_twitter: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>📘 Facebook URL</label>
              <input style={inputStyle} placeholder="https://facebook.com/yourpage" value={settings.social_facebook || ''}
                onChange={e => setSettings(p => ({ ...p, social_facebook: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>💼 LinkedIn URL</label>
              <input style={inputStyle} placeholder="https://linkedin.com/company/yourpage" value={settings.social_linkedin || ''}
                onChange={e => setSettings(p => ({ ...p, social_linkedin: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>▶️ YouTube URL</label>
              <input style={inputStyle} placeholder="https://youtube.com/@yourchannel" value={settings.social_youtube || ''}
                onChange={e => setSettings(p => ({ ...p, social_youtube: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Save */}
        <button onClick={() => saveSettings({
          site_email: settings.site_email || '',
          site_phone: settings.site_phone || '',
          site_address: settings.site_address || '',
          social_twitter: settings.social_twitter || '',
          social_facebook: settings.social_facebook || '',
          social_linkedin: settings.social_linkedin || '',
          social_youtube: settings.social_youtube || '',
        }, 'site_content')} disabled={saving}
          style={{ ...S.btnPrimary, alignSelf: 'flex-start', opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving...' : '💾 Save Website Content'}
        </button>

        <div style={{ ...S.card, padding: 20 }}>
          <p style={{ color: S.textMuted, fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>ℹ️</span> These details will appear in the footer &quot;Get in Touch&quot; section across all pages. Changes take effect immediately.
          </p>
        </div>
      </div>
    );
  }

  if (activeSection === 'payments') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setActiveSection('')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>💳 Payment Gateway Settings</h2>
        </div>

        {msg && (
          <div style={{
            padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500,
            background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
            color: msg.includes('success') ? '#34d399' : '#fb7185',
            border: `1px solid ${msg.includes('success') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
          }}>{msg}</div>
        )}

        {/* Razorpay */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #2563eb, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>R</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Razorpay</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>UPI, Cards, NetBanking for Indian payments</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Key ID *</label>
              <input style={inputStyle} placeholder="rzp_live_xxxxxxxxxxxx" value={settings.razorpay_key_id || ''}
                onChange={e => setSettings(p => ({ ...p, razorpay_key_id: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Key Secret *</label>
              <input style={inputStyle} type="password" placeholder="••••••••••••••••" value={settings.razorpay_key_secret || ''}
                onChange={e => setSettings(p => ({ ...p, razorpay_key_secret: e.target.value }))} />
            </div>
          </div>
          <button onClick={() => saveSettings({ razorpay_key_id: settings.razorpay_key_id || '', razorpay_key_secret: settings.razorpay_key_secret || '' }, 'payments')}
            disabled={saving} style={{ ...S.btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save Razorpay Keys'}
          </button>
        </div>

        {/* Stripe */}
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>S</span>
            </div>
            <div>
              <div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 16 }}>Stripe</div>
              <div style={{ color: S.textMuted, fontSize: 12 }}>International card payments</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Publishable Key</label>
              <input style={inputStyle} placeholder="pk_live_xxxxxxxxxxxx" value={settings.stripe_publishable_key || ''}
                onChange={e => setSettings(p => ({ ...p, stripe_publishable_key: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Secret Key</label>
              <input style={inputStyle} type="password" placeholder="••••••••••••••••" value={settings.stripe_secret_key || ''}
                onChange={e => setSettings(p => ({ ...p, stripe_secret_key: e.target.value }))} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Webhook Secret</label>
              <input style={inputStyle} type="password" placeholder="whsec_xxxxxxxxxxxx" value={settings.stripe_webhook_secret || ''}
                onChange={e => setSettings(p => ({ ...p, stripe_webhook_secret: e.target.value }))} />
            </div>
          </div>
          <button onClick={() => saveSettings({ stripe_publishable_key: settings.stripe_publishable_key || '', stripe_secret_key: settings.stripe_secret_key || '', stripe_webhook_secret: settings.stripe_webhook_secret || '' }, 'payments')}
            disabled={saving} style={{ ...S.btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save Stripe Keys'}
          </button>
        </div>

        <div style={{ ...S.card, padding: 20 }}>
          <p style={{ color: S.textMuted, fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🔒</span> API keys are stored securely in the database and used server-side only. Never expose secret keys to the frontend.
          </p>
        </div>
      </div>
    );
  }

  if (activeSection === 'general') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setActiveSection('')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>🌐 General Settings</h2>
        </div>
        {msg && <div style={{ padding: '12px 18px', borderRadius: 12, fontSize: 13, background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)', color: msg.includes('success') ? '#34d399' : '#fb7185' }}>{msg}</div>}
        
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Platform Name</label>
              <input style={inputStyle} placeholder="OXRICH" value={settings.platform_name || ''} onChange={e => setSettings(p => ({ ...p, platform_name: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Default Currency</label>
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={settings.currency || 'USD'} onChange={e => setSettings(p => ({ ...p, currency: e.target.value }))}>
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Support Email</label>
              <input style={inputStyle} placeholder="support@oxrich.com" value={settings.support_email || ''} onChange={e => setSettings(p => ({ ...p, support_email: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Contact Phone</label>
              <input style={inputStyle} placeholder="+1 234 567 8900" value={settings.contact_phone || ''} onChange={e => setSettings(p => ({ ...p, contact_phone: e.target.value }))} />
            </div>
          </div>
          <button onClick={() => saveSettings({ platform_name: settings.platform_name, currency: settings.currency, support_email: settings.support_email, contact_phone: settings.contact_phone }, 'general')}
            disabled={saving} style={{ ...S.btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save General Settings'}
          </button>
        </div>
      </div>
    );
  }

  if (activeSection === 'email') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setActiveSection('')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>✉️ Email & SMTP Settings</h2>
        </div>
        {msg && <div style={{ padding: '12px 18px', borderRadius: 12, fontSize: 13, background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)', color: msg.includes('success') ? '#34d399' : '#fb7185' }}>{msg}</div>}
        
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>SMTP Host</label>
              <input style={inputStyle} placeholder="smtp.mailtrap.io" value={settings.smtp_host || ''} onChange={e => setSettings(p => ({ ...p, smtp_host: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>SMTP Port</label>
              <input style={inputStyle} placeholder="587" value={settings.smtp_port || ''} onChange={e => setSettings(p => ({ ...p, smtp_port: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>SMTP User</label>
              <input style={inputStyle} value={settings.smtp_user || ''} onChange={e => setSettings(p => ({ ...p, smtp_user: e.target.value }))} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>SMTP Password</label>
              <input style={inputStyle} type="password" value={settings.smtp_pass || ''} onChange={e => setSettings(p => ({ ...p, smtp_pass: e.target.value }))} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>From Email Address</label>
              <input style={inputStyle} placeholder="noreply@oxrich.com" value={settings.smtp_from || ''} onChange={e => setSettings(p => ({ ...p, smtp_from: e.target.value }))} />
            </div>
          </div>
          <button onClick={() => saveSettings({ smtp_host: settings.smtp_host, smtp_port: settings.smtp_port, smtp_user: settings.smtp_user, smtp_pass: settings.smtp_pass, smtp_from: settings.smtp_from }, 'email')}
            disabled={saving} style={{ ...S.btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save Email Settings'}
          </button>
        </div>
      </div>
    );
  }

  if (activeSection === 'notifications') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setActiveSection('')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>🔔 Notification Settings</h2>
        </div>
        {msg && <div style={{ padding: '12px 18px', borderRadius: 12, fontSize: 13, background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)', color: msg.includes('success') ? '#34d399' : '#fb7185' }}>{msg}</div>}
        
        <div style={{ ...S.card, padding: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
            <div>
               <label style={{ color: S.textPrimary, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                 <input type="checkbox" checked={settings.enable_email_alerts === 'true'} onChange={e => setSettings(p => ({ ...p, enable_email_alerts: e.target.checked ? 'true' : 'false' }))} />
                 Enable Email Alerts for New Applications
               </label>
            </div>
            <div>
               <label style={{ color: S.textPrimary, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                 <input type="checkbox" checked={settings.enable_sms_alerts === 'true'} onChange={e => setSettings(p => ({ ...p, enable_sms_alerts: e.target.checked ? 'true' : 'false' }))} />
                 Enable SMS Alerts
               </label>
            </div>
            <div style={{ marginTop: 10 }}>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Admin Alert Email (Alerts are sent here)</label>
              <input style={inputStyle} placeholder="admin@oxrich.com" value={settings.admin_alert_email || ''} onChange={e => setSettings(p => ({ ...p, admin_alert_email: e.target.value }))} />
            </div>
          </div>
          <button onClick={() => saveSettings({ enable_email_alerts: settings.enable_email_alerts, enable_sms_alerts: settings.enable_sms_alerts, admin_alert_email: settings.admin_alert_email }, 'notifications')}
            disabled={saving} style={{ ...S.btnPrimary, marginTop: 20, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save Notification Settings'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Platform Settings</h2>
      {sections.map(s => (
        <div key={s.id} onClick={() => setActiveSection(s.id)} style={{ ...S.card, padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.1)'; e.currentTarget.style.transform = 'translateX(0)'; }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 26 }}>{s.icon}</span>
            <div><div style={{ color: S.textPrimary, fontWeight: 700, fontSize: 15 }}>{s.title}</div><div style={{ color: S.textMuted, fontSize: 12, marginTop: 2 }}>{s.desc}</div></div>
          </div>
          <svg width="20" height="20" fill="none" stroke={S.textMuted} viewBox="0 0 24 24"><path strokeLinecap="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  const [sideOpen, setSideOpen] = useState(false);
  const [time, setTime] = useState('');
  const [adminUser, setAdminUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const isDark = false;
  const S = getStyles(isDark);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const user = localStorage.getItem('admin_user');
    if (!token) { window.location.href = '/admin/login'; return; }
    setAdminUser(user ? JSON.parse(user) : null);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    tick(); const t = setInterval(tick, 60000); return () => clearInterval(t);
  }, []);

  const handleLogout = () => { localStorage.removeItem('admin_token'); localStorage.removeItem('admin_user'); window.location.href = '/admin/login'; };

  if (!authChecked) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f0f2fc', gap: 16 }}>
      <div style={{ width: 44, height: 44, border: '3px solid #e5e7eb', borderTopColor: '#1D5D9B', borderRadius: '50%', animation: 'adminspin 0.8s linear infinite' }} />
      <style>{`@keyframes adminspin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ color: '#585e93', fontSize: 14 }}>Loading admin panel...</div>
    </div>
  );

  const tabMap: Record<string, React.FC<{S: any}>> = {
    dashboard: DashboardTab, applicants: ApplicantsTab, universities: UniversitiesTab, courses: CoursesTab,
    applications: ApplicationsTab, students: StudentsTab, documents: DocumentsTab, predictor: PredictorLeadsTab,
    payments: PaymentsTab, crm: CRMLeadsTab, agents: AgentsTab, whatsapp: WhatsAppTab, messages: MessagesTab, notifications: NotificationsTab, consultations: ConsultationsTab, coupons: CouponsTab, users: AdminUsersTab, settings: SettingsTab,
  };
  const TabContent = tabMap[tab] || DashboardTab;

  const tabLabel = (id: string) => sidebarItems.find(i => i.id === id)?.label || id;
  const tabIcon = (id: string) => sidebarItems.find(i => i.id === id)?.icon || '📊';

  return (
    <div style={S.page} className="admin-dashboard-container">
      <aside className={`dashboard-sidebar ${sideOpen ? 'open' : ''}`} style={{ ...S.aside(sideOpen), ...(typeof window !== 'undefined' && window.innerWidth >= 1024 ? S.asideLg : {}) }}>
        <div style={S.brand} className="sidebar-brand">
          <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <img src="/images/logo.png" alt="Way2Vidyalaya Logo" style={{ height: 42, width: 'auto' }} />
          </Link>
        </div>
        <nav style={S.nav}>
          {sidebarItems.filter(item => {
            if (adminUser?.role === 'super_admin') return true;
            const perms = adminUser?.permissions ? (typeof adminUser.permissions === 'string' ? JSON.parse(adminUser.permissions) : adminUser.permissions) : null;
            if (perms?.modules && perms.modules[item.perm]) {
              return perms.modules[item.perm].view;
            }
            // By default, if permissions aren't fully set up, fallback to role logic or just allow basic defaults
            // This prevents lockout if role presets aren't initialized
            if (!perms?.modules) return true;
            return false;
          }).map(item => (
            <button key={item.id} onClick={() => { setTab(item.id); setSideOpen(false); }} style={S.navBtn(tab === item.id)}
              onMouseEnter={e => { if (tab !== item.id) { e.currentTarget.style.background = S.navHoverBg; e.currentTarget.style.color = S.navHoverColor; } }}
              onMouseLeave={e => { if (tab !== item.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = S.textMuted; } }}>
              <span style={{ fontSize: 17 }}>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: '16px 20px', borderTop: `1px solid ${S.borderSubtle}`, flexShrink: 0 }}>
          <div style={{ padding: '12px 16px', borderRadius: 12, background: S.profileBg, border: `1px solid ${S.profileBorder}`, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 800, boxShadow: '0 2px 8px rgba(29,93,155,0.3)' }}>{adminUser?.name?.[0] || 'A'}</div>
            <div style={{ flex: 1 }}><div style={{ color: S.textPrimary, fontSize: 12, fontWeight: 600 }}>{adminUser?.name || 'Admin'}</div><div style={{ color: S.textMuted, fontSize: 10 }}>{adminUser?.role || 'Admin'}</div></div>
          </div>
          <button onClick={handleLogout} style={{ width: '100%', marginTop: 8, padding: '8px', borderRadius: 8, border: '1px solid rgba(220,38,38,0.12)', background: 'rgba(220,38,38,0.04)', color: '#dc2626', fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.04)'; }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Logout
          </button>
        </div>
      </aside>

      {sideOpen && <div className="dashboard-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 55 }} onClick={() => setSideOpen(false)} />}

      <div className="dashboard-main" style={S.content}>
        <header className="dashboard-header" style={S.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Hamburger for mobile */}
            <button className="flex lg:hidden lg:!hidden hamburger-btn" onClick={() => setSideOpen(true)} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${S.borderSubtle}`, background: S.bgHover, cursor: 'pointer', display: 'none', alignItems: 'center', justifyContent: 'center', color: S.textPrimary, fontSize: 18 }}>
              ☰
            </button>
            {/* Breadcrumbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 15 }}>{tabIcon(tab)}</span>
              <span style={{ color: S.textMuted, fontSize: 13 }}>Admin</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={S.textMuted} strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
              <h1 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, margin: 0 }}>{tabLabel(tab)}</h1>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{time}</div>
              <div style={{ color: S.textMuted, fontSize: 10 }}>{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</div>
            </div>
            <div style={{ width: 1, height: 28, background: S.borderSubtle }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px 6px 6px', borderRadius: 12, background: S.bgHover, border: `1px solid ${S.borderSubtle}`, cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 800, boxShadow: '0 2px 8px rgba(29,93,155,0.25)' }}>{adminUser?.name?.[0] || 'A'}</div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: S.textPrimary, fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{adminUser?.name || 'Admin'}</div>
                <div style={{ color: S.textMuted, fontSize: 10 }}>{adminUser?.role || 'Admin'}</div>
              </div>
            </div>
          </div>
        </header>
        <main className="dashboard-content" style={S.main}><TabContent S={S} setTab={setTab} /></main>
      </div>
    </div>
  );
}
