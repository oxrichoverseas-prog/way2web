'use client';
import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

export default function AgentsTab({ S }: { S: any }) {
  const [agents, setAgents] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [reports, setReports] = useState<any>({});
  const [view, setView] = useState<'list' | 'create' | 'detail' | 'edit' | 'withdrawals' | 'reports'>('list');
  const [selectedDetail, setSelectedDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ message: string; onConfirm: () => void } | null>(null);
  const [processing, setProcessing] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Create/Edit form
  const [form, setForm] = useState({ full_name: '', mobile_number: '', email: '', password: '', city: '', experience: '', status: 'APPROVED', level: 1, bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState('');

  // Commission form
  const [commAmount, setCommAmount] = useState('');
  const [commAppId, setCommAppId] = useState('');
  const [commDesc, setCommDesc] = useState('');

  // Deduct form
  const [deductAmount, setDeductAmount] = useState('');
  const [deductReason, setDeductReason] = useState('');

  // ===== FETCH =====
  const fetchAgents = async () => {
    setLoading(true);
    try {
      const url = filterStatus ? `${API_URL}/admin/agents?status=${filterStatus}` : `${API_URL}/admin/agents`;
      const res = await fetch(url, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setAgents(data.data);
    } catch { }
    setLoading(false);
  };

  const fetchWithdrawals = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/withdrawals?status=PENDING`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setWithdrawals(data.data);
    } catch { }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/agent-reports`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setReports(data.data);
    } catch { }
  };

  const fetchAgentDetail = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/admin/agents/${id}`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setSelectedDetail(data.data);
    } catch { }
  };

  useEffect(() => { fetchAgents(); }, [filterStatus]);

  // ===== ACTIONS =====
  const showMsg = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 5000); };

  const createAgent = async () => {
    if (!form.full_name || !form.mobile_number || !form.email || !form.password || !form.city) {
      showMsg('❌ Please fill all required fields.'); return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/admin/agents`, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        showMsg('✅ Agent created successfully!');
        setForm({ full_name: '', mobile_number: '', email: '', password: '', city: '', experience: '', status: 'APPROVED', level: 1, bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' });
        setView('list');
        fetchAgents();
      } else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
    setSaving(false);
  };

  const updateAgent = async () => {
    if (!editingId) return;
    setSaving(true);
    try {
      const payload: any = { ...form };
      if (!payload.password) delete payload.password; // Don't send empty password
      const res = await fetch(`${API_URL}/admin/agents/${editingId}`, {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showMsg('✅ Agent updated!');
        setView('list'); setEditingId('');
        fetchAgents();
      } else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
    setSaving(false);
  };

  const deleteAgent = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete agent "${name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API_URL}/admin/agents/${id}`, { method: 'DELETE', headers: authHeaders() });
      const data = await res.json();
      if (data.success) { showMsg('✅ Agent deleted.'); fetchAgents(); }
      else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
  };

  const updateStatus = async (id: string, status: string) => {
    if (!confirm(`Set this agent as ${status}?`)) return;
    try {
      const res = await fetch(`${API_URL}/admin/agents/${id}/status`, {
        method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) { showMsg(`✅ Agent ${status.toLowerCase()}.`); fetchAgents(); }
      else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
  };

  const creditCommission = async (agentId: string) => {
    if (!commAmount || parseFloat(commAmount) <= 0) { showMsg('❌ Enter valid amount.'); return; }
    try {
      const res = await fetch(`${API_URL}/admin/agents/${agentId}/commission`, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify({ amount: parseFloat(commAmount), application_id: commAppId, description: commDesc })
      });
      const data = await res.json();
      if (data.success) { showMsg(`✅ ${data.message}`); setCommAmount(''); setCommAppId(''); setCommDesc(''); fetchAgentDetail(agentId); fetchAgents(); }
      else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
  };

  const deductWallet = async (agentId: string) => {
    if (!deductAmount || parseFloat(deductAmount) <= 0) { showMsg('❌ Enter valid amount.'); return; }
    try {
      const res = await fetch(`${API_URL}/admin/agents/${agentId}/deduct`, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify({ amount: parseFloat(deductAmount), reason: deductReason })
      });
      const data = await res.json();
      if (data.success) { showMsg(`✅ ${data.message}`); setDeductAmount(''); setDeductReason(''); fetchAgentDetail(agentId); fetchAgents(); }
      else showMsg(`❌ ${data.message}`);
    } catch { showMsg('❌ Network error.'); }
  };

  const processWithdrawal = async (id: string, status: string) => {
    setConfirmAction({
      message: `Are you sure you want to ${status === 'APPROVED' ? 'APPROVE' : 'REJECT'} this withdrawal request?`,
      onConfirm: async () => {
        setConfirmAction(null);
        setProcessing(id);
        try {
          const res = await fetch(`${API_URL}/admin/withdrawals/${id}`, {
            method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status })
          });
          const data = await res.json();
          if (data.success) { showMsg(`✅ Withdrawal ${status.toLowerCase()} successfully!`); fetchWithdrawals(); }
          else showMsg(`❌ ${data.message}`);
        } catch (err) { console.error('Withdrawal process error:', err); showMsg('❌ Network error.'); }
        setProcessing('');
      }
    });
  };

  // ===== HELPERS =====
  const statusBadge = (s: string) => {
    const colors: Record<string, { bg: string; color: string }> = {
      PENDING: { bg: 'rgba(251,191,36,0.15)', color: '#fbbf24' },
      APPROVED: { bg: 'rgba(52,211,153,0.15)', color: '#34d399' },
      REJECTED: { bg: 'rgba(251,113,133,0.15)', color: '#fb7185' },
      FROZEN: { bg: 'rgba(99,102,241,0.15)', color: '#a5b4fc' },
    };
    const c = colors[s] || colors.PENDING;
    return { display: 'inline-flex', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: c.bg, color: c.color, textTransform: 'uppercase' as const };
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px', borderRadius: 10,
    border: `1px solid ${S.borderSubtle}`, background: S.input?.background || 'rgba(12,15,45,0.85)',
    color: S.textPrimary, fontSize: 13, outline: 'none', boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = { color: S.textMuted, fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 };

  const openEdit = (a: any) => {
    setForm({ full_name: a.full_name, mobile_number: a.mobile_number, email: a.email, password: '', city: a.city, experience: a.experience || '', status: a.status, level: a.level || 1, bank_name: a.bank_name || '', bank_account_number: a.bank_account_number || '', bank_ifsc: a.bank_ifsc || '', bank_full_name: a.bank_full_name || '' });
    setEditingId(a.id);
    setView('edit');
  };

  const openCreate = () => {
    setForm({ full_name: '', mobile_number: '', email: '', password: '', city: '', experience: '', status: 'APPROVED', level: 1, bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' });
    setEditingId('');
    setView('create');
  };

  return (
    <div>
      {msg && (
        <div style={{
          padding: '12px 18px', borderRadius: 12, fontSize: 13, fontWeight: 500, marginBottom: 16,
          background: msg.startsWith('✅') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)',
          color: msg.startsWith('✅') ? '#34d399' : '#fb7185',
          border: `1px solid ${msg.startsWith('✅') ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)'}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          {msg}
          <button onClick={() => setMsg('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}

      {/* Sub-navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {[
          { id: 'list', label: '🤝 All Campus Advisors' },
          { id: 'withdrawals', label: '💸 Withdrawals' },
          { id: 'reports', label: '📊 Reports' },
        ].map(t => (
          <button key={t.id} onClick={() => { setView(t.id as any); if (t.id === 'withdrawals') fetchWithdrawals(); if (t.id === 'reports') fetchReports(); }}
            style={{
              padding: '10px 20px', borderRadius: 12, fontSize: 13, fontWeight: view === t.id ? 700 : 500, cursor: 'pointer', transition: 'all 0.2s',
              background: view === t.id ? 'linear-gradient(135deg, rgba(29,93,155,0.15), rgba(58,123,182,0.08))' : 'transparent',
              border: view === t.id ? '1px solid rgba(29,93,155,0.2)' : `1px solid ${S.borderSubtle}`,
              color: view === t.id ? '#5A95CB' : S.textMuted,
            }}>{t.label}</button>
        ))}

        {/* Create Campus Advisor Button */}
        <button onClick={openCreate} style={{
          ...S.btnPrimary, marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6,
        }}>
          ➕ Create Campus Advisor
        </button>
      </div>

      {/* ===== CREATE / EDIT FORM ===== */}
      {(view === 'create' || view === 'edit') && (
        <div style={{ ...S.card, padding: 28, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button onClick={() => setView('list')} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
            <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>
              {view === 'create' ? '➕ Create New Campus Advisor' : '✏️ Edit Campus Advisor'}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            <div>
              <label style={labelStyle}>Full Name *</label>
              <input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Agent full name" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Mobile Number *</label>
              <input value={form.mobile_number} onChange={e => setForm(p => ({ ...p, mobile_number: e.target.value }))} placeholder="10-digit mobile" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="agent@email.com" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{view === 'edit' ? 'New Password (leave blank to keep)' : 'Password *'}</label>
              <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder={view === 'edit' ? 'Leave blank to keep current' : 'Min 6 chars'} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>City / District *</label>
              <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} placeholder="Hyderabad" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Experience</label>
              <input value={form.experience} onChange={e => setForm(p => ({ ...p, experience: e.target.value }))} placeholder="e.g. 2 years in education" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} style={{ ...inputStyle, appearance: 'auto' as any }}>
                <option value="APPROVED">Approved</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Rejected</option>
                <option value="FROZEN">Frozen</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Agent Level</label>
              <select value={form.level} onChange={e => setForm(p => ({ ...p, level: parseInt(e.target.value) }))} style={{ ...inputStyle, appearance: 'auto' as any }}>
                <option value={1}>Level 1</option>
                <option value={2}>Level 2</option>
                <option value={3}>Level 3</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', marginTop: 12, padding: '20px', background: 'rgba(29,93,155,0.03)', borderRadius: 16, border: `1px solid ${S.borderSubtle}` }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1D5D9B', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><span>🏦</span> Banking Details (for commission payouts)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Bank Name</label>
                  <input value={form.bank_name} onChange={e => setForm(p => ({ ...p, bank_name: e.target.value }))} placeholder="e.g. HDFC Bank" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Account Number</label>
                  <input value={form.bank_account_number} onChange={e => setForm(p => ({ ...p, bank_account_number: e.target.value }))} placeholder="Account No." style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>IFSC Code</label>
                  <input value={form.bank_ifsc} onChange={e => setForm(p => ({ ...p, bank_ifsc: e.target.value }))} placeholder="IFSC Code" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Full Name (As in Bank)</label>
                  <input value={form.bank_full_name} onChange={e => setForm(p => ({ ...p, bank_full_name: e.target.value }))} placeholder="Full Name" style={inputStyle} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
            <button onClick={view === 'create' ? createAgent : updateAgent} disabled={saving} style={S.btnPrimary}>
              {saving ? 'Saving...' : view === 'create' ? '✅ Create Campus Advisor' : '💾 Save Changes'}
            </button>
            <button onClick={() => setView('list')} style={S.actionBtn}>Cancel</button>
          </div>
        </div>
      )}

      {/* ===== AGENTS LIST VIEW ===== */}
      {view === 'list' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {['', 'PENDING', 'APPROVED', 'REJECTED', 'FROZEN'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: filterStatus === s ? 700 : 500, cursor: 'pointer',
                background: filterStatus === s ? 'rgba(29,93,155,0.15)' : 'transparent',
                border: filterStatus === s ? '1px solid rgba(29,93,155,0.3)' : `1px solid ${S.borderSubtle}`,
                color: filterStatus === s ? '#5A95CB' : S.textMuted,
              }}>{s || 'All'} {s === '' ? `(${agents.length})` : `(${agents.filter(a => a.status === s).length})`}</button>
            ))}
          </div>

          <div style={{ ...S.card, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Campus Advisor', 'Level', 'Mobile', 'City', 'Status', 'Wallet', 'ID Proof', 'Joined', 'Students', 'Actions'].map(h => (
                      <th key={h} style={S.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {agents.map((a: any) => (
                    <tr key={a.id}>
                      <td style={S.td}>
                        <div>
                          <div style={{ fontWeight: 600, color: S.textPrimary }}>{a.full_name}</div>
                        </div>
                      </td>
                      <td style={S.td}>
                        <span style={{ 
                          padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, 
                          background: a.level === 1 ? 'rgba(59,130,246,0.1)' : a.level === 2 ? 'rgba(139,92,246,0.1)' : 'rgba(236,72,153,0.1)',
                          color: a.level === 1 ? '#3b82f6' : a.level === 2 ? '#8b5cf6' : '#ec4899',
                        }}>
                          L{a.level || 1}
                        </span>
                      </td>
                      <td style={S.td}>{a.mobile_number}</td>
                      <td style={S.td}>{a.city}</td>
                      <td style={S.td}><span style={statusBadge(a.status)}>{a.status}</span></td>
                      <td style={{ ...S.td, fontWeight: 700 }}>₹{Number(a.wallet_balance || 0).toLocaleString()}</td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {a.id_proof_url ? (
                            <a href={`${API_URL.replace('/api', '')}${a.id_proof_url}`} target="_blank" rel="noreferrer" style={{ color: '#6366f1', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                              📄 ID Proof
                            </a>
                          ) : <span style={{ color: S.textMuted, fontSize: 11 }}>No ID</span>}
                          {a.business_proof_url ? (
                            <a href={`${API_URL.replace('/api', '')}${a.business_proof_url}`} target="_blank" rel="noreferrer" style={{ color: '#6366f1', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                              🏢 Biz Proof
                            </a>
                          ) : <span style={{ color: S.textMuted, fontSize: 11 }}>No Biz</span>}
                        </div>
                      </td>
                      <td style={{ ...S.td, fontSize: 12 }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td style={{ ...S.td, fontWeight: 700, textAlign: 'center' }}>{a.totalReferrals || 0}</td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          <button onClick={() => { fetchAgentDetail(a.id); setView('detail'); }}
                            style={{ ...S.actionBtn, fontSize: 11 }}>👁 View</button>
                          <button onClick={() => openEdit(a)} style={{ ...S.actionBtn, fontSize: 11 }}>✏️ Edit</button>
                          {a.status === 'PENDING' && (
                            <>
                              <button onClick={() => updateStatus(a.id, 'APPROVED')} style={{ ...S.actionBtn, borderColor: 'rgba(52,211,153,0.3)', color: '#34d399', fontSize: 11 }}>✅ Approve</button>
                              <button onClick={() => updateStatus(a.id, 'REJECTED')} style={{ ...S.actionBtn, borderColor: 'rgba(251,113,133,0.3)', color: '#fb7185', fontSize: 11 }}>❌ Reject</button>
                            </>
                          )}
                          {a.status === 'APPROVED' && (
                            <button onClick={() => updateStatus(a.id, 'FROZEN')} style={{ ...S.actionBtn, borderColor: 'rgba(99,102,241,0.3)', color: '#a5b4fc', fontSize: 11 }}>🔒 Freeze</button>
                          )}
                          {a.status === 'FROZEN' && (
                            <button onClick={() => updateStatus(a.id, 'APPROVED')} style={{ ...S.actionBtn, borderColor: 'rgba(52,211,153,0.3)', color: '#34d399', fontSize: 11 }}>🔓 Unfreeze</button>
                          )}
                          <button onClick={() => deleteAgent(a.id, a.full_name)} style={{ ...S.actionBtn, borderColor: 'rgba(251,113,133,0.3)', color: '#fb7185', fontSize: 11 }}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && agents.length === 0 && (
                <div style={{ textAlign: 'center', padding: 50, color: S.textMuted }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🤝</div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>No campus advisors yet</div>
                  <div style={{ fontSize: 13, marginBottom: 16 }}>Create your first campus advisor to get started with the referral system.</div>
                  <button onClick={openCreate} style={S.btnPrimary}>➕ Create First Campus Advisor</button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ===== AGENT DETAIL VIEW ===== */}
      {view === 'detail' && selectedDetail && (
        <>
          <button onClick={() => { setView('list'); setSelectedDetail(null); }} style={{ ...S.actionBtn, marginBottom: 16 }}>← Back to Agents</button>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 24 }}>
            {/* Agent Info Card */}
            <div style={{ ...S.card, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ color: S.textPrimary, fontSize: 18, fontWeight: 800 }}>🤝 Campus Advisor Profile</h3>
                <button onClick={() => openEdit(selectedDetail.agent)} style={S.actionBtn}>✏️ Edit</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { l: 'Name', v: selectedDetail.agent.full_name },
                  { l: 'Email', v: selectedDetail.agent.email },
                  { l: 'Mobile', v: selectedDetail.agent.mobile_number },
                  { l: 'City', v: selectedDetail.agent.city },
                  { l: 'Experience', v: selectedDetail.agent.experience || 'N/A' },
                  { l: 'Status', v: selectedDetail.agent.status },
                  { l: 'Wallet', v: `₹${Number(selectedDetail.agent.wallet_balance || 0).toLocaleString()}` },
                  { l: 'Joined', v: new Date(selectedDetail.agent.createdAt).toLocaleDateString() },
                  { l: 'IP Address', v: selectedDetail.agent.ip_address || 'N/A' },
                ].map((r, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${S.borderSubtle}` }}>
                    <span style={{ color: S.textMuted, fontSize: 12, fontWeight: 600 }}>{r.l}</span>
                    <span style={{ color: S.textPrimary, fontSize: 13, fontWeight: 600 }}>{r.v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                {selectedDetail.agent.id_proof_url && (
                  <a href={`${API_URL.replace('/api', '')}${selectedDetail.agent.id_proof_url}`} target="_blank" rel="noreferrer"
                    style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                    📄 View ID Proof
                  </a>
                )}
                {selectedDetail.agent.business_proof_url && (
                  <a href={`${API_URL.replace('/api', '')}${selectedDetail.agent.business_proof_url}`} target="_blank" rel="noreferrer"
                    style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                    🏢 View Biz Proof
                  </a>
                )}
              </div>
            </div>

            {/* Stats + Quick Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ ...S.card, padding: 20, borderLeft: '4px solid #6366f1' }}>
                <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 600 }}>Total Students Referred</div>
                <div style={{ color: S.textPrimary, fontSize: 28, fontWeight: 800 }}>{selectedDetail.stats.totalReferrals}</div>
              </div>
              <div style={{ ...S.card, padding: 20, borderLeft: '4px solid #10b981' }}>
                <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 600 }}>Confirmed Admissions</div>
                <div style={{ color: S.textPrimary, fontSize: 28, fontWeight: 800 }}>{selectedDetail.stats.confirmedAdmissions}</div>
              </div>
              {/* Status change shortcuts */}
              <div style={{ ...S.card, padding: 20 }}>
                <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 600, marginBottom: 12 }}>Quick Actions</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {selectedDetail.agent.status !== 'APPROVED' && <button onClick={() => { updateStatus(selectedDetail.agent.id, 'APPROVED'); fetchAgentDetail(selectedDetail.agent.id); }} style={{ ...S.actionBtn, borderColor: 'rgba(52,211,153,0.3)', color: '#34d399' }}>✅ Approve</button>}
                  {selectedDetail.agent.status !== 'FROZEN' && selectedDetail.agent.status === 'APPROVED' && <button onClick={() => { updateStatus(selectedDetail.agent.id, 'FROZEN'); fetchAgentDetail(selectedDetail.agent.id); }} style={{ ...S.actionBtn, borderColor: 'rgba(99,102,241,0.3)', color: '#a5b4fc' }}>🔒 Freeze</button>}
                  {selectedDetail.agent.status !== 'REJECTED' && <button onClick={() => { updateStatus(selectedDetail.agent.id, 'REJECTED'); fetchAgentDetail(selectedDetail.agent.id); }} style={{ ...S.actionBtn, borderColor: 'rgba(251,113,133,0.3)', color: '#fb7185' }}>❌ Reject</button>}
                </div>
              </div>
            </div>
          </div>

          {/* Commission Credit */}
          <div style={{ ...S.card, padding: 24, marginBottom: 16 }}>
            <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 16 }}>💰 Credit Commission</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div>
                <label style={labelStyle}>Amount (₹) *</label>
                <input type="number" value={commAmount} onChange={e => setCommAmount(e.target.value)} placeholder="e.g. 5000" style={{ ...inputStyle, width: 140 }} />
              </div>
              <div>
                <label style={labelStyle}>App ID (Optional)</label>
                <input value={commAppId} onChange={e => setCommAppId(e.target.value)} placeholder="Application ID" style={{ ...inputStyle, width: 160 }} />
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <input value={commDesc} onChange={e => setCommDesc(e.target.value)} placeholder="Reason" style={{ ...inputStyle, width: 200 }} />
              </div>
              <button onClick={() => creditCommission(selectedDetail.agent.id)} style={S.btnPrimary}>💰 Credit</button>
            </div>
          </div>

          {/* Deduct (Penalty) */}
          <div style={{ ...S.card, padding: 24, marginBottom: 16 }}>
            <h3 style={{ color: '#fb7185', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>⚠️ Deduct / Penalty</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div>
                <label style={labelStyle}>Amount (₹) *</label>
                <input type="number" value={deductAmount} onChange={e => setDeductAmount(e.target.value)} placeholder="e.g. 2000" style={{ ...inputStyle, width: 140 }} />
              </div>
              <div>
                <label style={labelStyle}>Reason</label>
                <input value={deductReason} onChange={e => setDeductReason(e.target.value)} placeholder="Fraud / Policy violation" style={{ ...inputStyle, width: 260 }} />
              </div>
              <button onClick={() => deductWallet(selectedDetail.agent.id)}
                style={{ ...S.btnPrimary, background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 4px 16px rgba(239,68,68,0.3)' }}>⚠️ Deduct</button>
            </div>
          </div>

          {/* Recent Transactions */}
          <div style={{ ...S.card, padding: 24 }}>
            <h3 style={{ color: S.textPrimary, fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📒 Transaction History</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Type', 'Amount', 'Status', 'Description', 'Date'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {selectedDetail.transactions?.map((t: any) => (
                    <tr key={t.id}>
                      <td style={S.td}>
                        <span style={{ color: t.type === 'CREDIT' ? '#34d399' : t.type === 'PENALTY' ? '#fb7185' : '#fbbf24', fontWeight: 700 }}>
                          {t.type === 'CREDIT' ? '↑ Credit' : t.type === 'PENALTY' ? '↓ Penalty' : '↓ Withdrawal'}
                        </span>
                      </td>
                      <td style={{ ...S.td, fontWeight: 700 }}>₹{Number(t.amount).toLocaleString()}</td>
                      <td style={S.td}><span style={statusBadge(t.status)}>{t.status}</span></td>
                      <td style={{ ...S.td, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</td>
                      <td style={{ ...S.td, fontSize: 12 }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!selectedDetail.transactions || selectedDetail.transactions.length === 0) && <div style={{ textAlign: 'center', padding: 40, color: S.textMuted }}>No transactions yet.</div>}
            </div>
          </div>
        </>
      )}

      {/* ===== WITHDRAWAL REQUESTS VIEW ===== */}
      {view === 'withdrawals' && (
        <div style={{ ...S.card, overflow: 'hidden' }}>
          <div style={{ padding: 20, borderBottom: `1px solid ${S.borderSubtle}` }}>
            <h3 style={{ color: S.textPrimary, fontSize: 18, fontWeight: 800 }}>💸 Pending Withdrawal Requests</h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Agent', 'Amount', 'Bank Details', 'Date', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {withdrawals.map((w: any) => (
                  <tr key={w.id}>
                    <td style={S.td}>
                      <div>
                        <div style={{ fontWeight: 600, color: S.textPrimary }}>{w.agent?.full_name}</div>
                        <div style={{ fontSize: 11, color: S.textMuted }}>{w.agent?.email} | Bal: ₹{Number(w.agent?.wallet_balance || 0).toLocaleString()}</div>
                      </div>
                    </td>
                    <td style={{ ...S.td, fontWeight: 700, fontSize: 15 }}>₹{Number(w.amount).toLocaleString()}</td>
                    <td style={{ ...S.td, fontSize: 12, maxWidth: 200 }}>{w.description}</td>
                    <td style={{ ...S.td, fontSize: 12 }}>{new Date(w.createdAt).toLocaleDateString()}</td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button disabled={processing === w.id} onClick={() => processWithdrawal(w.id, 'APPROVED')} style={{ ...S.actionBtn, borderColor: 'rgba(52,211,153,0.3)', color: '#34d399', opacity: processing === w.id ? 0.5 : 1 }}>✅ Approve</button>
                        <button disabled={processing === w.id} onClick={() => processWithdrawal(w.id, 'REJECTED')} style={{ ...S.actionBtn, borderColor: 'rgba(251,113,133,0.3)', color: '#fb7185', opacity: processing === w.id ? 0.5 : 1 }}>❌ Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {withdrawals.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: S.textMuted }}>No pending withdrawals.</div>}
          </div>
        </div>
      )}

      {/* ===== REPORTS VIEW ===== */}
      {view === 'reports' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total Campus Advisors', value: reports.totalAgents || 0, color: '#1D5D9B', icon: '🤝' },
              { label: 'Approved', value: reports.approvedAgents || 0, color: '#10b981', icon: '✅' },
              { label: 'Pending', value: reports.pendingAgents || 0, color: '#f59e0b', icon: '⏳' },
              { label: 'Students Referred', value: reports.totalReferrals || 0, color: '#3b82f6', icon: '👥' },
              { label: 'Admissions', value: reports.confirmedAdmissions || 0, color: '#8b5cf6', icon: '🎓' },
            ].map((s, i) => (
              <div key={i} style={{ ...S.card, padding: 20, borderTop: `3px solid ${s.color}` }}>
                <span style={{ fontSize: 24 }}>{s.icon}</span>
                <div style={{ color: S.textMuted, fontSize: 11, fontWeight: 600, marginTop: 8 }}>{s.label}</div>
                <div style={{ color: S.textPrimary, fontSize: 24, fontWeight: 800 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Top Agents */}
          <div style={{ ...S.card, overflow: 'hidden' }}>
            <div style={{ padding: 20, borderBottom: `1px solid ${S.borderSubtle}` }}>
              <h3 style={{ color: S.textPrimary, fontSize: 18, fontWeight: 800 }}>🏆 Top Performing Campus Advisors</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Rank', 'Campus Advisor', 'Students', 'Wallet Balance'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {(reports.topAgents || []).map((a: any, i: number) => (
                    <tr key={a.id}>
                      <td style={{ ...S.td, fontWeight: 800, color: i < 3 ? '#fbbf24' : S.textMuted }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </td>
                      <td style={S.td}>
                        <div>
                          <div style={{ fontWeight: 600, color: S.textPrimary }}>{a.full_name}</div>
                          <div style={{ fontSize: 11, color: S.textMuted }}>{a.email}</div>
                        </div>
                      </td>
                      <td style={{ ...S.td, fontWeight: 700 }}>{a.totalReferrals}</td>
                      <td style={{ ...S.td, fontWeight: 700 }}>₹{Number(a.wallet_balance || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!reports.topAgents || reports.topAgents.length === 0) && <div style={{ textAlign: 'center', padding: 40, color: S.textMuted }}>No agent data yet.</div>}
            </div>
          </div>
        </>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setConfirmAction(null)}>
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 28, maxWidth: 400, width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#1e293b', fontSize: 18, fontWeight: 800, marginBottom: 12 }}>⚠️ Confirm Action</h3>
            <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>{confirmAction.message}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmAction(null)} style={{ padding: '10px 20px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={confirmAction.onConfirm} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: '#ffffff', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>Yes, Proceed</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
