'use client';
import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

interface WaConfig {
  id?: string;
  phone_number_id: string;
  access_token: string;
  access_token_masked?: string;
  business_account_id: string;
  verify_token: string;
  api_version: string;
  is_active: boolean;
  admin_phone: string;
  default_country_code: string;
}

interface WaAlert {
  id: string;
  alert_key: string;
  category: string;
  label: string;
  description: string;
  is_enabled: boolean;
  send_to_user: boolean;
  send_to_admin: boolean;
  message_template: string;
}

interface WaLog {
  id: string;
  alert_key: string;
  phone_number: string;
  message: string;
  status: string;
  wa_message_id: string;
  error_message: string;
  createdAt: string;
}

export default function WhatsAppTab({ S }: { S: any }) {
  const [view, setView] = useState<'config' | 'alerts' | 'logs'>('config');
  const [config, setConfig] = useState<WaConfig>({
    phone_number_id: '', access_token: '', business_account_id: '', verify_token: '',
    api_version: 'v21.0', is_active: false, admin_phone: '', default_country_code: '91'
  });
  const [alerts, setAlerts] = useState<WaAlert[]>([]);
  const [logs, setLogs] = useState<WaLog[]>([]);
  const [logPagination, setLogPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState('');
  const [testPhone, setTestPhone] = useState('');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [editTemplate, setEditTemplate] = useState<WaAlert | null>(null);
  const [editTemplateText, setEditTemplateText] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [tokenInput, setTokenInput] = useState('');

  const showMsg = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 5000); };

  // Fetch
  const fetchConfig = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/config`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) {
        setConfig(data.data);
        setTokenInput('');
      }
    } catch { }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/alerts`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setAlerts(data.data);
    } catch { }
  };

  const fetchLogs = async (page = 1) => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/logs?page=${page}&limit=30`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) {
        setLogs(data.data);
        setLogPagination(data.pagination);
      }
    } catch { }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchConfig();
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (view === 'alerts') fetchAlerts();
    if (view === 'logs') fetchLogs();
  }, [view]);

  // Save config
  const saveConfig = async () => {
    setSaving(true);
    try {
      const payload: any = { ...config };
      if (tokenInput) payload.access_token = tokenInput;
      else delete payload.access_token;
      delete payload.access_token_masked;
      const res = await fetch(`${API_URL}/whatsapp/config`, {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showMsg('✅ Configuration saved!');
        fetchConfig();
      } else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
    setSaving(false);
  };

  // Test connection
  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_URL}/whatsapp/test`, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify({ phone: testPhone || config.admin_phone })
      });
      const data = await res.json();
      if (data.success) {
        showMsg(`✅ ${data.message}`);
        setTestResult({ success: true, message: data.message });
        // Refresh logs
        fetchLogs();
      } else {
        showMsg(`❌ ${data.message}`);
        setTestResult({ success: false, message: data.message });
      }
    } catch (err: any) {
      const errMsg = 'Network error. Make sure the backend is running.';
      showMsg(`❌ ${errMsg}`);
      setTestResult({ success: false, message: errMsg });
    }
    setTesting(false);
  };

  // Toggle master switch
  const toggleMaster = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/config`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ is_active: !config.is_active })
      });
      const data = await res.json();
      if (data.success) {
        setConfig(prev => ({ ...prev, is_active: !prev.is_active }));
        showMsg(config.is_active ? '⚠️ WhatsApp alerts disabled.' : '✅ WhatsApp alerts enabled!');
      }
    } catch { showMsg('❌ Network error.'); }
  };

  // Toggle individual alert
  const toggleAlert = async (alert: WaAlert, field: 'is_enabled' | 'send_to_user' | 'send_to_admin') => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/alerts/${alert.id}`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ [field]: !alert[field] })
      });
      const data = await res.json();
      if (data.success) {
        setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, [field]: !a[field] } : a));
      }
    } catch { }
  };

  // Save template
  const saveTemplate = async () => {
    if (!editTemplate) return;
    try {
      const res = await fetch(`${API_URL}/whatsapp/alerts/${editTemplate.id}`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ message_template: editTemplateText })
      });
      const data = await res.json();
      if (data.success) {
        showMsg('✅ Template saved!');
        setAlerts(prev => prev.map(a => a.id === editTemplate.id ? { ...a, message_template: editTemplateText } : a));
        setEditTemplate(null);
      }
    } catch { showMsg('❌ Network error.'); }
  };

  // Bulk toggle
  const bulkToggle = async (action: string) => {
    try {
      const res = await fetch(`${API_URL}/whatsapp/alerts-bulk`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (data.success) { showMsg(`✅ ${data.message}`); fetchAlerts(); }
    } catch { showMsg('❌ Network error.'); }
  };

  // Styles
  const cardStyle: React.CSSProperties = {
    background: S.isDark ? 'rgba(10,13,40,0.85)' : '#ffffff',
    border: `1px solid ${S.isDark ? 'rgba(99,102,241,0.08)' : '#e2e8f0'}`,
    borderRadius: 16, padding: 24, marginBottom: 16,
    boxShadow: S.isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 1px 4px rgba(0,0,0,0.06)',
  };
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px', borderRadius: 10,
    border: `1px solid ${S.isDark ? 'rgba(99,102,241,0.12)' : '#cbd5e1'}`,
    background: S.isDark ? 'rgba(12,15,45,0.85)' : '#f8fafc',
    color: S.isDark ? '#e0e7ff' : '#1e293b', fontSize: 13, outline: 'none', boxSizing: 'border-box' as const,
  };
  const labelStyle: React.CSSProperties = { color: S.isDark ? '#a5b4fc' : '#334155', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 };
  const btnPrimary: React.CSSProperties = {
    padding: '10px 22px', borderRadius: 10, border: 'none',
    background: 'linear-gradient(135deg, #25D366, #128C7E)', color: '#fff',
    fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(37,211,102,0.3)',
  };
  const btnOutline: React.CSSProperties = {
    padding: '8px 16px', borderRadius: 8,
    border: `1px solid ${S.isDark ? 'rgba(99,102,241,0.2)' : '#e2e8f0'}`,
    background: 'transparent', color: S.isDark ? '#a5b4fc' : '#475569',
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
  };

  const toggleSwitch = (active: boolean, onClick: () => void, size: 'sm' | 'md' = 'md') => {
    const w = size === 'sm' ? 36 : 44;
    const h = size === 'sm' ? 20 : 24;
    const dot = size === 'sm' ? 16 : 20;
    return (
      <div onClick={onClick} style={{
        width: w, height: h, borderRadius: h, cursor: 'pointer', transition: 'all 0.3s',
        background: active ? '#25D366' : (S.isDark ? 'rgba(99,102,241,0.15)' : '#e2e8f0'),
        position: 'relative', flexShrink: 0,
      }}>
        <div style={{
          width: dot, height: dot, borderRadius: '50%', background: '#fff',
          position: 'absolute', top: (h - dot) / 2, left: active ? w - dot - (h - dot) / 2 : (h - dot) / 2,
          transition: 'all 0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }} />
      </div>
    );
  };

  const categoryIcon: Record<string, string> = {
    auth: '🔐', application: '📋', agent: '🤝', payment: '💳', consultation: '📞', admin: '👑',
  };

  const categoryLabel: Record<string, string> = {
    auth: 'Authentication & Signup', application: 'Applications', agent: 'Campus Advisors', payment: 'Payments', consultation: 'Consultations', admin: 'Admin',
  };

  const statusDot = (s: string) => {
    const colors: Record<string, string> = { sent: '#25D366', delivered: '#3b82f6', read: '#6366f1', failed: '#ef4444' };
    return <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors[s] || '#94a3b8', display: 'inline-block', marginRight: 6 }} />;
  };

  if (loading) return <div style={{ color: S.textMuted, padding: 40, textAlign: 'center' }}>Loading WhatsApp settings...</div>;

  // Group alerts by category
  const alertsByCategory: Record<string, WaAlert[]> = {};
  alerts.forEach(a => {
    if (!alertsByCategory[a.category]) alertsByCategory[a.category] = [];
    alertsByCategory[a.category].push(a);
  });

  return (
    <div>
      {msg && (
        <div style={{
          padding: '14px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600, marginBottom: 16,
          background: msg.startsWith('✅') ? 'rgba(37,211,102,0.12)' : msg.startsWith('⚠️') ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
          color: msg.startsWith('✅') ? '#25D366' : msg.startsWith('⚠️') ? '#f59e0b' : '#ef4444',
          border: `1px solid ${msg.startsWith('✅') ? 'rgba(37,211,102,0.3)' : msg.startsWith('⚠️') ? 'rgba(245,158,11,0.3)' : 'rgba(239,68,68,0.3)'}`,
          position: 'sticky' as const, top: 0, zIndex: 50,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span>{msg}</span>
          <button onClick={() => setMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'inherit', padding: '0 4px' }}>✕</button>
        </div>
      )}

      {/* Header with Master Toggle */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12,
        background: S.isDark ? 'rgba(10,13,40,0.85)' : '#ffffff',
        border: `1px solid ${S.isDark ? 'rgba(99,102,241,0.08)' : '#e2e8f0'}`,
        borderRadius: 16, padding: '20px 24px',
        boxShadow: S.isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 1px 4px rgba(0,0,0,0.06)',
      }}>
        <div>
          <h2 style={{ color: S.textPrimary, fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, margin: 0 }}>
            <span style={{ fontSize: 28 }}>📱</span> WhatsApp Alerts
          </h2>
          <p style={{ color: S.textMuted, fontSize: 13, margin: '4px 0 0' }}>Meta Cloud API (WhatsApp Business Platform) Integration</p>
        </div>
        <div onClick={toggleMaster} style={{
          display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer',
          padding: '10px 20px', borderRadius: 12,
          background: config.is_active
            ? (S.isDark ? 'rgba(37,211,102,0.1)' : 'rgba(37,211,102,0.08)')
            : (S.isDark ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.05)'),
          border: `1px solid ${config.is_active ? 'rgba(37,211,102,0.3)' : 'rgba(239,68,68,0.2)'}`,
          transition: 'all 0.3s',
        }}>
          <div>
            <div style={{ color: config.is_active ? '#25D366' : '#ef4444', fontSize: 13, fontWeight: 700 }}>
              {config.is_active ? '● ACTIVE' : '○ INACTIVE'}
            </div>
            <div style={{ color: S.textMuted, fontSize: 10, marginTop: 2 }}>Click to {config.is_active ? 'disable' : 'enable'}</div>
          </div>
          {toggleSwitch(config.is_active, () => {})}
        </div>
      </div>

      {/* Connection Status */}
      {config.phone_number_id && (
        <div style={{
          display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap',
        }}>
          <div style={{
            flex: 1, minWidth: 140, padding: '12px 16px', borderRadius: 12,
            background: config.phone_number_id ? (S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4') : (S.isDark ? 'rgba(239,68,68,0.06)' : '#fef2f2'),
            border: `1px solid ${config.phone_number_id ? 'rgba(37,211,102,0.15)' : 'rgba(239,68,68,0.15)'}`,
          }}>
            <div style={{ fontSize: 11, color: S.textMuted, fontWeight: 600 }}>Phone Number ID</div>
            <div style={{ fontSize: 13, color: '#25D366', fontWeight: 700 }}>{config.phone_number_id ? '✓ Configured' : '✗ Missing'}</div>
          </div>
          <div style={{
            flex: 1, minWidth: 140, padding: '12px 16px', borderRadius: 12,
            background: config.access_token_masked ? (S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4') : (S.isDark ? 'rgba(239,68,68,0.06)' : '#fef2f2'),
            border: `1px solid ${config.access_token_masked ? 'rgba(37,211,102,0.15)' : 'rgba(239,68,68,0.15)'}`,
          }}>
            <div style={{ fontSize: 11, color: S.textMuted, fontWeight: 600 }}>Access Token</div>
            <div style={{ fontSize: 13, color: config.access_token_masked ? '#25D366' : '#ef4444', fontWeight: 700 }}>{config.access_token_masked ? '✓ Configured' : '✗ Missing'}</div>
          </div>
          <div style={{
            flex: 1, minWidth: 140, padding: '12px 16px', borderRadius: 12,
            background: config.admin_phone ? (S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4') : (S.isDark ? 'rgba(245,158,11,0.06)' : '#fffbeb'),
            border: `1px solid ${config.admin_phone ? 'rgba(37,211,102,0.15)' : 'rgba(245,158,11,0.15)'}`,
          }}>
            <div style={{ fontSize: 11, color: S.textMuted, fontWeight: 600 }}>Admin Phone</div>
            <div style={{ fontSize: 13, color: config.admin_phone ? '#25D366' : '#f59e0b', fontWeight: 700 }}>{config.admin_phone || '⚠ Not set'}</div>
          </div>
          <div style={{
            flex: 1, minWidth: 140, padding: '12px 16px', borderRadius: 12,
            background: config.is_active ? (S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4') : (S.isDark ? 'rgba(239,68,68,0.06)' : '#fef2f2'),
            border: `1px solid ${config.is_active ? 'rgba(37,211,102,0.15)' : 'rgba(239,68,68,0.15)'}`,
          }}>
            <div style={{ fontSize: 11, color: S.textMuted, fontWeight: 600 }}>Status</div>
            <div style={{ fontSize: 13, color: config.is_active ? '#25D366' : '#ef4444', fontWeight: 700 }}>{config.is_active ? '🟢 Active' : '🔴 Disabled'}</div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { id: 'config' as const, label: '⚙️ API Configuration', },
          { id: 'alerts' as const, label: '🔔 Alert Toggles' },
          { id: 'logs' as const, label: '📜 Message Logs' },
        ].map(t => (
          <button key={t.id} onClick={() => setView(t.id)} style={{
            padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
            background: view === t.id ? (S.isDark ? 'rgba(37,211,102,0.12)' : '#f0fdf4') : 'transparent',
            color: view === t.id ? '#25D366' : (S.isDark ? '#7e86bf' : '#64748b'),
            border: `1px solid ${view === t.id ? 'rgba(37,211,102,0.25)' : (S.isDark ? 'rgba(99,102,241,0.08)' : '#e2e8f0')}`,
          }}>{t.label}</button>
        ))}
      </div>

      {/* ===== CONFIG VIEW ===== */}
      {view === 'config' && (
        <>
          {/* Info banner */}
          <div style={{ ...cardStyle, background: S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4', borderColor: 'rgba(37,211,102,0.2)', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 32, flexShrink: 0 }}>💡</span>
            <div>
              <h4 style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, margin: '0 0 6px' }}>How to Connect</h4>
              <ol style={{ color: S.textMuted, fontSize: 12, lineHeight: 1.8, margin: 0, paddingLeft: 16 }}>
                <li>Go to <strong>Meta for Developers</strong> → Your App → <strong>WhatsApp → API Setup</strong></li>
                <li>Copy your <strong>Phone Number ID</strong> (shown below the phone number dropdown)</li>
                <li>Generate a <strong>Permanent Access Token</strong> (see below)</li>
                <li>Add the recipient phone as a <strong>test number</strong> in API Setup → "To" field (required in Dev mode)</li>
                <li>Paste credentials below → <strong>Save → Test</strong></li>
              </ol>
            </div>
          </div>

          {/* Permanent Token Warning */}
          <div style={{ ...cardStyle, background: S.isDark ? 'rgba(245,158,11,0.06)' : '#fffbeb', borderColor: 'rgba(245,158,11,0.25)', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 28, flexShrink: 0 }}>⚠️</span>
            <div>
              <h4 style={{ color: '#f59e0b', fontSize: 14, fontWeight: 700, margin: '0 0 6px' }}>Important: Use a Permanent Token</h4>
              <p style={{ color: S.textMuted, fontSize: 12, lineHeight: 1.7, margin: 0 }}>
                The <strong>"Generate access token"</strong> button on Meta's API Setup page creates a <strong style={{ color: '#ef4444' }}>temporary token that expires in ~24 hours</strong>. 
                For production use, you need a <strong>permanent (System User) token</strong>:
              </p>
              <ol style={{ color: S.textMuted, fontSize: 12, lineHeight: 1.8, margin: '8px 0 0', paddingLeft: 16 }}>
                <li>Go to <strong>business.facebook.com</strong> → Business Settings → Users → <strong>System Users</strong></li>
                <li>Create a system user (Admin role) → Click <strong>"Generate New Token"</strong></li>
                <li>Select your WhatsApp app → Add permissions: <code style={{ background: S.isDark ? 'rgba(99,102,241,0.1)' : '#f1f5f9', padding: '1px 6px', borderRadius: 4 }}>whatsapp_business_messaging</code>, <code style={{ background: S.isDark ? 'rgba(99,102,241,0.1)' : '#f1f5f9', padding: '1px 6px', borderRadius: 4 }}>whatsapp_business_management</code></li>
                <li>Copy the generated token — this one <strong>never expires</strong></li>
              </ol>
            </div>
          </div>

          {/* API Credentials */}
          <div style={cardStyle}>
            <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>🔑 API Credentials</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div>
                <label style={labelStyle}>Phone Number ID *</label>
                <input value={config.phone_number_id} onChange={e => setConfig(p => ({ ...p, phone_number_id: e.target.value }))}
                  placeholder="e.g. 123456789012345" style={inputStyle} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Access Token * <span style={{ fontWeight: 400, color: S.textMuted }}>(paste the full token from Meta Developer Console)</span></label>
                <div style={{ position: 'relative' }}>
                  <textarea
                    value={tokenInput || ''}
                    onChange={e => setTokenInput(e.target.value.trim())}
                    placeholder={config.access_token_masked ? `Current token: ${config.access_token_masked}  —  Paste new token here to update` : 'Paste your permanent access token from Meta Developer Console'}
                    style={{ ...inputStyle, height: 80, resize: 'vertical', fontFamily: 'monospace', fontSize: 12, lineHeight: 1.5 }}
                  />
                </div>
                {config.access_token_masked && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#25D366', display: 'inline-block' }} />
                    <span style={{ fontSize: 11, color: '#25D366', fontWeight: 600 }}>Token saved: {config.access_token_masked}</span>
                  </div>
                )}
              </div>
              <div>
                <label style={labelStyle}>Business Account ID</label>
                <input value={config.business_account_id} onChange={e => setConfig(p => ({ ...p, business_account_id: e.target.value }))}
                  placeholder="Optional" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>API Version</label>
                <select value={config.api_version} onChange={e => setConfig(p => ({ ...p, api_version: e.target.value }))} style={inputStyle}>
                  {['v22.0', 'v21.0', 'v20.0', 'v19.0', 'v18.0'].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Admin Phone (receives alerts)</label>
                <input value={config.admin_phone} onChange={e => setConfig(p => ({ ...p, admin_phone: e.target.value }))}
                  placeholder="919876543210 (with country code)" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Default Country Code</label>
                <input value={config.default_country_code} onChange={e => setConfig(p => ({ ...p, default_country_code: e.target.value }))}
                  placeholder="91" style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
              <button onClick={saveConfig} disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
                {saving ? '⏳ Saving...' : '💾 Save Configuration'}
              </button>
            </div>
          </div>

          {/* Test Connection */}
          <div style={cardStyle}>
            <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>🧪 Test Connection</h3>
            <p style={{ color: S.textMuted, fontSize: 12, margin: '0 0 16px' }}>
              Send a test message to verify your API credentials. <strong>Note:</strong> In Meta Development mode, you can only send to phone numbers added as test recipients in your Meta Dashboard.
            </p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label style={labelStyle}>Recipient Phone Number (with country code)</label>
                <input value={testPhone} onChange={e => setTestPhone(e.target.value)} 
                  placeholder={config.admin_phone || '919876543210'} style={inputStyle} />
              </div>
              <button onClick={testConnection} disabled={testing} style={{ 
                ...btnPrimary, opacity: testing ? 0.6 : 1, whiteSpace: 'nowrap',
                minWidth: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                {testing ? (
                  <><span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> Sending...</>
                ) : (
                  '📤 Send Test Message'
                )}
              </button>
            </div>
            {/* Test Result */}
            {testResult && (
              <div style={{
                marginTop: 14, padding: '14px 18px', borderRadius: 12,
                background: testResult.success ? (S.isDark ? 'rgba(37,211,102,0.08)' : '#f0fdf4') : (S.isDark ? 'rgba(239,68,68,0.08)' : '#fef2f2'),
                border: `1px solid ${testResult.success ? 'rgba(37,211,102,0.25)' : 'rgba(239,68,68,0.25)'}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 20 }}>{testResult.success ? '✅' : '❌'}</span>
                  <div>
                    <div style={{ color: testResult.success ? '#25D366' : '#ef4444', fontSize: 14, fontWeight: 700 }}>
                      {testResult.success ? 'Message Sent Successfully!' : 'Failed to Send'}
                    </div>
                    <div style={{ color: S.textMuted, fontSize: 12, marginTop: 2 }}>{testResult.message}</div>
                  </div>
                </div>
                {!testResult.success && (
                  <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 8, background: S.isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc', fontSize: 11, color: S.textMuted, lineHeight: 1.6 }}>
                    <strong>Troubleshooting:</strong><br/>
                    • Verify your <strong>Access Token</strong> is valid and not expired<br/>
                    • Check the <strong>Phone Number ID</strong> matches your Meta Dashboard<br/>
                    • In Development mode, recipient must be in your <strong>test phone numbers</strong> list<br/>
                    • Make sure the phone number includes country code (e.g., 91 for India)
                  </div>
                )}
              </div>
            )}
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

          {/* Webhook (reference) */}
          <div style={cardStyle}>
            <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>🔗 Webhook Setup (Optional)</h3>
            <p style={{ color: S.textMuted, fontSize: 12, marginBottom: 12 }}>For receiving delivery status callbacks, configure the webhook in Meta Dashboard:</p>
            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <label style={labelStyle}>Callback URL</label>
                <input value={`${typeof window !== 'undefined' ? window.location.origin : ''}/api/whatsapp/webhook`} readOnly style={{ ...inputStyle, background: S.isDark ? 'rgba(12,15,45,0.5)' : '#f1f5f9' }} />
              </div>
              <div>
                <label style={labelStyle}>Verify Token</label>
                <input value={config.verify_token || ''} onChange={e => setConfig(p => ({ ...p, verify_token: e.target.value }))} placeholder="Any secret string" style={inputStyle} />
              </div>
            </div>
          </div>
        </>
      )}

      {/* ===== ALERTS VIEW ===== */}
      {view === 'alerts' && (
        <>
          {/* Bulk Actions */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <button onClick={() => bulkToggle('enable_all')} style={{ ...btnOutline, color: '#25D366', borderColor: 'rgba(37,211,102,0.3)' }}>✅ Enable All</button>
            <button onClick={() => bulkToggle('disable_all')} style={{ ...btnOutline, color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}>⛔ Disable All</button>
          </div>

          {!config.is_active && (
            <div style={{ ...cardStyle, background: S.isDark ? 'rgba(245,158,11,0.06)' : '#fffbeb', borderColor: 'rgba(245,158,11,0.2)', marginBottom: 20 }}>
              <p style={{ color: '#f59e0b', fontSize: 13, fontWeight: 600, margin: 0 }}>
                ⚠️ Master switch is OFF. Enable WhatsApp from the header toggle to start sending messages.
              </p>
            </div>
          )}

          {Object.entries(alertsByCategory).map(([category, catAlerts]) => (
            <div key={category} style={{ marginBottom: 24 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{categoryIcon[category] || '📌'}</span> {categoryLabel[category] || category}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {catAlerts.map(alert => (
                  <div key={alert.id} style={{
                    ...cardStyle, marginBottom: 0, padding: '16px 20px',
                    opacity: alert.is_enabled ? 1 : 0.6,
                    borderLeft: `3px solid ${alert.is_enabled ? '#25D366' : (S.isDark ? 'rgba(99,102,241,0.1)' : '#e2e8f0')}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ color: S.textPrimary, fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{alert.label}</div>
                        <div style={{ color: S.textMuted, fontSize: 12 }}>{alert.description}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ color: S.textMuted, fontSize: 11, fontWeight: 600 }}>User</span>
                          {toggleSwitch(alert.send_to_user, () => toggleAlert(alert, 'send_to_user'), 'sm')}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ color: S.textMuted, fontSize: 11, fontWeight: 600 }}>Admin</span>
                          {toggleSwitch(alert.send_to_admin, () => toggleAlert(alert, 'send_to_admin'), 'sm')}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {toggleSwitch(alert.is_enabled, () => toggleAlert(alert, 'is_enabled'))}
                        </div>
                        <button onClick={() => { setEditTemplate(alert); setEditTemplateText(alert.message_template || ''); }} style={{ ...btnOutline, padding: '5px 12px', fontSize: 11 }}>
                          ✏️ Template
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {alerts.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: S.textMuted }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📱</div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>No alert configurations found</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>They will be auto-created when you first visit this page.</div>
            </div>
          )}

          {/* Template Edit Modal */}
          {editTemplate && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setEditTemplate(null)}>
              <div style={{ background: S.isDark ? '#0a0d28' : '#ffffff', borderRadius: 16, padding: 28, maxWidth: 600, width: '100%', maxHeight: '80vh', overflow: 'auto', boxShadow: '0 25px 50px rgba(0,0,0,0.25)', border: `1px solid ${S.isDark ? 'rgba(99,102,241,0.12)' : '#e2e8f0'}` }} onClick={e => e.stopPropagation()}>
                <h3 style={{ color: S.textPrimary, fontSize: 18, fontWeight: 800, marginBottom: 8 }}>✏️ Edit Message Template</h3>
                <p style={{ color: S.textMuted, fontSize: 12, marginBottom: 16 }}><strong>{editTemplate.label}</strong> — Use {`{{variable}}`} placeholders</p>

                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Available Variables</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['name', 'email', 'phone', 'otp', 'app_number', 'university', 'course', 'status', 'amount', 'agent_name', 'student_name', 'date', 'time', 'order_id', 'timestamp'].map(v => (
                      <span key={v} onClick={() => setEditTemplateText(p => p + `{{${v}}}`)} style={{
                        padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                        background: S.isDark ? 'rgba(37,211,102,0.1)' : '#f0fdf4',
                        color: '#25D366', border: '1px solid rgba(37,211,102,0.2)',
                      }}>{`{{${v}}}`}</span>
                    ))}
                  </div>
                </div>

                <textarea value={editTemplateText} onChange={e => setEditTemplateText(e.target.value)}
                  style={{ ...inputStyle, height: 200, resize: 'vertical', fontFamily: 'monospace', fontSize: 13, lineHeight: 1.6 }}
                  placeholder="Type your message template..." />

                {/* Preview */}
                <div style={{ marginTop: 12, padding: 14, borderRadius: 10, background: S.isDark ? 'rgba(37,211,102,0.06)' : '#f0fdf4', border: '1px solid rgba(37,211,102,0.15)' }}>
                  <div style={{ color: '#25D366', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>📱 PREVIEW</div>
                  <pre style={{ color: S.textPrimary, fontSize: 12, margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.6, fontFamily: 'inherit' }}>
                    {editTemplateText.replace(/\{\{(\w+)\}\}/g, (_, k) => `[${k}]`)}
                  </pre>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
                  <button onClick={() => setEditTemplate(null)} style={btnOutline}>Cancel</button>
                  <button onClick={saveTemplate} style={btnPrimary}>💾 Save Template</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ===== LOGS VIEW ===== */}
      {view === 'logs' && (
        <>
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>📜 Message Logs</h3>
              <span style={{ color: S.textMuted, fontSize: 12 }}>{logPagination.total} messages total</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Status', 'Alert', 'Phone', 'Message', 'Time'].map(h => (
                      <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: S.textMuted, fontSize: 11, fontWeight: 700, borderBottom: `2px solid ${S.isDark ? 'rgba(99,102,241,0.08)' : '#e2e8f0'}`, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id} style={{ borderBottom: `1px solid ${S.isDark ? 'rgba(99,102,241,0.04)' : '#f1f5f9'}` }}>
                      <td style={{ padding: '10px 12px', fontSize: 12 }}>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          {statusDot(log.status)}
                          <span style={{ color: log.status === 'failed' ? '#ef4444' : '#25D366', fontWeight: 600, textTransform: 'capitalize' }}>{log.status}</span>
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', color: S.textPrimary, fontSize: 12, fontWeight: 600 }}>{log.alert_key.replace(/_/g, ' ')}</td>
                      <td style={{ padding: '10px 12px', color: S.textMuted, fontSize: 12 }}>{log.phone_number}</td>
                      <td style={{ padding: '10px 12px', color: S.textMuted, fontSize: 12, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.message?.substring(0, 80)}...</td>
                      <td style={{ padding: '10px 12px', color: S.textMuted, fontSize: 11, whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length === 0 && (
                <div style={{ textAlign: 'center', padding: 50, color: S.textMuted }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
                  <div style={{ fontWeight: 600 }}>No messages sent yet</div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>Messages will appear here after WhatsApp alerts are triggered.</div>
                </div>
              )}
            </div>

            {/* Pagination */}
            {logPagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
                <button disabled={logPagination.page <= 1} onClick={() => fetchLogs(logPagination.page - 1)} style={{ ...btnOutline, opacity: logPagination.page <= 1 ? 0.4 : 1 }}>← Prev</button>
                <span style={{ color: S.textMuted, fontSize: 12, padding: '8px 12px' }}>Page {logPagination.page} of {logPagination.pages}</span>
                <button disabled={logPagination.page >= logPagination.pages} onClick={() => fetchLogs(logPagination.page + 1)} style={{ ...btnOutline, opacity: logPagination.page >= logPagination.pages ? 0.4 : 1 }}>Next →</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
