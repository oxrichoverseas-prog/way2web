'use client';
import { useState, useEffect, useRef } from 'react';
import { adminApi } from '@/lib/adminApi';
import Modal, { FormField, inputStyle, selectStyle, submitBtn, cancelBtn } from './Modal';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '/api').replace('/api', '');

// Inline course form sub-component
function CourseInlineForm({ universityId, course, onSave, onCancel }: {
  universityId: string;
  course?: any;
  onSave: () => void;
  onCancel: () => void;
}) {
  const blankCourse = {
    name: '', level: 'bachelors', department: '', duration: '4 years',
    duration_years: '4', tuition_fee: '', tuition_fee_currency: 'INR',
    fee_per: 'year', language: 'English', mode: 'full_time',
    description: '', eligibility: '', seats_available: ''
  };
  const [form, setForm] = useState(course ? {
    name: course.name || '',
    level: course.level || 'bachelors',
    department: course.department || '',
    duration: course.duration || '',
    duration_years: course.duration_years?.toString() || '4',
    tuition_fee: course.tuition_fee?.toString() || '',
    tuition_fee_currency: course.tuition_fee_currency || 'INR',
    fee_per: course.fee_per || 'year',
    language: course.language || 'English',
    mode: course.mode || 'full_time',
    description: course.description || '',
    eligibility: course.eligibility || '',
    seats_available: course.seats_available?.toString() || ''
  } : blankCourse);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError('Course name is required'); return; }
    setSaving(true);
    setError('');
    const slug = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${universityId}`;
    const payload = {
      ...form,
      slug,
      university_id: universityId,
      duration_years: parseFloat(form.duration_years) || 4,
      tuition_fee: parseFloat(form.tuition_fee) || 0,
      seats_available: form.seats_available ? parseInt(form.seats_available) : null
    };
    try {
      let r;
      if (course) {
        r = await adminApi.updateCourse(course.id, payload);
      } else {
        r = await adminApi.createCourse(payload);
      }
      if (r.success) {
        onSave();
      } else {
        setError(r.message || 'Failed to save course');
      }
    } catch {
      setError('Error saving course');
    }
    setSaving(false);
  };

  const sectionStyle: React.CSSProperties = {
    padding: 20, borderRadius: 14,
    background: 'linear-gradient(135deg, rgba(16,185,129,0.04), rgba(59,130,246,0.04))',
    border: '1px solid rgba(16,185,129,0.12)',
    marginBottom: 8
  };

  return (
    <div style={sectionStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0c0e24' }}>
          {course ? '✏️ Edit Course' : '➕ Add New Course'}
        </h4>
        <button onClick={onCancel} style={{
          width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(156,163,175,0.3)',
          background: 'rgba(156,163,175,0.08)', color: '#6b7280', cursor: 'pointer',
          fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>✕</button>
      </div>

      {error && (
        <div style={{
          padding: '8px 14px', borderRadius: 8, marginBottom: 12,
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
          color: '#dc2626', fontSize: 12
        }}>{error}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <FormField label="Course Name *">
          <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. B.Tech in Computer Science" />
        </FormField>
        <FormField label="Level">
          <select style={selectStyle} value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
            <option value="diploma">Diploma</option>
            <option value="bachelors">Bachelors</option>
            <option value="masters">Masters</option>
            <option value="phd">PhD</option>
            <option value="certificate">Certificate</option>
          </select>
        </FormField>
        <FormField label="Department">
          <input style={inputStyle} value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="e.g. Engineering" />
        </FormField>
        <FormField label="Duration">
          <input style={inputStyle} value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 4 years" />
        </FormField>
        <FormField label="Duration (years)">
          <input style={inputStyle} type="number" step="0.5" value={form.duration_years} onChange={e => setForm({ ...form, duration_years: e.target.value })} />
        </FormField>
        <FormField label="Tuition Fee">
          <input style={inputStyle} type="number" value={form.tuition_fee} onChange={e => setForm({ ...form, tuition_fee: e.target.value })} placeholder="e.g. 300000" />
        </FormField>
        <FormField label="Fee Currency">
          <select style={selectStyle} value={form.tuition_fee_currency} onChange={e => setForm({ ...form, tuition_fee_currency: e.target.value })}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="GBP">GBP (£)</option>
            <option value="EUR">EUR (€)</option>
            <option value="CAD">CAD (C$)</option>
            <option value="AUD">AUD (A$)</option>
          </select>
        </FormField>
        <FormField label="Fee Per">
          <select style={selectStyle} value={form.fee_per} onChange={e => setForm({ ...form, fee_per: e.target.value })}>
            <option value="year">Per Year</option>
            <option value="semester">Per Semester</option>
            <option value="total">Total</option>
          </select>
        </FormField>
        <FormField label="Language">
          <input style={inputStyle} value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} placeholder="English" />
        </FormField>
        <FormField label="Mode">
          <select style={selectStyle} value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}>
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </FormField>
        <FormField label="Seats Available">
          <input style={inputStyle} type="number" value={form.seats_available} onChange={e => setForm({ ...form, seats_available: e.target.value })} placeholder="e.g. 120" />
        </FormField>
      </div>

      <FormField label="Description">
        <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the course..." />
      </FormField>

      <FormField label="Eligibility">
        <textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={form.eligibility} onChange={e => setForm({ ...form, eligibility: e.target.value })} placeholder="Eligibility requirements..." />
      </FormField>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
        <button style={{ ...cancelBtn, padding: '8px 18px', fontSize: 12 }} onClick={onCancel}>Cancel</button>
        <button
          style={{ ...submitBtn, padding: '8px 18px', fontSize: 12, opacity: saving ? 0.6 : 1 }}
          onClick={handleSubmit}
          disabled={saving}
        >
          {saving ? 'Saving...' : (course ? 'Update Course' : 'Add Course')}
        </button>
      </div>
    </div>
  );
}

// Currency symbol helper
function currencySymbol(code: string) {
  const map: Record<string, string> = { INR: '₹', USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$' };
  return map[code] || code;
}

// Level color helper
function levelColor(level: string) {
  const map: Record<string, string> = {
    diploma: '#d97706', bachelors: '#1D5D9B', masters: '#7c3aed', phd: '#dc2626', certificate: '#0891b2'
  };
  return map[level] || '#6b7280';
}

export default function UniversitiesTab({ S }: { S: any }) {
  const [unis, setUnis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search & filter state
  const [search, setSearch] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterType, setFilterType] = useState('');

  // Course management state
  const [courses, setCourses] = useState<any[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [courseFormMode, setCourseFormMode] = useState<'add' | 'edit' | null>(null);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  // Logo upload state
  const [logoUploading, setLogoUploading] = useState(false);
  const [currentLogo, setCurrentLogo] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const load = async () => { setLoading(true); try { const r = await adminApi.getUniversities(); setUnis(r.data?.universities || r.data || []); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  // Filtered universities
  const filteredUnis = unis.filter((u: any) => {
    const q = search.toLowerCase();
    if (q && !(u.name?.toLowerCase().includes(q) || u.city?.toLowerCase().includes(q) || u.country?.toLowerCase().includes(q))) return false;
    if (filterCountry && u.country !== filterCountry) return false;
    if (filterType && u.type !== filterType) return false;
    return true;
  });

  const [form, setForm] = useState({ name: '', country: '', city: '', state: '', type: 'public', ranking: '', ranking_source: 'QS', established_year: '', acceptance_rate: '', total_students: '', naac_rating: '', application_fee: '', application_fee_currency: 'USD', tuition_fee_min: '', tuition_fee_max: '', overview: '', video_url: '', website: '', highest_package: '', average_package: '', lowest_package: '', placement_highlight: '', highlights: '', commission_amount: '', commission_level_1: '', commission_level_2: '', commission_level_3: '', is_featured: true, scholarships_available: true, show_on_home_scroll: false });

  const loadCourses = async (universityId: string) => {
    setCoursesLoading(true);
    try {
      const r = await adminApi.getUniversity(universityId as any);
      const uni = r.data;
      setCourses(uni?.courses || []);
    } catch {
      setCourses([]);
    }
    setCoursesLoading(false);
  };

  const openAdd = () => { setForm({ name: '', country: '', city: '', state: '', type: 'public', ranking: '', ranking_source: 'QS', established_year: '', acceptance_rate: '', total_students: '', naac_rating: '', application_fee: '', application_fee_currency: 'USD', tuition_fee_min: '', tuition_fee_max: '', overview: '', video_url: '', website: '', highest_package: '', average_package: '', lowest_package: '', placement_highlight: '', highlights: '', commission_amount: '', commission_level_1: '', commission_level_2: '', commission_level_3: '', is_featured: true, scholarships_available: true, show_on_home_scroll: false }); setGalleryImages([]); setCourses([]); setCourseFormMode(null); setEditingCourse(null); setModal('add'); };
  const openEdit = async (u: any) => {
    setEditItem(u);
    const hlRaw = u.highlights;
    let hlStr = '';
    if (Array.isArray(hlRaw)) hlStr = hlRaw.join('\n');
    else if (typeof hlRaw === 'string') { try { const arr = JSON.parse(hlRaw); hlStr = Array.isArray(arr) ? arr.join('\n') : hlRaw; } catch { hlStr = hlRaw; } }
    setForm({
      name: u.name, country: u.country, city: u.city || '', state: u.state || '', type: u.type || 'public',
      ranking: u.ranking?.toString() || '', ranking_source: u.ranking_source || 'QS',
      established_year: u.established_year?.toString() || '',
      acceptance_rate: u.acceptance_rate?.toString() || '',
      total_students: u.total_students?.toString() || '',
      naac_rating: u.naac_rating || '',
      application_fee: u.application_fee?.toString() || '', application_fee_currency: u.application_fee_currency || 'USD',
      tuition_fee_min: u.tuition_fee_min?.toString() || '', tuition_fee_max: u.tuition_fee_max?.toString() || '',
      overview: u.overview || '', video_url: u.video_url || '', website: u.website || '',
      highest_package: u.highest_package || '', average_package: u.average_package || '', lowest_package: u.lowest_package || '',
      placement_highlight: u.placement_highlight || '',
      highlights: hlStr,
      commission_amount: u.commission_amount?.toString() || '',
      commission_level_1: u.commission_level_1?.toString() || '',
      commission_level_2: u.commission_level_2?.toString() || '',
      commission_level_3: u.commission_level_3?.toString() || '',
      is_featured: u.is_featured, scholarships_available: u.scholarships_available,
      show_on_home_scroll: u.show_on_home_scroll || false
    });
    setModal('edit');
    setCourseFormMode(null);
    setEditingCourse(null);
    // Set current logo
    const logoUrl = u.logo?.startsWith('http') ? u.logo : (u.logo ? `${API_BASE}${u.logo}` : null);
    setCurrentLogo(logoUrl);
    // Load gallery
    try { const r = await adminApi.getGallery(u.id); setGalleryImages(r.data || []); } catch { setGalleryImages([]); }
    // Load courses for this university
    loadCourses(u.id);
  };

  const handleSave = async () => {
    const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const highlightsArr = form.highlights ? form.highlights.split('\n').map((h: string) => h.trim()).filter(Boolean) : [];
    const payload = { ...form, slug, ranking: parseInt(form.ranking) || 0, established_year: parseInt(form.established_year) || null, acceptance_rate: parseFloat(form.acceptance_rate) || null, total_students: parseInt(form.total_students) || null, application_fee: parseFloat(form.application_fee) || 0, tuition_fee_min: parseFloat(form.tuition_fee_min) || 0, tuition_fee_max: parseFloat(form.tuition_fee_max) || 0, commission_amount: parseFloat(form.commission_amount) || 0, commission_level_1: parseFloat(form.commission_level_1) || 0, commission_level_2: parseFloat(form.commission_level_2) || 0, commission_level_3: parseFloat(form.commission_level_3) || 0, highlights: highlightsArr };
    try {
      if (modal === 'add') { const r = await adminApi.createUniversity(payload); if (r.success) { setMsg('University created!'); load(); setModal(null); } else setMsg(r.message); }
      else if (modal === 'edit' && editItem) { const r = await adminApi.updateUniversity(editItem.id, payload); if (r.success) { setMsg('University updated!'); load(); setModal(null); } else setMsg(r.message); }
    } catch { setMsg('Error saving university'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this university?')) return;
    try { const r = await adminApi.deleteUniversity(id); if (r.success) { setMsg('Deleted!'); load(); } else setMsg(r.message); } catch { setMsg('Delete error'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Delete this course?')) return;
    try {
      const r = await adminApi.deleteCourse(courseId as any);
      if (r.success) {
        setMsg('Course deleted!');
        if (editItem) loadCourses(editItem.id);
        load(); // refresh university list too
      } else setMsg(r.message || 'Delete failed');
    } catch { setMsg('Error deleting course'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleCourseSaved = () => {
    setCourseFormMode(null);
    setEditingCourse(null);
    setMsg('Course saved successfully!');
    if (editItem) loadCourses(editItem.id);
    load(); // refresh university list
    setTimeout(() => setMsg(''), 3000);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !editItem) return;
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setGalleryUploading(true);
    try {
      const r = await adminApi.uploadGalleryImages(editItem.id, files);
      if (r.success) {
        setGalleryImages(prev => [...prev, ...(r.data || [])]);
        setMsg(`${files.length} image(s) uploaded!`);
      } else { setMsg(r.message || 'Upload failed'); }
    } catch { setMsg('Upload error'); }
    setGalleryUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDeleteGalleryImage = async (imageId: string) => {
    if (!editItem) return;
    try {
      const r = await adminApi.deleteGalleryImage(editItem.id, imageId);
      if (r.success) { setGalleryImages(prev => prev.filter(img => img.id !== imageId)); }
    } catch {}
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !editItem) return;
    const file = e.target.files[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const r = await adminApi.uploadUniversityLogo(editItem.id, file);
      if (r.success) {
        setCurrentLogo(r.data?.logo || null);
        setMsg('Logo updated successfully!');
        load(); // refresh list
      } else {
        setMsg(r.message || 'Logo upload failed');
      }
    } catch {
      setMsg('Error uploading logo');
    }
    setLogoUploading(false);
    if (logoInputRef.current) logoInputRef.current.value = '';
    setTimeout(() => setMsg(''), 3000);
  };

  const getYouTubePreview = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?\s]+)/);
    return match ? match[1] : null;
  };

  // Count courses per university for table display
  const getCourseCount = (u: any) => u.courses?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>Manage Universities</h2>
        <button style={S.btnPrimary} onClick={openAdd}>+ Add University</button>
      </div>

      {/* Search & Filters */}
      <div style={{ ...S.card, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {/* Search Input */}
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, pointerEvents: 'none', opacity: 0.5 }}>🔍</span>
          <input
            type="text"
            placeholder="Search universities by name, city, country..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '11px 14px 11px 40px', borderRadius: 12,
              border: `1.5px solid ${S.borderSubtle || 'rgba(99,102,241,0.12)'}`,
              background: S.inputBg || '#f8f9ff', color: S.textPrimary, fontSize: 13,
              outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.08)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = S.borderSubtle || 'rgba(99,102,241,0.12)'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>

        {/* Country Filter */}
        <select
          value={filterCountry}
          onChange={e => setFilterCountry(e.target.value)}
          style={{
            padding: '11px 14px', borderRadius: 12, fontSize: 13, fontWeight: 500,
            border: `1.5px solid ${S.borderSubtle || 'rgba(99,102,241,0.12)'}`,
            background: S.inputBg || '#f8f9ff', color: S.textPrimary, cursor: 'pointer',
            outline: 'none', minWidth: 130,
          }}
        >
          <option value="">All Countries</option>
          {[...new Set(unis.map((u: any) => u.country).filter(Boolean))].sort().map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Type Filter */}
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          style={{
            padding: '11px 14px', borderRadius: 12, fontSize: 13, fontWeight: 500,
            border: `1.5px solid ${S.borderSubtle || 'rgba(99,102,241,0.12)'}`,
            background: S.inputBg || '#f8f9ff', color: S.textPrimary, cursor: 'pointer',
            outline: 'none', minWidth: 120,
          }}
        >
          <option value="">All Types</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>

        {/* Result Count */}
        <div style={{ fontSize: 12, color: S.textMuted, fontWeight: 500, whiteSpace: 'nowrap' }}>
          {filteredUnis.length} of {unis.length} universities
        </div>

        {/* Clear Filters */}
        {(search || filterCountry || filterType) && (
          <button
            onClick={() => { setSearch(''); setFilterCountry(''); setFilterType(''); }}
            style={{
              padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
              border: '1px solid rgba(239,68,68,0.15)', background: 'rgba(239,68,68,0.06)',
              color: '#dc2626', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
            }}
          >✕ Clear</button>
        )}
      </div>

      {msg && <div style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669', fontSize: 13 }}>{msg}</div>}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ borderBottom: `1px solid ${S.borderSubtle}` }}>
              {['University', 'Country', 'Ranking', 'Courses', 'App Fee', 'Tuition', 'Status', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filteredUnis.map((u: any) => (
                <tr key={u.id} style={{ transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={S.td}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><div style={{ width: 34, height: 34, borderRadius: 10, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 13, fontWeight: 800 }}>{u.name?.[0]}</div><span style={{ fontWeight: 600, color: S.textPrimary }}>{u.name}</span></div></td>
                  <td style={S.td}>{u.country}</td>
                  <td style={S.td}>#{u.ranking} {u.ranking_source}</td>
                  <td style={S.td}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '3px 10px', borderRadius: 20,
                      background: getCourseCount(u) > 0 ? 'rgba(16,185,129,0.08)' : 'rgba(156,163,175,0.08)',
                      border: `1px solid ${getCourseCount(u) > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(156,163,175,0.15)'}`,
                      color: getCourseCount(u) > 0 ? '#059669' : '#9ca3af',
                      fontSize: 12, fontWeight: 600
                    }}>
                      📚 {getCourseCount(u)}
                    </span>
                  </td>
                  <td style={S.td}>{currencySymbol(u.application_fee_currency || 'INR')}{Number(u.application_fee || 0).toLocaleString()}</td>
                  <td style={S.td}>{currencySymbol(u.tuition_fee_currency || u.application_fee_currency || 'INR')}{Number(u.tuition_fee_min || 0).toLocaleString()} - {currencySymbol(u.tuition_fee_currency || u.application_fee_currency || 'INR')}{Number(u.tuition_fee_max || 0).toLocaleString()}</td>
                  <td style={S.td}><span style={S.badge(u.is_active !== false ? 'green' : 'red')}>{u.is_active !== false ? 'Active' : 'Inactive'}</span></td>
                  <td style={S.td}><button style={S.actionBtn} onClick={() => openEdit(u)}>Edit</button><button style={{ ...S.actionBtn, borderColor: 'rgba(248,113,113,0.15)', color: '#f87171' }} onClick={() => handleDelete(u.id)}>Delete</button></td>
                </tr>
              ))}
              {filteredUnis.length === 0 && <tr><td colSpan={8} style={{ ...S.td, textAlign: 'center', color: S.textMuted, padding: 40 }}>
                {search || filterCountry || filterType ? (
                  <div>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>No results found</div>
                    <div style={{ fontSize: 12 }}>Try adjusting your search or filters</div>
                  </div>
                ) : 'No universities found'}
              </td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'add' ? 'Add University' : 'Edit University'} width={750}>
        {/* ── Basic Information ── */}
        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)', marginBottom: 12 }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: 14, fontWeight: 700, color: '#1D5D9B', display: 'flex', alignItems: 'center', gap: 8 }}>🏛️ Basic Information</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="University Name *"><input style={inputStyle} value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. University of Oxford" /></FormField>
            <FormField label="Country *"><input style={inputStyle} value={form.country} onChange={e => setForm({...form, country: e.target.value})} placeholder="e.g. India" /></FormField>
            <FormField label="City"><input style={inputStyle} value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="e.g. Hyderabad" /></FormField>
            <FormField label="State"><input style={inputStyle} value={form.state} onChange={e => setForm({...form, state: e.target.value})} placeholder="e.g. Telangana" /></FormField>
            <FormField label="Type"><select style={selectStyle} value={form.type} onChange={e => setForm({...form, type: e.target.value})}><option value="public">Public</option><option value="private">Private</option><option value="deemed">Deemed</option></select></FormField>
            <FormField label="Established Year"><input style={inputStyle} type="number" value={form.established_year} onChange={e => setForm({...form, established_year: e.target.value})} placeholder="e.g. 1990" /></FormField>
            <FormField label="Website URL"><input style={inputStyle} value={form.website} onChange={e => setForm({...form, website: e.target.value})} placeholder="e.g. https://www.oxford.ac.uk" /></FormField>
            <FormField label="Video URL (YouTube)"><input style={inputStyle} value={form.video_url} onChange={e => setForm({...form, video_url: e.target.value})} placeholder="e.g. https://www.youtube.com/watch?v=..." /></FormField>
          </div>
        </div>

        {/* ── Ranking & Ratings ── */}
        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.1)', marginBottom: 12 }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: 14, fontWeight: 700, color: '#d97706', display: 'flex', alignItems: 'center', gap: 8 }}>🏆 Ranking & Ratings</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Ranking"><input style={inputStyle} type="number" value={form.ranking} onChange={e => setForm({...form, ranking: e.target.value})} placeholder="e.g. 2" /></FormField>
            <FormField label="Ranking Source"><select style={selectStyle} value={form.ranking_source} onChange={e => setForm({...form, ranking_source: e.target.value})}><option>QS</option><option>QS World</option><option>THE</option><option>ARWU</option><option>NIRF</option></select></FormField>
            <FormField label="NAAC Rating"><input style={inputStyle} value={form.naac_rating} onChange={e => setForm({...form, naac_rating: e.target.value})} placeholder="e.g. A++" /></FormField>
            <FormField label="Acceptance Rate (%)"><input style={inputStyle} type="number" step="0.1" value={form.acceptance_rate} onChange={e => setForm({...form, acceptance_rate: e.target.value})} placeholder="e.g. 17.5" /></FormField>
            <FormField label="Total Students"><input style={inputStyle} type="number" value={form.total_students} onChange={e => setForm({...form, total_students: e.target.value})} placeholder="e.g. 24000" /></FormField>
            <FormField label="Default Commission (₹)"><input style={inputStyle} type="number" value={form.commission_amount} onChange={e => setForm({...form, commission_amount: e.target.value})} placeholder="e.g. 20000" /></FormField>
            <FormField label="L1 Commission (₹)"><input style={inputStyle} type="number" value={form.commission_level_1} onChange={e => setForm({...form, commission_level_1: e.target.value})} placeholder="Level 1" /></FormField>
            <FormField label="L2 Commission (₹)"><input style={inputStyle} type="number" value={form.commission_level_2} onChange={e => setForm({...form, commission_level_2: e.target.value})} placeholder="Level 2" /></FormField>
            <FormField label="L3 Commission (₹)"><input style={inputStyle} type="number" value={form.commission_level_3} onChange={e => setForm({...form, commission_level_3: e.target.value})} placeholder="Level 3" /></FormField>
          </div>
        </div>

        {/* ── Fees ── */}
        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.1)', marginBottom: 12 }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: 14, fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: 8 }}>💰 Fee Structure</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Application Fee"><input style={inputStyle} type="number" value={form.application_fee} onChange={e => setForm({...form, application_fee: e.target.value})} placeholder="e.g. 8300" /></FormField>
            <FormField label="Fee Currency"><select style={selectStyle} value={form.application_fee_currency} onChange={e => setForm({...form, application_fee_currency: e.target.value})}><option>INR</option><option>USD</option><option>GBP</option><option>EUR</option><option>CAD</option><option>AUD</option></select></FormField>
            <FormField label="Tuition Min (per year)"><input style={inputStyle} type="number" value={form.tuition_fee_min} onChange={e => setForm({...form, tuition_fee_min: e.target.value})} placeholder="e.g. 100000" /></FormField>
            <FormField label="Tuition Max (per year)"><input style={inputStyle} type="number" value={form.tuition_fee_max} onChange={e => setForm({...form, tuition_fee_max: e.target.value})} placeholder="e.g. 500000" /></FormField>
          </div>
        </div>

        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(139,92,246,0.04)', border: '1px solid rgba(139,92,246,0.1)', marginBottom: 12 }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: 14, fontWeight: 700, color: '#7c3aed', display: 'flex', alignItems: 'center', gap: 8 }}>📊 Placement Details</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <FormField label="Highest Package"><input style={inputStyle} value={form.highest_package} onChange={e => setForm({...form, highest_package: e.target.value})} placeholder="e.g. ₹50,00,000" /></FormField>
            <FormField label="Average Package"><input style={inputStyle} value={form.average_package} onChange={e => setForm({...form, average_package: e.target.value})} placeholder="e.g. ₹12,00,000" /></FormField>
            <FormField label="Lowest Package"><input style={inputStyle} value={form.lowest_package} onChange={e => setForm({...form, lowest_package: e.target.value})} placeholder="e.g. ₹4,00,000" /></FormField>
          </div>
          <FormField label="Placement Highlight (Description)"><textarea style={{ ...inputStyle, minHeight: 50, resize: 'vertical' }} value={form.placement_highlight} onChange={e => setForm({...form, placement_highlight: e.target.value})} placeholder="e.g. 96% employment rate. Alumni include 72 Nobel laureates..." /></FormField>
        </div>

        {/* ── Overview & Highlights ── */}
        <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.1)', marginBottom: 12 }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: 14, fontWeight: 700, color: '#0891b2', display: 'flex', alignItems: 'center', gap: 8 }}>📝 Overview & Highlights</h4>
          <FormField label="About / Overview"><textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} value={form.overview} onChange={e => setForm({...form, overview: e.target.value})} placeholder="Detailed description of the university..." /></FormField>
          <FormField label="Key Highlights (one per line)"><textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={form.highlights} onChange={e => setForm({...form, highlights: e.target.value})} placeholder={`NAAC A++ accredited\nTop 100 NIRF ranking\n100+ courses offered\nExcellent placements`} /></FormField>
          <p style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Enter each highlight on a new line. These appear as key features on the university page.</p>
        </div>

        {/* Logo Upload Section */}
        <div style={{
          marginTop: 16, padding: 16, borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(16,185,129,0.04), rgba(59,130,246,0.04))',
          border: '1px solid rgba(16,185,129,0.12)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h4 style={{ color: '#0c0e24', fontSize: 14, fontWeight: 700, margin: 0 }}>🏷️ University Logo</h4>
            <label style={{
              padding: '6px 14px', borderRadius: 8,
              background: 'linear-gradient(135deg, #059669, #10b981)',
              color: 'white', fontSize: 12, fontWeight: 600,
              cursor: logoUploading ? 'wait' : 'pointer',
              opacity: logoUploading ? 0.6 : 1,
              display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
              transition: 'all 0.2s'
            }}>
              {logoUploading ? '⏳ Uploading...' : '📤 Upload Logo'}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
                disabled={logoUploading || !editItem}
              />
            </label>
          </div>
          <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 12 }}>
            Upload a PNG, JPG, or WebP image for the university logo. Recommended size: 200×200px or larger.
          </p>
          {currentLogo ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: 12, borderRadius: 10,
              background: 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(226,232,240,0.6)'
            }}>
              <div style={{
                width: 80, height: 80, borderRadius: 12, overflow: 'hidden',
                border: '2px solid rgba(226,232,240,0.8)',
                background: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                <img
                  src={currentLogo}
                  alt="Current logo"
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#059669', marginBottom: 4 }}>
                  ✅ Logo uploaded
                </div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>
                  Upload a new image to replace the current logo
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              padding: 24, textAlign: 'center', borderRadius: 10,
              border: '2px dashed rgba(156,163,175,0.3)',
              color: '#9ca3af', background: 'rgba(255,255,255,0.5)'
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🏷️</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>No logo uploaded</div>
              <div style={{ fontSize: 11, marginTop: 4 }}>
                {editItem ? 'Click "Upload Logo" to add one' : 'Save the university first, then edit to upload a logo'}
              </div>
            </div>
          )}
        </div>

        {/* YouTube Video URL */}
        <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.1)' }}>
          <FormField label="🎬 YouTube Video URL">
            <input style={inputStyle} placeholder="https://www.youtube.com/watch?v=..." value={form.video_url} onChange={e => setForm({...form, video_url: e.target.value})} />
          </FormField>
          <p style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Paste a YouTube video URL. It will be embedded in the Overview section of the university page.</p>
           {getYouTubePreview(form.video_url) && (
            <div style={{ marginTop: 12, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(99,102,241,0.1)' }}>
              <iframe
                width="100%" height="200"
                src={`https://www.youtube.com/embed/${getYouTubePreview(form.video_url)}`}
                title="Video Preview"
                frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                style={{ display: 'block' }}
              />
            </div>
          )}
        </div>

        {/* Official Website URL */}
        <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'rgba(59,130,246,0.04)', border: '1px solid rgba(59,130,246,0.1)' }}>
          <FormField label="🌐 Official Website URL">
            <input style={inputStyle} placeholder="https://www.example.edu" value={form.website} onChange={e => setForm({...form, website: e.target.value})} />
          </FormField>
          <p style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Provide the official website URL. It will appear under the Links section of the university page.</p>
        </div>

        {/* ============ COURSES SECTION (Edit Mode) ============ */}
        {modal === 'edit' && editItem && (
          <div style={{
            marginTop: 20, padding: 20, borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(29,93,155,0.04), rgba(124,58,237,0.04))',
            border: '1px solid rgba(29,93,155,0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h4 style={{ color: '#0c0e24', fontSize: 15, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                📚 Courses ({courses.length})
                {coursesLoading && <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 400 }}>Loading...</span>}
              </h4>
              {courseFormMode === null && (
                <button
                  onClick={() => { setCourseFormMode('add'); setEditingCourse(null); }}
                  style={{
                    padding: '7px 16px', borderRadius: 10,
                    background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
                    color: 'white', border: 'none', fontSize: 12, fontWeight: 700,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    boxShadow: '0 2px 8px rgba(29,93,155,0.25)', transition: 'all 0.2s'
                  }}
                >
                  + Add Course
                </button>
              )}
            </div>

            {/* Inline Add/Edit Course Form */}
            {courseFormMode !== null && (
              <CourseInlineForm
                universityId={editItem.id}
                course={courseFormMode === 'edit' ? editingCourse : undefined}
                onSave={handleCourseSaved}
                onCancel={() => { setCourseFormMode(null); setEditingCourse(null); }}
              />
            )}

            {/* Course List */}
            {courses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {courses.filter(c => c.is_active !== false).map((c: any) => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px', borderRadius: 12,
                    background: 'rgba(255,255,255,0.6)',
                    border: '1px solid rgba(226,232,240,0.6)',
                    transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.9)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.6)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 13, color: '#0c0e24' }}>{c.name}</span>
                        <span style={{
                          padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700,
                          background: `${levelColor(c.level)}15`,
                          color: levelColor(c.level),
                          textTransform: 'uppercase', letterSpacing: 0.5
                        }}>
                          {c.level}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 16, fontSize: 11, color: '#6b7280' }}>
                        {c.department && <span>🏛️ {c.department}</span>}
                        {c.duration && <span>⏱️ {c.duration}</span>}
                        {c.tuition_fee && <span>💰 {currencySymbol(c.tuition_fee_currency || 'INR')}{Number(c.tuition_fee).toLocaleString()}/{c.fee_per || 'year'}</span>}
                        {c.mode && <span>📋 {c.mode.replace('_', ' ')}</span>}
                        {c.language && <span>🌐 {c.language}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginLeft: 12, flexShrink: 0 }}>
                      <button
                        onClick={() => { setCourseFormMode('edit'); setEditingCourse(c); }}
                        style={{
                          padding: '5px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                          border: '1px solid rgba(29,93,155,0.15)', background: 'rgba(29,93,155,0.06)',
                          color: '#1D5D9B', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >Edit</button>
                      <button
                        onClick={() => handleDeleteCourse(c.id)}
                        style={{
                          padding: '5px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                          border: '1px solid rgba(220,38,38,0.15)', background: 'rgba(220,38,38,0.06)',
                          color: '#dc2626', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                      >Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !coursesLoading && courseFormMode === null && (
                <div style={{
                  padding: 28, textAlign: 'center', borderRadius: 12,
                  border: '2px dashed rgba(156,163,175,0.25)', color: '#9ca3af'
                }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>📚</div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>No courses yet</div>
                  <div style={{ fontSize: 11, marginTop: 4 }}>Click &quot;+ Add Course&quot; to add courses to this university</div>
                </div>
              )
            )}
          </div>
        )}

        {/* Gallery Section (only in edit mode) */}
        {modal === 'edit' && editItem && (
          <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h4 style={{ color: '#0c0e24', fontSize: 14, fontWeight: 700, margin: 0 }}>🖼️ Gallery Images ({galleryImages.length})</h4>
              <label style={{ padding: '6px 14px', borderRadius: 8, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', fontSize: 12, fontWeight: 600, cursor: galleryUploading ? 'wait' : 'pointer', opacity: galleryUploading ? 0.6 : 1 }}>
                {galleryUploading ? 'Uploading...' : '+ Upload Images'}
                <input ref={fileInputRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleGalleryUpload} disabled={galleryUploading} />
              </label>
            </div>
            <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 12 }}>Upload images from your computer. They will appear in the Gallery tab on the university page.</p>
            {galleryImages.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {galleryImages.map((img: any) => {
                  const imgUrl = img.image_url?.startsWith('http') ? img.image_url : `${API_BASE}${img.image_url}`;
                  return (
                  <div key={img.id} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid #e5e7eb', aspectRatio: '1', background: '#f3f4f6' }}>
                    <img
                      src={imgUrl}
                      alt={img.caption || 'Gallery'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector('.img-fallback')) {
                          const fallback = document.createElement('div');
                          fallback.className = 'img-fallback';
                          fallback.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#9ca3af;font-size:11px;text-align:center;padding:8px;';
                          fallback.innerHTML = '<span style="font-size:24px;margin-bottom:4px">🖼️</span><span>Image unavailable</span>';
                          parent.insertBefore(fallback, parent.firstChild);
                        }
                      }}
                    />
                    <button
                      onClick={() => handleDeleteGalleryImage(img.id)}
                      style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, zIndex: 2 }}
                      title="Delete image"
                    >✕</button>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: 24, textAlign: 'center', borderRadius: 8, border: '2px dashed #d1d5db', color: '#9ca3af', fontSize: 13 }}>
                No gallery images yet. Click &quot;Upload Images&quot; to add.
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
          <label style={{ color: '#374151', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} /> Featured</label>
          <label style={{ color: '#374151', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.show_on_home_scroll} onChange={e => setForm({...form, show_on_home_scroll: e.target.checked})} /> Marquee Logo Scroll</label>
          <label style={{ color: '#374151', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.scholarships_available} onChange={e => setForm({...form, scholarships_available: e.target.checked})} /> Scholarships</label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button style={cancelBtn} onClick={() => setModal(null)}>Cancel</button>
          <button style={submitBtn} onClick={handleSave}>{modal === 'add' ? 'Create' : 'Save'}</button>
        </div>
      </Modal>
    </div>
  );
}
