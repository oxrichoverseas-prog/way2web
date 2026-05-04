'use client';
import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/adminApi';
import Modal, { FormField, inputStyle, selectStyle, submitBtn, cancelBtn } from './Modal';

const msgBox: React.CSSProperties = { padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669', fontSize: 13, fontWeight: 500 };

export default function CRMLeadsTab({ S }: { S: any }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add'|'edit'|'note'|'view'|null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const load = async () => { setLoading(true); try { const r = await adminApi.getLeads(); setLeads(r.data?.leads || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const blankForm = { name: '', email: '', phone: '', country: '', source: 'website', interested_countries: '', interested_courses: '', stage: 'new_lead', priority: 'medium', budget: '' };
  const [form, setForm] = useState(blankForm);

  const openAdd = () => { setForm(blankForm); setModal('add'); };
  const openEdit = (l: any) => { setEditItem(l); setForm({ name: l.name, email: l.email || '', phone: l.phone || '', country: l.country || '', source: l.source || 'website', interested_countries: l.interested_countries || '', interested_courses: l.interested_courses || '', stage: l.stage || 'new', priority: l.priority || 'medium', budget: l.budget?.toString() || '' }); setModal('edit'); };
  const openNote = (l: any) => { setEditItem(l); setNote(''); setModal('note'); };
  const openView = (l: any) => { setEditItem(l); setModal('view'); };

  const handleSave = async () => {
    const payload = { ...form, budget: parseFloat(form.budget) || 0 };
    try {
      if (modal === 'add') { const r = await adminApi.createLead(payload); if (r.success) { setMsg('Lead created!'); load(); setModal(null); } else setMsg(r.message); }
      else if (editItem) { const r = await adminApi.updateLead(editItem.id, payload); if (r.success) { setMsg('Lead updated!'); load(); setModal(null); } else setMsg(r.message); }
    } catch { setMsg('Error'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleNote = async () => { if (!note.trim()) return; try { await adminApi.addLeadNote(editItem.id, note); setMsg('Note added!'); load(); setModal(null); } catch {} setTimeout(() => setMsg(''), 3000); };
  const handleDelete = async (id: number) => { if (!confirm('Delete this lead? This action cannot be undone.')) return; try { await adminApi.deleteLead(id); setMsg('Lead deleted!'); load(); } catch {} setTimeout(() => setMsg(''), 3000); };

  const stages: Record<string, string> = { new_lead: 'blue', contacted: 'cyan', interested: 'purple', application_started: 'yellow', application_submitted: 'green', offer_received: 'green', enrolled: 'green', lost: 'red' };

  const filtered = leads.filter(l => {
    if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
    if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return l.name?.toLowerCase().includes(s) || l.email?.toLowerCase().includes(s) || l.phone?.includes(s) || l.country?.toLowerCase().includes(s);
    }
    return true;
  });

  const stageCounts = leads.reduce((acc: Record<string, number>, l) => { acc[l.stage] = (acc[l.stage] || 0) + 1; return acc; }, {});
  const highPriority = leads.filter(l => l.priority === 'high').length;
  const newLeads = leads.filter(l => l.stage === 'new_lead').length;
  const enrolled = leads.filter(l => l.stage === 'enrolled').length;
  const conversionRate = leads.length > 0 ? ((enrolled / leads.length) * 100).toFixed(1) : '0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>🎯 CRM - Lead Management</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <input placeholder="Search leads..." style={{ ...S.input, width: 240 }} value={search} onChange={e => setSearch(e.target.value)} />
          <button style={S.btnPrimary} onClick={openAdd}>+ Add Lead</button>
        </div>
      </div>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { icon: '🎯', label: 'Total Leads', value: leads.length, color: '#1D5D9B' },
          { icon: '🆕', label: 'New Leads', value: newLeads, color: '#0891b2' },
          { icon: '🔥', label: 'High Priority', value: highPriority, color: '#dc2626' },
          { icon: '📈', label: 'Conversion', value: `${conversionRate}%`, color: '#059669' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>
      {/* Pipeline Overview */}
      <div style={{ ...S.card, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: S.textPrimary, marginBottom: 12 }}>📊 Pipeline Overview</div>
        <div style={{ display: 'flex', gap: 4, height: 8, borderRadius: 8, overflow: 'hidden', background: '#e5e7eb' }}>
          {Object.entries(stageCounts).map(([stage, count]) => {
            const colors: Record<string, string> = { new_lead: '#3b82f6', contacted: '#06b6d4', interested: '#8b5cf6', application_started: '#f59e0b', application_submitted: '#10b981', offer_received: '#059669', enrolled: '#047857', lost: '#ef4444' };
            return <div key={stage} style={{ width: `${(count / leads.length) * 100}%`, background: colors[stage] || '#94a3b8', transition: 'width 0.3s', minWidth: count > 0 ? 4 : 0 }} title={`${stage}: ${count}`} />;
          })}
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
          {Object.entries(stageCounts).map(([stage, count]) => (
            <span key={stage} style={{ fontSize: 11, color: S.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: { new_lead: '#3b82f6', contacted: '#06b6d4', interested: '#8b5cf6', application_started: '#f59e0b', enrolled: '#047857', lost: '#ef4444' }[stage] || '#94a3b8' }} />
              {stage.replace(/_/g, ' ')}: <strong>{count}</strong>
            </span>
          ))}
        </div>
      </div>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'new_lead', 'contacted', 'interested', 'enrolled', 'lost'].map(s => (
            <button key={s} onClick={() => setStageFilter(s)} style={{ padding: '5px 12px', borderRadius: 20, border: `1px solid ${stageFilter === s ? '#1D5D9B' : S.borderSubtle}`, background: stageFilter === s ? 'rgba(29,93,155,0.08)' : 'transparent', color: stageFilter === s ? '#1D5D9B' : S.textMuted, fontSize: 11, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}>{s === 'all' ? 'All Stages' : s.replace(/_/g, ' ')}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'high', 'medium', 'low'].map(p => (
            <button key={p} onClick={() => setPriorityFilter(p)} style={{ padding: '5px 12px', borderRadius: 20, border: `1px solid ${priorityFilter === p ? '#1D5D9B' : S.borderSubtle}`, background: priorityFilter === p ? 'rgba(29,93,155,0.08)' : 'transparent', color: priorityFilter === p ? '#1D5D9B' : S.textMuted, fontSize: 11, fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}>{p === 'all' ? 'All Priority' : p}</button>
          ))}
        </div>
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ ...S.card, overflowX: 'auto' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Lead', 'Contact', 'Source', 'Stage', 'Priority', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((l: any) => (
                <tr key={l.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: l.priority === 'high' ? 'linear-gradient(135deg, #dc2626, #ef4444)' : S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: l.priority === 'high' ? 'white' : S.avatarColor, fontSize: 12, fontWeight: 700 }}>{l.name?.[0]}</div>
                      <div>
                        <span style={{ color: S.textPrimary, fontWeight: 600, display: 'block', fontSize: 13 }}>{l.name}</span>
                        <span style={{ color: S.textMuted, fontSize: 11 }}>{l.country}</span>
                      </div>
                    </div>
                  </td>
                  <td style={S.td}><div><span style={{ color: S.textSecondary, fontSize: 12, display: 'block' }}>{l.email}</span><span style={{ color: S.textMuted, fontSize: 11 }}>{l.phone}</span></div></td>
                  <td style={S.td}><span style={S.badge('cyan')}>{l.source?.replace(/_/g, ' ')}</span></td>
                  <td style={S.td}><span style={S.badge(stages[l.stage] || 'blue')}>{l.stage?.replace(/_/g, ' ')}</span></td>
                  <td style={S.td}><span style={S.badge(l.priority === 'high' ? 'red' : l.priority === 'medium' ? 'yellow' : 'green')}>{l.priority}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button style={{...S.actionBtn, padding: '4px 8px'}} onClick={() => openView(l)}>👁️</button>
                      <button style={{...S.actionBtn, padding: '4px 8px'}} onClick={() => openEdit(l)}>✏️</button>
                      <button style={{ ...S.actionBtn, padding: '4px 8px', color: '#0891b2', borderColor: 'rgba(8,145,178,0.15)' }} onClick={() => openNote(l)}>📝</button>
                      <button style={{ ...S.actionBtn, padding: '4px 8px', borderColor: 'rgba(220,38,38,0.15)', color: '#dc2626' }} onClick={() => handleDelete(l.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>{search || stageFilter !== 'all' || priorityFilter !== 'all' ? 'No leads match your filters' : 'No leads found. Click "+ Add Lead" to create one.'}</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ fontSize: 12, color: S.textMuted, textAlign: 'right' }}>Showing {filtered.length} of {leads.length} leads</div>

      {/* Add/Edit Modal */}
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? '➕ Add Lead' : '✏️ Edit Lead'} width={600}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Name"><input style={inputStyle} value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" /></FormField>
          <FormField label="Email"><input style={inputStyle} type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@example.com" /></FormField>
          <FormField label="Phone"><input style={inputStyle} value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 98765 43210" /></FormField>
          <FormField label="Country"><input style={inputStyle} value={form.country} onChange={e => setForm({...form, country: e.target.value})} placeholder="India" /></FormField>
          <FormField label="Source"><select style={selectStyle} value={form.source} onChange={e => setForm({...form, source: e.target.value})}><option value="website">Website</option><option value="meta_ads">Meta Ads</option><option value="google_ads">Google Ads</option><option value="referral">Referral</option><option value="whatsapp">WhatsApp</option><option value="manual">Manual</option></select></FormField>
          <FormField label="Stage"><select style={selectStyle} value={form.stage} onChange={e => setForm({...form, stage: e.target.value})}><option value="new_lead">New Lead</option><option value="contacted">Contacted</option><option value="interested">Interested</option><option value="application_started">App Started</option><option value="application_submitted">Submitted</option><option value="offer_received">Offer Received</option><option value="enrolled">Enrolled</option><option value="lost">Lost</option></select></FormField>
          <FormField label="Priority"><select style={selectStyle} value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></FormField>
          <FormField label="Budget (₹)"><input style={inputStyle} type="number" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} placeholder="e.g. 500000" /></FormField>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Interested Countries"><input style={inputStyle} value={form.interested_countries} onChange={e => setForm({...form, interested_countries: e.target.value})} placeholder="e.g. USA, UK, Canada" /></FormField>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Interested Courses"><input style={inputStyle} value={form.interested_courses} onChange={e => setForm({...form, interested_courses: e.target.value})} placeholder="e.g. MBA, B.Tech Computer Science" /></FormField>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
          <button style={submitBtn} onClick={handleSave}>{modal === 'add' ? 'Create Lead' : 'Save Changes'}</button>
        </div>
      </Modal>

      {/* Note Modal */}
      <Modal open={modal === 'note'} onClose={() => setModal(null)} title={`📝 Add Note — ${editItem?.name}`} width={450}>
        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)', marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: S.textMuted }}>Adding note for: <strong style={{ color: S.textPrimary }}>{editItem?.name}</strong></div>
          <div style={{ fontSize: 11, color: S.textMuted }}>{editItem?.email} · {editItem?.phone}</div>
        </div>
        <FormField label="Note"><textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} value={note} onChange={e => setNote(e.target.value)} placeholder="Enter your note here..." /></FormField>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
          <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
          <button style={submitBtn} onClick={handleNote}>Add Note</button>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal open={modal === 'view'} onClose={() => setModal(null)} title={`👤 Lead Details — ${editItem?.name}`} width={600}>
        {editItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: S.textPrimary, fontSize: 13 }}>
            {/* Header Card */}
            <div style={{ padding: 20, borderRadius: 14, background: 'linear-gradient(135deg, rgba(29,93,155,0.06), rgba(58,123,182,0.03))', border: '1px solid rgba(29,93,155,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 18, fontWeight: 800 }}>{editItem.name?.[0]}</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: S.textPrimary }}>{editItem.name}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <span style={S.badge(stages[editItem.stage] || 'blue')}>{editItem.stage?.replace(/_/g, ' ')}</span>
                    <span style={S.badge(editItem.priority === 'high' ? 'red' : editItem.priority === 'medium' ? 'yellow' : 'green')}>{editItem.priority} priority</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, background: S.bgHover, border: `1px solid ${S.borderSubtle}` }}>
                <strong style={{ display: 'block', color: S.textMuted, fontSize: 11, textTransform: 'uppercase', marginBottom: 10 }}>📞 Contact Info</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div>📧 {editItem.email || '—'}</div>
                  <div>📱 {editItem.phone || '—'}</div>
                  <div>🌍 {editItem.country || '—'}</div>
                </div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: S.bgHover, border: `1px solid ${S.borderSubtle}` }}>
                <strong style={{ display: 'block', color: S.textMuted, fontSize: 11, textTransform: 'uppercase', marginBottom: 10 }}>📋 Lead Details</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div>Source: <span style={S.badge('cyan')}>{editItem.source?.replace(/_/g, ' ')}</span></div>
                  {editItem.budget > 0 && <div>💰 Budget: ₹{editItem.budget?.toLocaleString()}</div>}
                  {editItem.interested_countries && <div>🌐 Countries: {editItem.interested_countries}</div>}
                  {editItem.interested_courses && <div>📚 Courses: {editItem.interested_courses}</div>}
                </div>
              </div>
            </div>
            
            {/* Activity History */}
            <div>
              <strong style={{ display: 'block', color: S.textMuted, fontSize: 11, textTransform: 'uppercase', marginBottom: 12 }}>📜 Activity History {editItem.activities?.length > 0 ? `(${editItem.activities.length})` : ''}</strong>
              {editItem.activities?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflowY: 'auto', paddingRight: 8 }}>
                  {[...editItem.activities].reverse().map((a: any, i: number) => (
                    <div key={i} style={{ padding: '12px 14px', background: S.bgHover, borderRadius: 10, borderLeft: `3px solid ${a.type === 'note' ? '#059669' : '#1D5D9B'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: a.type === 'note' ? '#059669' : '#1D5D9B' }}>{a.type}</span>
                        <span style={{ fontSize: 10, color: S.textFaint }}>{new Date(a.date).toLocaleString()}</span>
                      </div>
                      <div style={{ lineHeight: 1.5, color: S.textSecondary }}>{a.description}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: 24, textAlign: 'center', borderRadius: 10, background: S.bgHover, border: `1px dashed ${S.borderSubtle}`, color: S.textMuted, fontSize: 13 }}>
                  No activity history yet. Add a note to get started.
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
              <button style={{ ...cancelBtn, display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => { setModal(null); openNote(editItem); }}>📝 Add Note</button>
              <button style={{ ...cancelBtn, display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => { setModal(null); openEdit(editItem); }}>✏️ Edit</button>
              <button style={submitBtn} onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
