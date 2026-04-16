'use client';
import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/adminApi';
import Modal, { FormField, inputStyle, selectStyle, submitBtn, cancelBtn } from './Modal';

const msgBox: React.CSSProperties = { padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669', fontSize: 13, fontWeight: 500 };

export default function CoursesTab({ S }: { S: any }) {
  const [courses, setCourses] = useState<any[]>([]);
  const [unis, setUnis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add'|'edit'|null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [uniFilter, setUniFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const r = await adminApi.getUniversities();
      const uList = r.data?.universities || r.data || [];
      setUnis(uList);
      const allCourses: any[] = [];
      uList.forEach((u: any) => { (u.courses || []).forEach((c: any) => allCourses.push({ ...c, universityName: u.name })); });
      setCourses(allCourses);
    } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const blankForm = { university_id: '', name: '', level: 'bachelors', department: '', duration: '4 years', duration_years: '4', tuition_fee: '', tuition_fee_currency: 'INR', fee_per: 'year', language: 'English', mode: 'full_time' };
  const [form, setForm] = useState(blankForm);

  const openAdd = () => { setForm({ ...blankForm, university_id: unis[0]?.id?.toString() || '' }); setModal('add'); };
  const openEdit = (c: any) => { setEditItem(c); setForm({ university_id: c.university_id?.toString(), name: c.name, level: c.level, department: c.department || '', duration: c.duration || '', duration_years: c.duration_years?.toString() || '4', tuition_fee: c.tuition_fee?.toString() || '', tuition_fee_currency: c.tuition_fee_currency || 'INR', fee_per: c.fee_per || 'year', language: c.language || 'English', mode: c.mode || 'full_time' }); setModal('edit'); };

  const handleSave = async () => {
    const slug = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${form.university_id}`;
    const payload = { ...form, slug, university_id: parseInt(form.university_id), duration_years: parseInt(form.duration_years), tuition_fee: parseFloat(form.tuition_fee) || 0 };
    try {
      if (modal === 'add') { const r = await adminApi.createCourse(payload); if (r.success) { setMsg('Course created!'); load(); setModal(null); } else setMsg(r.message); }
      else if (editItem) { const r = await adminApi.updateCourse(editItem.id, payload); if (r.success) { setMsg('Course updated!'); load(); setModal(null); } else setMsg(r.message); }
    } catch { setMsg('Error saving'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this course? This action cannot be undone.')) return;
    try { await adminApi.deleteCourse(id); setMsg('Course deleted!'); load(); } catch { setMsg('Error'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = courses.filter(c => {
    if (levelFilter !== 'all' && c.level !== levelFilter) return false;
    if (uniFilter !== 'all' && c.university_id?.toString() !== uniFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return c.name?.toLowerCase().includes(s) || c.universityName?.toLowerCase().includes(s) || c.department?.toLowerCase().includes(s);
    }
    return true;
  });

  const levels = [...new Set(courses.map(c => c.level).filter(Boolean))];
  const totalFee = courses.reduce((s, c) => s + (parseFloat(c.tuition_fee) || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>📚 Course Management</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <input placeholder="Search courses..." style={{ ...S.input, width: 240 }} value={search} onChange={e => setSearch(e.target.value)} />
          <button style={S.btnPrimary} onClick={openAdd}>+ Add Course</button>
        </div>
      </div>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { icon: '📚', label: 'Total Courses', value: courses.length, color: '#1D5D9B' },
          { icon: '🏛️', label: 'Universities', value: unis.length, color: '#0891b2' },
          { icon: '🎓', label: 'Levels', value: levels.length, color: '#7c3aed' },
          { icon: '💰', label: 'Avg Fee', value: courses.length > 0 ? `₹${Math.round(totalFee / courses.length).toLocaleString()}` : '₹0', color: '#d97706' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div><div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div><div style={{ fontSize: 11, color: S.textMuted, textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div></div>
          </div>
        ))}
      </div>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', ...levels].map(l => (
            <button key={l} onClick={() => setLevelFilter(l)} style={{ padding: '5px 14px', borderRadius: 20, border: `1px solid ${levelFilter === l ? '#1D5D9B' : S.borderSubtle}`, background: levelFilter === l ? 'rgba(29,93,155,0.08)' : 'transparent', color: levelFilter === l ? '#1D5D9B' : S.textMuted, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}>{l === 'all' ? 'All Levels' : l}</button>
          ))}
        </div>
        <select style={{ ...S.input, width: 200, padding: '6px 12px', fontSize: 12 }} value={uniFilter} onChange={e => setUniFilter(e.target.value)}>
          <option value="all">All Universities</option>
          {unis.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>
      {msg && <div style={msgBox}>{msg}</div>}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['Course', 'University', 'Level', 'Tuition', 'Duration', 'Mode', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((c: any) => (
                <tr key={c.id} onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}>
                    <div>
                      <span style={{ fontWeight: 600, color: S.textPrimary, display: 'block' }}>{c.name}</span>
                      {c.department && <span style={{ fontSize: 11, color: S.textMuted }}>{c.department}</span>}
                    </div>
                  </td>
                  <td style={S.td}><span style={{ fontSize: 12, color: S.textSecondary }}>{c.universityName || c.university?.name}</span></td>
                  <td style={S.td}><span style={S.badge('blue')}>{c.level}</span></td>
                  <td style={S.td}><span style={{ color: '#059669', fontWeight: 700 }}>₹{c.tuition_fee?.toLocaleString()}/{c.fee_per}</span></td>
                  <td style={S.td}><span style={{ color: S.textMuted, fontSize: 12 }}>{c.duration}</span></td>
                  <td style={S.td}><span style={S.badge('purple')}>{c.mode?.replace('_', ' ')}</span></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button style={S.actionBtn} onClick={() => openEdit(c)}>Edit</button>
                      <button style={{ ...S.actionBtn, borderColor: 'rgba(220,38,38,0.15)', color: '#dc2626' }} onClick={() => handleDelete(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>{search || levelFilter !== 'all' || uniFilter !== 'all' ? 'No courses match your filters' : 'No courses found. Click "+ Add Course" to create one.'}</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ fontSize: 12, color: S.textMuted, textAlign: 'right' }}>Showing {filtered.length} of {courses.length} courses</div>
      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'add' ? '➕ Add Course' : '✏️ Edit Course'} width={600}>
        <FormField label="University"><select style={selectStyle} value={form.university_id} onChange={e => setForm({...form, university_id: e.target.value})}>{unis.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></FormField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Course Name"><input style={inputStyle} value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. B.Tech in Computer Science" /></FormField>
          <FormField label="Level"><select style={selectStyle} value={form.level} onChange={e => setForm({...form, level: e.target.value})}><option value="bachelors">Bachelors</option><option value="masters">Masters</option><option value="phd">PhD</option><option value="diploma">Diploma</option></select></FormField>
          <FormField label="Department"><input style={inputStyle} value={form.department} onChange={e => setForm({...form, department: e.target.value})} placeholder="e.g. Computer Science" /></FormField>
          <FormField label="Duration"><input style={inputStyle} value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="e.g. 4 years" /></FormField>
          <FormField label="Tuition Fee (₹)"><input style={inputStyle} type="number" value={form.tuition_fee} onChange={e => setForm({...form, tuition_fee: e.target.value})} placeholder="e.g. 300000" /></FormField>
          <FormField label="Mode"><select style={selectStyle} value={form.mode} onChange={e => setForm({...form, mode: e.target.value})}><option value="full_time">Full Time</option><option value="part_time">Part Time</option><option value="online">Online</option></select></FormField>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
          <button style={submitBtn} onClick={handleSave}>{modal === 'add' ? 'Create Course' : 'Save Changes'}</button>
        </div>
      </Modal>
    </div>
  );
}
