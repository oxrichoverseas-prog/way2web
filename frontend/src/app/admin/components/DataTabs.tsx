'use client';
import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/adminApi';
import Modal, { FormField, inputStyle, selectStyle, submitBtn, cancelBtn } from './Modal';
import { useCurrency } from '@/lib/useCurrency';

const msgBox: React.CSSProperties = { padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669', fontSize: 13, fontWeight: 500 };

export function AdminUsersTab({ S }: { S: any }) {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add'|'edit'|'resetPw'|null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [permTab, setPermTab] = useState<'info'|'modules'|'global'>('info');

  const modules = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'master_applicants', label: 'Master Applicants', icon: '📋' },
    { key: 'universities', label: 'Universities', icon: '🏛️' },
    { key: 'courses', label: 'Courses', icon: '📚' },
    { key: 'applications', label: 'Applications', icon: '📝' },
    { key: 'students', label: 'Students', icon: '👥' },
    { key: 'documents', label: 'Documents', icon: '📁' },
    { key: 'payments', label: 'Payments', icon: '💳' },
    { key: 'crm_leads', label: 'CRM Leads', icon: '🎯' },
    { key: 'campus_advisors', label: 'Campus Advisors', icon: '🤝' },
    { key: 'whatsapp_alerts', label: 'WhatsApp Alerts', icon: '📱' },
    { key: 'messages', label: 'Messages', icon: '💬' },
    { key: 'consultations', label: 'Consultations', icon: '📞' },
    { key: 'coupons', label: 'Coupons', icon: '🏷️' },
    { key: 'admin_users', label: 'Admin Users', icon: '🔐' },
    { key: 'settings', label: 'Settings', icon: '⚙️' },
  ];
  const actions = ['view', 'create', 'edit', 'delete'];

  // Global function permissions
  const globalFunctions = [
    { key: 'export_data', label: 'Export Data (CSV/Excel)', icon: '📥' },
    { key: 'import_data', label: 'Import Data', icon: '📤' },
    { key: 'bulk_actions', label: 'Bulk Actions (Delete, Update)', icon: '⚡' },
    { key: 'send_notifications', label: 'Send Notifications / Emails', icon: '📧' },
    { key: 'manage_roles', label: 'Manage Roles & Permissions', icon: '🛡️' },
    { key: 'view_reports', label: 'View Reports & Analytics', icon: '📈' },
    { key: 'system_settings', label: 'System Configuration', icon: '🔧' },
    { key: 'api_access', label: 'API Access & Webhooks', icon: '🔗' },
  ];

  // Role presets
  const rolePresets: Record<string, any> = {
    super_admin: {
      modules: Object.fromEntries(modules.map(m => [m.key, { view: true, create: true, edit: true, delete: true }])),
      global: Object.fromEntries(globalFunctions.map(g => [g.key, true])),
    },
    admin: {
      modules: Object.fromEntries(modules.map(m => [m.key, { view: true, create: true, edit: true, delete: m.key !== 'admin_users' && m.key !== 'settings' }])),
      global: Object.fromEntries(globalFunctions.map(g => [g.key, g.key !== 'manage_roles' && g.key !== 'system_settings' && g.key !== 'api_access'])),
    },
    manager: {
      modules: Object.fromEntries(modules.map(m => [m.key, {
        view: true,
        create: !['admin_users', 'settings'].includes(m.key),
        edit: !['admin_users', 'settings'].includes(m.key),
        delete: ['applications', 'crm_leads'].includes(m.key),
      }])),
      global: Object.fromEntries(globalFunctions.map(g => [g.key, ['export_data', 'view_reports', 'send_notifications'].includes(g.key)])),
    },
    counselor: {
      modules: Object.fromEntries(modules.map(m => [m.key, {
        view: ['dashboard', 'master_applicants', 'universities', 'courses', 'applications', 'students', 'crm_leads', 'messages', 'consultations'].includes(m.key),
        create: ['crm_leads', 'applications', 'messages', 'consultations'].includes(m.key),
        edit: ['crm_leads', 'applications', 'messages', 'consultations'].includes(m.key),
        delete: false,
      }])),
      global: Object.fromEntries(globalFunctions.map(g => [g.key, g.key === 'send_notifications'])),
    },
  };

  const blankPerms = {
    modules: Object.fromEntries(modules.map(m => [m.key, { view: false, create: false, edit: false, delete: false }])),
    global: Object.fromEntries(globalFunctions.map(g => [g.key, false])),
  };

  const blankForm = { name: '', email: '', password: '', role: 'counselor', phone: '', permissions: JSON.parse(JSON.stringify(rolePresets.counselor)) };
  const [form, setForm] = useState<any>(blankForm);

  const load = async () => { setLoading(true); try { const r = await adminApi.getAdmins(); setAdmins(r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(JSON.parse(JSON.stringify(blankForm))); setPermTab('info'); setModal('add'); };
  const openEdit = (a: any) => {
    setEditItem(a);
    const perms = a.permissions ? (typeof a.permissions === 'string' ? JSON.parse(a.permissions) : a.permissions) : JSON.parse(JSON.stringify(rolePresets[a.role] || blankPerms));
    setForm({ name: a.name, email: a.email, password: '', role: a.role, phone: a.phone || '', permissions: perms });
    setPermTab('info');
    setModal('edit');
  };

  const openResetPw = (a: any) => {
    setEditItem(a);
    setResetPassword('');
    setModal('resetPw');
  };

  const handleResetPw = async () => {
    if (!resetPassword || resetPassword.length < 8) {
      setMsg('Password must be at least 8 characters.');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    try {
      const r = await adminApi.resetAdminPassword(editItem.id, resetPassword);
      if (r.success) {
        setMsg(`Password reset for ${editItem.name}!`);
        setModal(null);
      } else {
        setMsg(r.message || 'Failed to reset password.');
      }
    } catch {
      setMsg('Error resetting password.');
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleRoleChange = (role: string) => {
    const preset = rolePresets[role] || blankPerms;
    setForm({ ...form, role, permissions: JSON.parse(JSON.stringify(preset)) });
  };

  const toggleModulePerm = (modKey: string, action: string) => {
    const perms = { ...form.permissions };
    perms.modules = { ...perms.modules };
    perms.modules[modKey] = { ...perms.modules[modKey], [action]: !perms.modules[modKey]?.[action] };
    setForm({ ...form, permissions: perms });
  };

  const toggleGlobalPerm = (key: string) => {
    const perms = { ...form.permissions };
    perms.global = { ...perms.global, [key]: !perms.global[key] };
    setForm({ ...form, permissions: perms });
  };

  const toggleAllModule = (modKey: string, allOn: boolean) => {
    const perms = { ...form.permissions };
    perms.modules = { ...perms.modules };
    perms.modules[modKey] = { view: allOn, create: allOn, edit: allOn, delete: allOn };
    setForm({ ...form, permissions: perms });
  };

  const handleSave = async () => {
    try {
      if (modal === 'add') {
        const r = await adminApi.createAdmin({ ...form, permissions: JSON.stringify(form.permissions) });
        if (r.success) { setMsg('Admin created!'); load(); setModal(null); } else setMsg(r.message);
      } else if (editItem) {
        const payload: any = { name: form.name, role: form.role, phone: form.phone, permissions: JSON.stringify(form.permissions) };
        const r = await adminApi.updateAdmin(editItem.id, payload);
        if (r.success) { 
          setMsg('Updated!'); 
          load(); 
          
          try {
            const currentUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
            if (currentUser.id === editItem.id && r.data) {
              localStorage.setItem('admin_user', JSON.stringify(r.data));
              // Trigger a basic reload to apply permissions to the menu
              setTimeout(() => window.location.reload(), 1000);
            }
          } catch(e) {}

          setModal(null); 
        } else setMsg(r.message);
      }
    } catch { setMsg('Error'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleToggleStatus = async (admin: any) => {
    // Prevent deactivating super_admin
    if (admin.role === 'super_admin') {
      setMsg('Cannot deactivate Super Admin.');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    const newStatus = admin.is_active === false ? true : false;
    try {
      const r = await adminApi.updateAdmin(admin.id, { is_active: newStatus });
      if (r.success) {
        setMsg(`${admin.name} is now ${newStatus ? 'Active' : 'Inactive'}`);
        load();
      } else {
        setMsg(r.message || 'Failed to update status');
      }
    } catch {
      setMsg('Error updating status');
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = admins.filter(a => !search || a.name?.toLowerCase().includes(search.toLowerCase()) || a.email?.toLowerCase().includes(search.toLowerCase()));
  const roleBadge: Record<string, string> = { super_admin: 'purple', admin: 'blue', manager: 'cyan', counselor: 'green' };

  const tabBtnStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 18px', borderRadius: 10, border: `1px solid ${active ? '#1D5D9B' : S.borderSubtle}`,
    background: active ? 'rgba(29,93,155,0.08)' : 'transparent', color: active ? '#1D5D9B' : S.textMuted,
    fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
  });

  const toggleStyle = (on: boolean): React.CSSProperties => ({
    width: 38, height: 22, borderRadius: 11, border: 'none',
    background: on ? '#1D5D9B' : '#d1d5db', cursor: 'pointer', position: 'relative',
    transition: 'all 0.25s ease', display: 'flex', alignItems: 'center',
    padding: '0 2px',
  });

  const toggleDot = (on: boolean): React.CSSProperties => ({
    width: 18, height: 18, borderRadius: '50%', background: '#fff',
    transform: on ? 'translateX(16px)' : 'translateX(0)',
    transition: 'transform 0.25s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
  });

  const statusToggleStyle = (on: boolean, disabled: boolean): React.CSSProperties => ({
    width: 42, height: 24, borderRadius: 12, border: 'none',
    background: disabled ? '#e5e7eb' : on ? '#059669' : '#d1d5db',
    cursor: disabled ? 'not-allowed' : 'pointer', position: 'relative',
    transition: 'all 0.3s ease', display: 'flex', alignItems: 'center',
    padding: '0 3px', opacity: disabled ? 0.6 : 1,
  });

  const statusToggleDot = (on: boolean): React.CSSProperties => ({
    width: 18, height: 18, borderRadius: '50%', background: '#fff',
    transform: on ? 'translateX(18px)' : 'translateX(0)',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
  });

  const checkStyle = (on: boolean, color: string): React.CSSProperties => ({
    width: 20, height: 20, borderRadius: 6, border: `2px solid ${on ? color : '#d1d5db'}`,
    background: on ? color : 'transparent', cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0,
  });

  const actionColors: Record<string, string> = { view: '#2563eb', create: '#059669', edit: '#d97706', delete: '#dc2626' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>🔐 Admin Users</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <input placeholder="Search admins..." style={{ ...S.input, width: 220 }} value={search} onChange={e => setSearch(e.target.value)} />
          <button style={S.btnPrimary} onClick={openAdd}>+ Add Admin</button>
        </div>
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 4 }}>
        {[
          { label: 'Total Admins', value: admins.length, icon: '👤', color: '#1D5D9B' },
          { label: 'Active', value: admins.filter(a => a.is_active !== false).length, icon: '✅', color: '#059669' },
          { label: 'Roles', value: [...new Set(admins.map(a => a.role))].length, icon: '🏷️', color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['User', 'Email', 'Role', 'Permissions', 'Status', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((a: any) => {
                const perms = a.permissions ? (typeof a.permissions === 'string' ? JSON.parse(a.permissions) : a.permissions) : null;
                const moduleCount = perms?.modules ? Object.values(perms.modules).filter((m: any) => m.view).length : 0;
                const globalCount = perms?.global ? Object.values(perms.global).filter(Boolean).length : 0;
                const isActive = a.is_active !== false;
                const isSuperAdmin = a.role === 'super_admin';
                return (
                  <tr key={a.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={S.td}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><div style={{ width: 34, height: 34, borderRadius: 10, background: isActive ? 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' : '#d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 800 }}>{a.name?.[0]}</div><span style={{ fontWeight: 600, color: isActive ? S.textPrimary : S.textMuted, opacity: isActive ? 1 : 0.6 }}>{a.name}</span></div></td>
                    <td style={S.td}><span style={{ color: S.textFaint }}>{a.email}</span></td>
                    <td style={S.td}><span style={S.badge(roleBadge[a.role] || 'blue')}>{a.role?.replace('_', ' ')}</span></td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'rgba(29,93,155,0.06)', color: '#1D5D9B', fontWeight: 600 }}>{moduleCount} modules</span>
                        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'rgba(124,58,237,0.06)', color: '#7c3aed', fontWeight: 600 }}>{globalCount} global</span>
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          style={statusToggleStyle(isActive, isSuperAdmin)}
                          onClick={() => handleToggleStatus(a)}
                          title={isSuperAdmin ? 'Cannot deactivate Super Admin' : `Click to ${isActive ? 'deactivate' : 'activate'} ${a.name}`}
                        >
                          <div style={statusToggleDot(isActive)} />
                        </button>
                        <span style={{ fontSize: 11, fontWeight: 600, color: isActive ? '#059669' : '#dc2626' }}>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={S.actionBtn} onClick={() => openEdit(a)}>Edit</button>
                        <button style={{...S.actionBtn, borderColor: 'rgba(234,179,8,0.2)', color: '#d97706'}} onClick={() => openResetPw(a)}>Reset</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>{search ? 'No admins match your search' : 'No admin users found'}</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {/* ═══ Reset Password Modal ═══ */}
      <Modal open={modal === 'resetPw'} onClose={() => setModal(null)} title={`Reset Password — ${editItem?.name || ''}`} width={440}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ padding: 16, borderRadius: 12, background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.12)' }}>
            <div style={{ fontSize: 13, color: '#92400e', fontWeight: 600 }}>⚠️ Resetting password for:</div>
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 13, fontWeight: 800 }}>{editItem?.name?.[0]}</div>
              <div>
                <div style={{ fontWeight: 700, color: '#1e293b', fontSize: 14 }}>{editItem?.name}</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>{editItem?.email}</div>
              </div>
            </div>
          </div>
          <FormField label="New Password">
            <input
              style={inputStyle}
              type="password"
              value={resetPassword}
              onChange={e => setResetPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              onKeyDown={e => e.key === 'Enter' && handleResetPw()}
            />
          </FormField>
          {resetPassword && resetPassword.length < 8 && (
            <div style={{ fontSize: 11, color: '#dc2626', fontWeight: 500 }}>⚠ Password must be at least 8 characters ({resetPassword.length}/8)</div>
          )}
          {resetPassword && resetPassword.length >= 8 && (
            <div style={{ fontSize: 11, color: '#059669', fontWeight: 500 }}>✓ Password length OK ({resetPassword.length} characters)</div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
            <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
            <button style={{...submitBtn, background: resetPassword.length >= 8 ? 'linear-gradient(135deg, #d97706, #f59e0b)' : '#d1d5db', cursor: resetPassword.length >= 8 ? 'pointer' : 'not-allowed'}} onClick={handleResetPw} disabled={resetPassword.length < 8}>🔑 Reset Password</button>
          </div>
        </div>
      </Modal>

      {/* ═══ Add/Edit Modal with Permissions ═══ */}
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Admin User' : `Edit Admin — ${editItem?.name || ''}`} width={660}>
        {/* Permission Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, borderBottom: `1px solid ${S.borderSubtle || '#e2e8f0'}`, paddingBottom: 12 }}>
          <button style={tabBtnStyle(permTab === 'info')} onClick={() => setPermTab('info')}>👤 Basic Info</button>
          <button style={tabBtnStyle(permTab === 'modules')} onClick={() => setPermTab('modules')}>🗂️ Module Permissions</button>
          <button style={tabBtnStyle(permTab === 'global')} onClick={() => setPermTab('global')}>⚡ Global Functions</button>
        </div>

        {/* TAB 1: Basic Info */}
        {permTab === 'info' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Name"><input style={inputStyle} value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></FormField>
            <FormField label="Email"><input style={inputStyle} type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} disabled={modal === 'edit'} /></FormField>
            {modal === 'add' && <FormField label="Password"><input style={inputStyle} type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></FormField>}
            <FormField label="Role">
              <select style={selectStyle} value={form.role} onChange={e => handleRoleChange(e.target.value)}>
                <option value="super_admin">Super Admin</option><option value="admin">Admin</option><option value="manager">Manager</option><option value="counselor">Counselor</option>
              </select>
            </FormField>
            <FormField label="Phone"><input style={inputStyle} value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></FormField>
            <div style={{ gridColumn: '1 / -1', padding: '12px 16px', borderRadius: 10, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)', fontSize: 12, color: '#64748b', lineHeight: 1.7 }}>
              💡 <strong>Tip:</strong> Changing the role will apply a preset permission template. You can then customize individual permissions in the <strong>Module Permissions</strong> and <strong>Global Functions</strong> tabs.
            </div>
          </div>
        )}

        {/* TAB 2: Module Permissions (Menu-wise CRUD) */}
        {permTab === 'modules' && (
          <div style={{ maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px 60px 60px 48px', gap: 6, padding: '8px 12px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, background: '#fff', zIndex: 2 }}>
              <span>Module</span>
              <span style={{ textAlign: 'center', color: actionColors.view }}>View</span>
              <span style={{ textAlign: 'center', color: actionColors.create }}>Create</span>
              <span style={{ textAlign: 'center', color: actionColors.edit }}>Edit</span>
              <span style={{ textAlign: 'center', color: actionColors.delete }}>Delete</span>
              <span style={{ textAlign: 'center' }}>All</span>
            </div>
            {modules.map(mod => {
              const mp = form.permissions?.modules?.[mod.key] || {};
              const allOn = mp.view && mp.create && mp.edit && mp.delete;
              return (
                <div key={mod.key} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px 60px 60px 48px', gap: 6, padding: '10px 12px', alignItems: 'center', borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(29,93,155,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{mod.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{mod.label}</span>
                  </div>
                  {actions.map(act => (
                    <div key={act} style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={checkStyle(mp[act], actionColors[act])} onClick={() => toggleModulePerm(mod.key, act)}>
                        {mp[act] && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>}
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <button style={toggleStyle(allOn)} onClick={() => toggleAllModule(mod.key, !allOn)}>
                      <div style={toggleDot(allOn)} />
                    </button>
                  </div>
                </div>
              );
            })}
            {/* Quick actions */}
            <div style={{ display: 'flex', gap: 8, padding: '14px 12px', borderTop: '2px solid #e2e8f0' }}>
              <button style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(5,150,105,0.15)', background: 'rgba(5,150,105,0.04)', color: '#059669', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => { const perms = { ...form.permissions }; perms.modules = Object.fromEntries(modules.map(m => [m.key, { view: true, create: true, edit: true, delete: true }])); setForm({ ...form, permissions: perms }); }}>
                ✅ Grant All
              </button>
              <button style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(220,38,38,0.15)', background: 'rgba(220,38,38,0.04)', color: '#dc2626', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => { const perms = { ...form.permissions }; perms.modules = Object.fromEntries(modules.map(m => [m.key, { view: false, create: false, edit: false, delete: false }])); setForm({ ...form, permissions: perms }); }}>
                ❌ Revoke All
              </button>
              <button style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(29,93,155,0.15)', background: 'rgba(29,93,155,0.04)', color: '#1D5D9B', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => { const perms = { ...form.permissions }; perms.modules = Object.fromEntries(modules.map(m => [m.key, { view: true, create: false, edit: false, delete: false }])); setForm({ ...form, permissions: perms }); }}>
                👁️ View Only
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Global Functions */}
        {permTab === 'global' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(124,58,237,0.04)', border: '1px solid rgba(124,58,237,0.08)', fontSize: 12, color: '#6b21a8', marginBottom: 12, fontWeight: 500 }}>
              ⚡ Global functions apply across all modules. These are high-level permissions for system-wide actions.
            </div>
            {globalFunctions.map(gf => (
              <div key={gf.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 12, border: '1px solid #f1f5f9', transition: 'all 0.15s', marginBottom: 4, background: form.permissions?.global?.[gf.key] ? 'rgba(29,93,155,0.02)' : 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#e2e8f0'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#f1f5f9'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 18 }}>{gf.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{gf.label}</span>
                </div>
                <button style={toggleStyle(form.permissions?.global?.[gf.key])} onClick={() => toggleGlobalPerm(gf.key)}>
                  <div style={toggleDot(form.permissions?.global?.[gf.key])} />
                </button>
              </div>
            ))}
            {/* Quick actions */}
            <div style={{ display: 'flex', gap: 8, paddingTop: 12, borderTop: '1px solid #e2e8f0', marginTop: 8 }}>
              <button style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(5,150,105,0.15)', background: 'rgba(5,150,105,0.04)', color: '#059669', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => { const perms = { ...form.permissions }; perms.global = Object.fromEntries(globalFunctions.map(g => [g.key, true])); setForm({ ...form, permissions: perms }); }}>
                ✅ Enable All
              </button>
              <button style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(220,38,38,0.15)', background: 'rgba(220,38,38,0.04)', color: '#dc2626', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => { const perms = { ...form.permissions }; perms.global = Object.fromEntries(globalFunctions.map(g => [g.key, false])); setForm({ ...form, permissions: perms }); }}>
                ❌ Disable All
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>
            Role: <strong style={{ color: '#1D5D9B', textTransform: 'uppercase' }}>{form.role?.replace('_', ' ')}</strong>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
            <button style={submitBtn} onClick={handleSave}>{modal === 'add' ? 'Create Admin' : 'Save Changes'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function ApplicationsTab({ S }: { S: any }) {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewItem, setViewItem] = useState<any>(null);

  const load = async () => { setLoading(true); try { const r = await adminApi.getApplications(); setApps(r.data?.applications || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: string) => {
    try { const r = await adminApi.updateApplicationStatus(id, status); if (r.success) { setMsg(`Status updated → ${status}`); load(); } } catch {} setTimeout(() => setMsg(''), 3000);
  };

  const filtered = apps.filter(a => {
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (a.student?.first_name?.toLowerCase().includes(s) || a.student?.last_name?.toLowerCase().includes(s) || String(a.id).includes(s));
    }
    return true;
  });

  const statusBadge: Record<string, string> = { draft: 'yellow', submitted: 'blue', under_review: 'cyan', approved: 'green', rejected: 'red', waitlisted: 'purple' };
  const statusCounts = { all: apps.length, submitted: apps.filter(a => a.status === 'submitted').length, under_review: apps.filter(a => a.status === 'under_review').length, approved: apps.filter(a => a.status === 'approved').length, rejected: apps.filter(a => a.status === 'rejected').length };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>📋 All Applications</h2>
        <input placeholder="Search by name or ID..." style={{ ...S.input, width: 280 }} value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {/* Status Filter Chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(statusCounts).map(([key, count]) => (
          <button key={key} onClick={() => setStatusFilter(key)} style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${statusFilter === key ? '#1D5D9B' : S.borderSubtle}`, background: statusFilter === key ? 'rgba(29,93,155,0.08)' : 'transparent', color: statusFilter === key ? '#1D5D9B' : S.textMuted, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}>
            {key === 'all' ? 'All' : key.replace('_', ' ')}
            <span style={{ background: statusFilter === key ? '#1D5D9B' : '#d1d5db', color: 'white', padding: '1px 7px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{count}</span>
          </button>
        ))}
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['ID', 'Student', 'Status', 'Date', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((a: any) => (
                <tr key={a.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}><span style={{ fontFamily: 'monospace', color: '#1D5D9B', fontWeight: 600, fontSize: 12 }}>W2V-{String(a.id).padStart(4, '0')}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 12, fontWeight: 700 }}>{a.student?.first_name?.[0] || '?'}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{a.student?.first_name} {a.student?.last_name}</div>
                        <div style={{ fontSize: 11, color: S.textMuted }}>{a.student?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={S.td}><span style={S.badge(statusBadge[a.status] || 'blue')}>{a.status?.replace('_', ' ')}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{new Date(a.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button style={{ ...S.actionBtn, padding: '4px 10px' }} onClick={() => setViewItem(a)}>View</button>
                      <select style={{ ...S.actionBtn, padding: '4px 8px', background: 'transparent', cursor: 'pointer' }} value={a.status} onChange={e => updateStatus(a.id, e.target.value)}>
                        <option value="draft">Draft</option><option value="submitted">Submitted</option><option value="under_review">Under Review</option>
                        <option value="approved">Approved</option><option value="rejected">Rejected</option><option value="waitlisted">Waitlisted</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>{search || statusFilter !== 'all' ? 'No applications match your filters' : 'No applications yet'}</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {/* Application Detail Modal */}
      <Modal open={viewItem !== null} onClose={() => setViewItem(null)} title={`Application W2V-${String(viewItem?.id || 0).padStart(4, '0')}`} width={550}>
        {viewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)' }}>
                <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Student</div>
                <div style={{ fontWeight: 700, color: S.textPrimary, fontSize: 15 }}>{viewItem.student?.first_name} {viewItem.student?.last_name}</div>
                <div style={{ color: S.textMuted, fontSize: 12, marginTop: 4 }}>{viewItem.student?.email}</div>
                <div style={{ color: S.textMuted, fontSize: 12 }}>{viewItem.student?.phone || 'No phone'}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)' }}>
                <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Application</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}><span style={{ fontSize: 12, color: S.textMuted }}>Status:</span><span style={S.badge(statusBadge[viewItem.status] || 'blue')}>{viewItem.status?.replace('_', ' ')}</span></div>
                <div style={{ fontSize: 12, color: S.textMuted }}>Created: {new Date(viewItem.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                <div style={{ fontSize: 12, color: S.textMuted }}>Updated: {new Date(viewItem.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
            </div>
            {viewItem.universities?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Universities Applied</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {viewItem.universities.map((u: any, i: number) => (
                    <div key={i} style={{ padding: '10px 14px', borderRadius: 10, border: `1px solid ${S.borderSubtle}`, background: S.bgHover, fontSize: 13 }}>
                      <span style={{ fontWeight: 600, color: S.textPrimary }}>{u.university?.name || u.name || `University #${i+1}`}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
              <button style={cancelBtn} onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function StudentsTab({ S }: { S: any }) {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'add'|'edit'|'reset'|null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const blankForm = { first_name: '', last_name: '', email: '', password: '', phone: '', country: '', is_active: true, bank_name: '', bank_account_number: '', bank_ifsc: '', bank_full_name: '' };
  const [form, setForm] = useState(blankForm);
  const [resetPass, setResetPass] = useState('');

  const load = async (s = '') => { setLoading(true); try { const r = await adminApi.getStudents(1, s); setStudents(r.data?.students || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);
  const doSearch = () => load(search);

  const openAdd = () => { setForm(blankForm); setModal('add'); };
  const openEdit = (s: any) => { setEditItem(s); setForm({ ...blankForm, first_name: s.first_name, last_name: s.last_name, email: s.email, phone: s.phone || '', country: s.country || '', is_active: s.is_active, bank_name: s.bank_name || '', bank_account_number: s.bank_account_number || '', bank_ifsc: s.bank_ifsc || '', bank_full_name: s.bank_full_name || '' }); setModal('edit'); };
  const openReset = (s: any) => { setEditItem(s); setResetPass(''); setModal('reset'); };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) return;
    try { const r = await adminApi.deleteStudent(id); if (r.success) { setMsg('Student deleted successfully!'); load(); } else setMsg(r.message); } catch { setMsg('Error deleting'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleSave = async () => {
    try {
      if (modal === 'add') {
        const r = await adminApi.createStudent(form);
        if (r.success) { setMsg('Student created!'); load(); setModal(null); } else setMsg(r.message);
      } else if (modal === 'edit' && editItem) {
        const payload: any = { first_name: form.first_name, last_name: form.last_name, email: form.email, phone: form.phone, country: form.country, is_active: form.is_active, bank_name: form.bank_name, bank_account_number: form.bank_account_number, bank_ifsc: form.bank_ifsc, bank_full_name: form.bank_full_name };
        const r = await adminApi.updateStudent(editItem.id, payload);
        if (r.success) { setMsg('Updated!'); load(); setModal(null); } else setMsg(r.message);
      } else if (modal === 'reset' && editItem) {
        if (!resetPass || resetPass.length < 8) { setMsg('Password must be at least 8 characters.'); return; }
        const r = await adminApi.resetStudentPassword(editItem.id, resetPass);
        if (r.success) { setMsg('Password reset successfully!'); setModal(null); } else setMsg(r.message);
      }
    } catch { setMsg('Error saving'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const activeCount = students.filter(s => s.is_active).length;
  const countries = [...new Set(students.map(s => s.country).filter(Boolean))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>👥 Students</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}><input placeholder="Search students..." style={{ ...S.input, width: 250 }} value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && doSearch()} /><button style={S.actionBtn} onClick={doSearch}>Search</button></div>
          <button style={S.btnPrimary} onClick={openAdd}>+ Add Student</button>
        </div>
      </div>
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { icon: '👥', label: 'Total', value: students.length, color: '#1D5D9B' },
          { icon: '✅', label: 'Active', value: activeCount, color: '#059669' },
          { icon: '🚫', label: 'Inactive', value: students.length - activeCount, color: '#dc2626' },
          { icon: '🌍', label: 'Countries', value: countries.length, color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Student', 'Email', 'Phone', 'Country', 'Status', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {students.map((s: any) => (
                <tr key={s.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 12, fontWeight: 700 }}>{s.first_name?.[0]}</div>
                      <span style={{ fontWeight: 600, color: S.textPrimary }}>{s.first_name} {s.last_name}</span>
                    </div>
                  </td>
                  <td style={S.td}><span style={{ color: S.textFaint, fontSize: 12 }}>{s.email}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{s.phone || '—'}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{s.country || '—'}</span></td>
                  <td style={S.td}><span style={S.badge(s.is_active ? 'green' : 'red')}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button style={{...S.actionBtn, padding: '4px 8px'}} onClick={() => openEdit(s)}>Edit</button>
                      <button style={{...S.actionBtn, padding: '4px 8px', borderColor: 'rgba(234,179,8,0.2)', color: '#d97706'}} onClick={() => openReset(s)}>Reset</button>
                      <button style={{...S.actionBtn, padding: '4px 8px', borderColor: 'rgba(239,68,68,0.2)', color: '#dc2626'}} onClick={() => handleDelete(s.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>No students found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Student' : modal === 'edit' ? 'Edit Student' : 'Reset Password'}>
        <div style={{ display: 'grid', gridTemplateColumns: modal === 'reset' ? '1fr' : '1fr 1fr', gap: 12 }}>
          {modal === 'reset' ? (
            <>
              <div style={{ padding: 16, borderRadius: 12, background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.12)', marginBottom: 12 }}>
                <div style={{ fontSize: 13, color: '#92400e', fontWeight: 600 }}>⚠️ Resetting password for: <strong>{editItem?.first_name} {editItem?.last_name}</strong></div>
                <div style={{ fontSize: 12, color: '#a16207', marginTop: 4 }}>{editItem?.email}</div>
              </div>
              <FormField label="New Password">
                <input style={inputStyle} type="password" value={resetPass} onChange={e => setResetPass(e.target.value)} placeholder="Minimum 8 characters" />
              </FormField>
            </>
          ) : (
            <>
              <FormField label="First Name"><input style={inputStyle} value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} /></FormField>
              <FormField label="Last Name"><input style={inputStyle} value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} /></FormField>
              <FormField label="Email"><input style={inputStyle} type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} disabled={modal === 'edit'} /></FormField>
              {modal === 'add' && <FormField label="Password"><input style={inputStyle} type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></FormField>}
              <FormField label="Phone"><input style={inputStyle} value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></FormField>
              <FormField label="Country"><input style={inputStyle} value={form.country} onChange={e => setForm({...form, country: e.target.value})} /></FormField>
              {modal === 'edit' && (
                <FormField label="Status">
                  <select style={selectStyle} value={form.is_active ? '1' : '0'} onChange={e => setForm({...form, is_active: e.target.value === '1'})}>
                    <option value="1">Active</option><option value="0">Inactive</option>
                  </select>
                </FormField>
              )}
              <div style={{ gridColumn: '1 / -1', marginTop: 8, padding: '12px 16px', background: 'rgba(29,93,155,0.04)', borderRadius: 12, border: `1px solid ${S.borderSubtle}` }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1D5D9B', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><span>🏦</span> Banking Details</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <FormField label="Bank Name"><input style={inputStyle} value={form.bank_name} onChange={e => setForm({...form, bank_name: e.target.value})} placeholder="e.g. HDFC Bank" /></FormField>
                  <FormField label="Account Number"><input style={inputStyle} value={form.bank_account_number} onChange={e => setForm({...form, bank_account_number: e.target.value})} placeholder="Account No." /></FormField>
                  <FormField label="IFSC Code"><input style={inputStyle} value={form.bank_ifsc} onChange={e => setForm({...form, bank_ifsc: e.target.value})} placeholder="IFSC Code" /></FormField>
                  <FormField label="Full Name (As in Bank)"><input style={inputStyle} value={form.bank_full_name} onChange={e => setForm({...form, bank_full_name: e.target.value})} placeholder="Full Name" /></FormField>
                </div>
              </div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
          <button style={submitBtn} onClick={handleSave}>{modal === 'add' ? 'Create' : modal === 'reset' ? 'Reset Password' : 'Save'}</button>
        </div>
      </Modal>
    </div>
  );
}

export function DocumentsTab({ S }: { S: any }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [viewing, setViewing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => { setLoading(true); try { const r = await adminApi.getDocuments(); setDocs(r.data?.documents || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const verify = async (id: number, status: string) => { try { await adminApi.verifyDocument(id, status); setMsg(`Document ${status}!`); load(); } catch {} setTimeout(() => setMsg(''), 3000); };
  
  const viewDoc = async (id: number) => {
    setViewing(true); setMsg('Loading document...');
    try {
      const blob = await adminApi.downloadDocument(id);
      const url = URL.createObjectURL(blob);
      const newWin = window.open(url, '_blank');
      if (newWin) setMsg('Document opened!'); else setMsg('Pop-up blocked. Please allow pop-ups.');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { setMsg('Error loading document.'); }
    setViewing(false); setTimeout(() => setMsg(''), 3000);
  };

  const filtered = docs.filter(d => statusFilter === 'all' || (statusFilter === 'verified' ? d.is_verified : statusFilter === 'pending' ? !d.is_verified : false));
  const verifiedCount = docs.filter(d => d.is_verified).length;
  const pendingCount = docs.filter(d => !d.is_verified).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>📁 Document Review</h2>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {[
          { icon: '📄', label: 'Total Docs', value: docs.length, color: '#1D5D9B' },
          { icon: '✅', label: 'Verified', value: verifiedCount, color: '#059669' },
          { icon: '⏳', label: 'Pending', value: pendingCount, color: '#d97706' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>
      {/* Filter */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[{ key: 'all', label: 'All' }, { key: 'pending', label: 'Pending' }, { key: 'verified', label: 'Verified' }].map(f => (
          <button key={f.key} onClick={() => setStatusFilter(f.key)} style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${statusFilter === f.key ? '#1D5D9B' : S.borderSubtle}`, background: statusFilter === f.key ? 'rgba(29,93,155,0.08)' : 'transparent', color: statusFilter === f.key ? '#1D5D9B' : S.textMuted, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>{f.label}</button>
        ))}
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Student', 'Document Type', 'Status', 'Uploaded', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((d: any) => (
                <tr key={d.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 11, fontWeight: 700 }}>{d.student?.first_name?.[0] || '?'}</div>
                      <span style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{d.student?.first_name} {d.student?.last_name}</span>
                    </div>
                  </td>
                  <td style={S.td}><span style={S.badge('blue')}>{d.original_name ? `${d.type} - ${d.original_name}` : d.type}</span></td>
                  <td style={S.td}><span style={S.badge(d.is_verified ? 'green' : 'yellow')}>{d.is_verified ? 'Verified' : 'Pending'}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{new Date(d.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button disabled={viewing} style={{ ...S.actionBtn, padding: '4px 8px' }} onClick={() => viewDoc(d.id)}>{viewing ? '...' : '👁️ View'}</button>
                      <button style={{ ...S.actionBtn, padding: '4px 8px', color: '#059669', borderColor: 'rgba(5,150,105,0.15)' }} onClick={() => verify(d.id, 'verified')}>✓ Verify</button>
                      <button style={{ ...S.actionBtn, padding: '4px 8px', borderColor: 'rgba(220,38,38,0.15)', color: '#dc2626' }} onClick={() => verify(d.id, 'rejected')}>✕ Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>No documents found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function PaymentsTab({ S }: { S: any }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => { setLoading(true); try { const r = await adminApi.getPayments(); setPayments(r.data?.payments || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const total = payments.filter(p => p.status === 'completed').reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
  const completed = payments.filter(p => p.status === 'completed').length;
  const pending = payments.filter(p => p.status === 'pending').length;
  const failed = payments.filter(p => p.status === 'failed').length;

  const filtered = payments.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (p.student?.first_name?.toLowerCase().includes(s) || p.student?.last_name?.toLowerCase().includes(s) || String(p.id).includes(s));
    }
    return true;
  });

  const exportCSV = () => {
    const rows = [['ID', 'Student', 'Amount', 'Method', 'Status', 'Date']];
    payments.forEach(p => rows.push([`TXN-${String(p.id).padStart(3, '0')}`, `${p.student?.first_name || ''} ${p.student?.last_name || ''}`, p.amount, p.payment_method || p.gateway, p.status, new Date(p.created_at).toLocaleDateString()]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `payments_${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>💳 Payment Management</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <input placeholder="Search by name or ID..." style={{ ...S.input, width: 250 }} value={search} onChange={e => setSearch(e.target.value)} />
          <button style={{ ...S.actionBtn, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }} onClick={exportCSV}>📥 Export CSV</button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { icon: '💰', label: 'Total Revenue', value: `₹${total.toLocaleString()}`, g: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#d97706' },
          { icon: '✅', label: 'Completed', value: String(completed), g: 'linear-gradient(135deg,#10b981,#34d399)', color: '#059669' },
          { icon: '⏳', label: 'Pending', value: String(pending), g: 'linear-gradient(135deg,#f59e0b,#fbbf24)', color: '#d97706' },
          { icon: '❌', label: 'Failed', value: String(failed), g: 'linear-gradient(135deg,#ef4444,#f87171)', color: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: 22, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.g }} />
            <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.g, opacity: 0.08 }} />
            <span style={{ fontSize: 26 }}>{s.icon}</span>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginTop: 8 }}>{s.value}</div>
            <div style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, textTransform: 'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>
      {/* Filter */}
      <div style={{ display: 'flex', gap: 8 }}>
        {['all', 'completed', 'pending', 'failed'].map(f => (
          <button key={f} onClick={() => setStatusFilter(f)} style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${statusFilter === f ? '#1D5D9B' : S.borderSubtle}`, background: statusFilter === f ? 'rgba(29,93,155,0.08)' : 'transparent', color: statusFilter === f ? '#1D5D9B' : S.textMuted, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>{f}</button>
        ))}
      </div>
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['ID', 'Student', 'Amount', 'Method', 'Status', 'Date'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((p: any) => (
                <tr key={p.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}><span style={{ fontFamily: 'monospace', color: '#1D5D9B', fontWeight: 600, fontSize: 12 }}>TXN-{String(p.id).padStart(3, '0')}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 11, fontWeight: 700 }}>{p.student?.first_name?.[0] || '?'}</div>
                      <span style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{p.student?.first_name} {p.student?.last_name}</span>
                    </div>
                  </td>
                  <td style={S.td}><span style={{ fontWeight: 700, color: '#059669', fontSize: 14 }}>₹{p.amount?.toLocaleString()}</span></td>
                  <td style={S.td}><span style={S.badge('purple')}>{p.payment_method || p.gateway || 'N/A'}</span></td>
                  <td style={S.td}><span style={S.badge(p.status === 'completed' ? 'green' : p.status === 'pending' ? 'yellow' : 'red')}>{p.status}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>No payments found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function ConsultationsTab({ S }: { S: any }) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewItem, setViewItem] = useState<any>(null);
  const [noteText, setNoteText] = useState('');

  const load = async () => { setLoading(true); try { const r = await adminApi.getConsultations(); setBookings(r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: string) => {
    try { const r = await adminApi.updateConsultation(id, { status }); if (r.success) { setMsg(`Status → ${status}`); load(); } } catch {}
    setTimeout(() => setMsg(''), 3000);
  };

  const addNote = async (id: number) => {
    if (!noteText.trim()) return;
    try { const r = await adminApi.updateConsultation(id, { admin_notes: noteText }); if (r.success) { setMsg('Note saved!'); setNoteText(''); load(); if (viewItem?.id === id) setViewItem({ ...viewItem, admin_notes: noteText }); } } catch {}
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this consultation booking?')) return;
    try { const r = await adminApi.deleteConsultation(id); if (r.success) { setMsg('Booking deleted!'); load(); setViewItem(null); } } catch {}
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = bookings.filter(b => statusFilter === 'all' || b.status === statusFilter);
  const statusBadge: Record<string, string> = { pending: 'yellow', contacted: 'blue', completed: 'green', cancelled: 'red' };
  const counts = { all: bookings.length, pending: bookings.filter(b => b.status === 'pending').length, contacted: bookings.filter(b => b.status === 'contacted').length, completed: bookings.filter(b => b.status === 'completed').length };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>📞 Consultation Bookings</h2>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { icon: '📞', label: 'Total Bookings', value: bookings.length, color: '#1D5D9B' },
          { icon: '⏳', label: 'Pending', value: counts.pending, color: '#d97706' },
          { icon: '📱', label: 'Contacted', value: counts.contacted, color: '#2563eb' },
          { icon: '✅', label: 'Completed', value: counts.completed, color: '#059669' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color }} />
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filter Chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(counts).map(([key, count]) => (
          <button key={key} onClick={() => setStatusFilter(key)} style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${statusFilter === key ? '#1D5D9B' : S.borderSubtle}`, background: statusFilter === key ? 'rgba(29,93,155,0.08)' : 'transparent', color: statusFilter === key ? '#1D5D9B' : S.textMuted, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6, textTransform: 'capitalize' }}>
            {key}
            <span style={{ background: statusFilter === key ? '#1D5D9B' : '#d1d5db', color: 'white', padding: '1px 7px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{count}</span>
          </button>
        ))}
      </div>

      {msg && <div style={msgBox}>{msg}</div>}

      {/* Table */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Name', 'Contact', 'Date/Time', 'Status', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((b: any) => (
                <tr key={b.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 800 }}>{b.full_name?.[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{b.full_name}</div>
                        {b.topic && <div style={{ fontSize: 11, color: S.textMuted, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.topic}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textPrimary }}>{b.email}</div>
                    <div style={{ fontSize: 11, color: S.textMuted }}>{b.phone}</div>
                  </td>
                  <td style={S.td}>
                    <div style={{ fontSize: 12, color: S.textPrimary }}>{b.preferred_date || '—'}</div>
                    <div style={{ fontSize: 11, color: S.textMuted }}>{b.preferred_time || 'Any time'}</div>
                  </td>
                  <td style={S.td}><span style={S.badge(statusBadge[b.status] || 'blue')}>{b.status}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button style={{ ...S.actionBtn, padding: '4px 10px' }} onClick={() => { setViewItem(b); setNoteText(b.admin_notes || ''); }}>View</button>
                      <select style={{ ...S.actionBtn, padding: '4px 8px', background: 'transparent', cursor: 'pointer' }} value={b.status} onChange={e => updateStatus(b.id, e.target.value)}>
                        <option value="pending">Pending</option><option value="contacted">Contacted</option>
                        <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>No consultation bookings found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      <Modal open={viewItem !== null} onClose={() => setViewItem(null)} title={`Consultation — ${viewItem?.full_name || ''}`} width={520}>
        {viewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)' }}>
                <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Contact Info</div>
                <div style={{ fontWeight: 700, color: S.textPrimary, fontSize: 15 }}>{viewItem.full_name}</div>
                <div style={{ color: S.textMuted, fontSize: 12, marginTop: 4 }}>{viewItem.email}</div>
                <div style={{ color: S.textMuted, fontSize: 12 }}>{viewItem.phone}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)' }}>
                <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Schedule</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}><span style={{ fontSize: 12, color: S.textMuted }}>Status:</span><span style={S.badge(statusBadge[viewItem.status] || 'blue')}>{viewItem.status}</span></div>
                <div style={{ fontSize: 12, color: S.textMuted }}>Date: <strong style={{ color: S.textPrimary }}>{viewItem.preferred_date || 'Not specified'}</strong></div>
                <div style={{ fontSize: 12, color: S.textMuted }}>Time: <strong style={{ color: S.textPrimary }}>{viewItem.preferred_time || 'Any time'}</strong></div>
                <div style={{ fontSize: 11, color: S.textMuted, marginTop: 6 }}>Booked: {new Date(viewItem.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
            </div>

            {viewItem.topic && (
              <div style={{ padding: 14, borderRadius: 12, background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.1)' }}>
                <div style={{ fontSize: 11, color: '#d97706', textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>Topic / Discussion</div>
                <p style={{ color: S.textPrimary, fontSize: 13, lineHeight: 1.6, margin: 0 }}>{viewItem.topic}</p>
              </div>
            )}

            {/* Admin Notes */}
            <div>
              <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>Admin Notes</div>
              <textarea style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13, minHeight: 70, resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                placeholder="Add internal notes about this consultation..." value={noteText} onChange={e => setNoteText(e.target.value)} />
              <button onClick={() => addNote(viewItem.id)} style={{ ...submitBtn, marginTop: 8, padding: '8px 20px', fontSize: 12 }}>💾 Save Note</button>
            </div>

            {/* Update Status */}
            <div>
              <div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>Update Status</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['pending', 'contacted', 'completed', 'cancelled'].map(s => (
                  <button key={s} onClick={() => { updateStatus(viewItem.id, s); setViewItem({ ...viewItem, status: s }); }}
                    style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${viewItem.status === s ? '#1D5D9B' : '#e2e8f0'}`, background: viewItem.status === s ? 'rgba(29,93,155,0.08)' : 'transparent', color: viewItem.status === s ? '#1D5D9B' : '#64748b', fontSize: 12, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.2s' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
              <button onClick={() => handleDelete(viewItem.id)} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(220,38,38,0.15)', background: 'rgba(220,38,38,0.04)', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>🗑 Delete</button>
              <button style={cancelBtn} onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function CouponsTab({ S }: { S: any }) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({
    code: '', description: '', discount_type: 'percentage', discount_value: '',
    min_order_amount: '', max_discount: '', usage_limit: '', per_user_limit: '1',
    valid_from: '', valid_until: '', is_active: true,
  });

  const load = async () => { setLoading(true); try { const r = await adminApi.getCoupons(); setCoupons(r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);
  const { symbol: cs } = useCurrency();

  const resetForm = () => setForm({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order_amount: '', max_discount: '', usage_limit: '', per_user_limit: '1', valid_from: '', valid_until: '', is_active: true });

  const openCreate = () => { resetForm(); setEditItem(null); setShowForm(true); };
  const openEdit = (c: any) => {
    setForm({
      code: c.code || '', description: c.description || '', discount_type: c.discount_type || 'percentage',
      discount_value: String(c.discount_value || ''), min_order_amount: String(c.min_order_amount || ''),
      max_discount: c.max_discount ? String(c.max_discount) : '', usage_limit: String(c.usage_limit || ''),
      per_user_limit: String(c.per_user_limit || '1'), valid_from: c.valid_from ? c.valid_from.slice(0, 10) : '',
      valid_until: c.valid_until ? c.valid_until.slice(0, 10) : '', is_active: c.is_active,
    });
    setEditItem(c); setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.code || !form.discount_value) { setMsg('Code and discount value are required.'); setTimeout(() => setMsg(''), 3000); return; }
    const payload = { ...form, discount_value: parseFloat(form.discount_value), min_order_amount: parseFloat(form.min_order_amount) || 0, max_discount: form.max_discount ? parseFloat(form.max_discount) : null, usage_limit: parseInt(form.usage_limit) || 0, per_user_limit: parseInt(form.per_user_limit) || 1, valid_from: form.valid_from || null, valid_until: form.valid_until || null };
    try {
      const r = editItem ? await adminApi.updateCoupon(editItem.id, payload) : await adminApi.createCoupon(payload);
      if (r.success) { setMsg(editItem ? 'Coupon updated!' : 'Coupon created!'); setShowForm(false); resetForm(); load(); } else setMsg(r.message || 'Failed.');
    } catch { setMsg('Error saving coupon.'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const toggleActive = async (c: any) => {
    try { await adminApi.updateCoupon(c.id, { is_active: !c.is_active }); load(); } catch {}
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this coupon?')) return;
    try { const r = await adminApi.deleteCoupon(id); if (r.success) { setMsg('Coupon deleted!'); load(); } } catch {}
    setTimeout(() => setMsg(''), 3000);
  };

  const counts = { total: coupons.length, active: coupons.filter(c => c.is_active).length, expired: coupons.filter(c => c.valid_until && new Date(c.valid_until) < new Date()).length };

  const fStyle: React.CSSProperties = { width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>🏷️ Coupons</h2>
        <button onClick={openCreate} style={S.btnPrimary}>+ Create Coupon</button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {[
          { icon: '🏷️', label: 'Total Coupons', value: counts.total, color: '#1D5D9B' },
          { icon: '✅', label: 'Active', value: counts.active, color: '#059669' },
          { icon: '⏰', label: 'Expired', value: counts.expired, color: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color }} />
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {msg && <div style={msgBox}>{msg}</div>}

      {/* Table */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Code', 'Discount', 'Usage', 'Valid Until', 'Status', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {coupons.map((c: any) => {
                const isExpired = c.valid_until && new Date(c.valid_until) < new Date();
                return (
                  <tr key={c.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={S.td}>
                      <div style={{ fontWeight: 700, color: S.textPrimary, fontSize: 14, letterSpacing: 0.5 }}>{c.code}</div>
                      {c.description && <div style={{ fontSize: 11, color: S.textMuted, marginTop: 2 }}>{c.description}</div>}
                    </td>
                    <td style={S.td}>
                      <span style={{ fontWeight: 700, color: '#1D5D9B', fontSize: 14 }}>
                        {c.discount_type === 'percentage' ? `${c.discount_value}%` : `${cs}${c.discount_value}`}
                      </span>
                      {c.max_discount && <div style={{ fontSize: 10, color: S.textMuted }}>Max: {cs}{c.max_discount}</div>}
                      {c.min_order_amount > 0 && <div style={{ fontSize: 10, color: S.textMuted }}>Min order: {cs}{c.min_order_amount}</div>}
                    </td>
                    <td style={S.td}>
                      <span style={{ fontWeight: 600, color: S.textPrimary }}>{c.used_count}</span>
                      <span style={{ color: S.textMuted }}> / {c.usage_limit === 0 ? '∞' : c.usage_limit}</span>
                    </td>
                    <td style={S.td}>
                      <div style={{ fontSize: 12, color: isExpired ? '#dc2626' : S.textPrimary }}>
                        {c.valid_until ? new Date(c.valid_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No expiry'}
                      </div>
                    </td>
                    <td style={S.td}>
                      <span style={S.badge(isExpired ? 'red' : c.is_active ? 'green' : 'yellow')}>
                        {isExpired ? 'Expired' : c.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={{ ...S.actionBtn, padding: '4px 10px' }} onClick={() => openEdit(c)}>Edit</button>
                        <button style={{ ...S.actionBtn, padding: '4px 10px' }} onClick={() => toggleActive(c)}>{c.is_active ? 'Disable' : 'Enable'}</button>
                        <button style={{ ...S.actionBtn, padding: '4px 10px', color: '#dc2626', borderColor: 'rgba(220,38,38,0.15)' }} onClick={() => handleDelete(c.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {coupons.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>No coupons yet. Create one to get started!</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editItem ? 'Edit Coupon' : 'Create Coupon'} width={560}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Coupon Code *">
              <input style={fStyle} placeholder="E.g. SAVE20" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
            </FormField>
            <FormField label="Discount Type">
              <select style={{ ...fStyle, cursor: 'pointer' }} value={form.discount_type} onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))}>
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount ($)</option>
              </select>
            </FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label={`Discount Value * ${form.discount_type === 'percentage' ? '(%)' : '($)'}`}>
              <input style={fStyle} type="number" placeholder={form.discount_type === 'percentage' ? '20' : '50'} value={form.discount_value} onChange={e => setForm(f => ({ ...f, discount_value: e.target.value }))} />
            </FormField>
            {form.discount_type === 'percentage' && (
              <FormField label="Max Discount ($)">
                <input style={fStyle} type="number" placeholder="100" value={form.max_discount} onChange={e => setForm(f => ({ ...f, max_discount: e.target.value }))} />
              </FormField>
            )}
          </div>
          <FormField label="Description">
            <input style={fStyle} placeholder="E.g. 20% off on all applications" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Min Order Amount ($)">
              <input style={fStyle} type="number" placeholder="0" value={form.min_order_amount} onChange={e => setForm(f => ({ ...f, min_order_amount: e.target.value }))} />
            </FormField>
            <FormField label="Usage Limit (0 = unlimited)">
              <input style={fStyle} type="number" placeholder="0" value={form.usage_limit} onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))} />
            </FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Valid From">
              <input style={fStyle} type="date" value={form.valid_from} onChange={e => setForm(f => ({ ...f, valid_from: e.target.value }))} />
            </FormField>
            <FormField label="Valid Until">
              <input style={fStyle} type="date" value={form.valid_until} onChange={e => setForm(f => ({ ...f, valid_until: e.target.value }))} />
            </FormField>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: S.textPrimary }}>
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
            Coupon is Active
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button style={cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
            <button style={submitBtn} onClick={handleSave}>{editItem ? '💾 Update Coupon' : '🏷️ Create Coupon'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
