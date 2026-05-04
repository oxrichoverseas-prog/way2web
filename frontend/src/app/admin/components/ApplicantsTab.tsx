'use client';
import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });
const jsonHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

interface MasterApp {
  id: number; application_number: string; status: string;
  full_name: string; email: string; mobile_numbers: string; gender: string;
  date_of_birth: string; nationality: string; resident_status: string; aadhar_number: string;
  permanent_address: string; correspondence_address: string; alternate_mobile: string;
  father_name: string; father_occupation: string; father_mobile: string; father_email: string;
  mother_name: string; mother_contact: string;
  tenth_school: string; tenth_board: string; tenth_year: string; tenth_percentage: string;
  twelfth_school: string; twelfth_board: string; twelfth_year: string; twelfth_stream: string;
  twelfth_first_year_marks: string; twelfth_total_percentage: string;
  universities_count: string; university_1: string; university_2: string; university_3: string;
  course_preference: string; specialization: string; admission_mode: string;
  photo_path: string; signature_path: string; tenth_marksheet_path: string;
  twelfth_marksheet_path: string; transfer_certificate_path: string;
  migration_certificate_path: string; id_proof_path: string;
  hostel_requirement: string; student_signature: string; parent_signature: string;
  admin_notes: string; createdAt: string;
  tracking_id: string; payment_status: string; payment_amount: string;
  razorpay_payment_id: string; razorpay_order_id: string; student_id: string;
}

const statusColors: Record<string, string> = {
  new: 'blue', pending_payment: 'yellow', paid: 'cyan', in_progress: 'yellow', contacted: 'cyan', completed: 'green', rejected: 'red',
};

export default function ApplicantsTab({ S }: { S: any }) {
  const [apps, setApps] = useState<MasterApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<MasterApp | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [receiptTitle, setReceiptTitle] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const loadApps = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '50' });
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search) params.append('search', search);
      const r = await fetch(`${API}/master-applications?${params}`, { headers: authHeaders() });
      const data = await r.json();
      if (data.success) {
        setApps(data.data);
        setTotalPages(data.pagination?.pages || 1);
      }
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { loadApps(); }, [page, statusFilter]);

  const handleSearch = () => { setPage(1); loadApps(); };

  const openDetail = (app: MasterApp) => { setSelected(app); setEditStatus(app.status); setEditNotes(app.admin_notes || ''); setMsg(''); };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const r = await fetch(`${API}/master-applications/${selected.id}`, {
        method: 'PUT', headers: jsonHeaders(),
        body: JSON.stringify({ status: editStatus, admin_notes: editNotes }),
      });
      const data = await r.json();
      if (data.success) {
        setMsg('Updated successfully!');
        setApps(prev => prev.map(a => a.id === selected.id ? { ...a, status: editStatus, admin_notes: editNotes } : a));
        setSelected({ ...selected, status: editStatus, admin_notes: editNotes });
      }
    } catch { setMsg('Failed to update.'); }
    setSaving(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const handleUploadReceipt = async () => {
    if (!selected?.student_id || !receiptTitle || !receiptFile) {
      setMsg('Please provide a title and select a file.');
      return;
    }
    setUploadingReceipt(true);
    try {
      const formData = new FormData();
      formData.append('student_id', selected.student_id);
      formData.append('title', receiptTitle);
      formData.append('file', receiptFile);

      const r = await fetch(`${API}/receipts`, {
        method: 'POST',
        headers: authHeaders(), // no Content-Type for FormData
        body: formData,
      });
      const data = await r.json();
      if (data.success) {
        setMsg('Receipt uploaded successfully!');
        setReceiptTitle('');
        setReceiptFile(null);
      } else {
        setMsg(data.message || 'Failed to upload receipt.');
      }
    } catch {
      setMsg('Network error while uploading.');
    }
    setUploadingReceipt(false);
    setTimeout(() => setMsg(''), 4000);
  };

  const deleteApp = async (id: number) => {
    if (!confirm('Delete this application permanently?')) return;
    try {
      const r = await fetch(`${API}/master-applications/${id}`, { method: 'DELETE', headers: authHeaders() });
      const data = await r.json();
      if (data.success) {
        setApps(prev => prev.filter(a => a.id !== id));
        if (selected?.id === id) setSelected(null);
      }
    } catch { /* ignore */ }
  };

  const exportCSV = () => {
    const headers = ['App No', 'Name', 'Email', 'Mobile', 'Gender', 'DOB', 'Status', 'University-1', 'Course', 'Specialization', 'Submitted'];
    const rows = apps.map(a => [a.application_number, a.full_name, a.email, a.mobile_numbers, a.gender, a.date_of_birth, a.status, a.university_1, a.course_preference, a.specialization, new Date(a.createdAt).toLocaleDateString()]);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `applicants_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  const backendUrl = API.replace('/api', '');

  const InfoRow = ({ label, value }: { label: string; value: string | null }) => value ? (
    <div style={{ display: 'flex', gap: 8, padding: '8px 0', borderBottom: `1px solid ${S.borderSubtle}` }}>
      <span style={{ color: S.textMuted, fontSize: 12, fontWeight: 600, minWidth: 160, flexShrink: 0 }}>{label}</span>
      <span style={{ color: S.textSecondary, fontSize: 13, wordBreak: 'break-word' }}>{value}</span>
    </div>
  ) : null;

  const DocLink = ({ label, path }: { label: string; path: string | null }) => path ? (
    <a href={`${backendUrl}${path}`} target="_blank" rel="noopener noreferrer" style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10,
      background: 'rgba(29,93,155,0.06)', border: `1px solid rgba(29,93,155,0.12)`,
      color: '#1D5D9B', fontSize: 12, fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s',
    }}>📎 {label}</a>
  ) : null;

  // Detail View
  if (selected) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button onClick={() => setSelected(null)} style={{ ...S.actionBtn, padding: '8px 14px' }}>← Back</button>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, flex: 1 }}>
            📋 {selected.application_number}
          </h2>
          <span style={S.badge(statusColors[selected.status] || 'blue')}>{selected.status.replace('_', ' ')}</span>
        </div>

        {msg && <div style={{ padding: '12px 18px', borderRadius: 12, fontSize: 13, background: msg.includes('success') ? 'rgba(52,211,153,0.12)' : 'rgba(251,113,133,0.12)', color: msg.includes('success') ? '#34d399' : '#fb7185' }}>{msg}</div>}

        {/* Status & Notes Editor */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 16 }}>⚙️ Admin Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, alignItems: 'start' }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Status</label>
              <select style={{ ...S.input, width: '100%', cursor: 'pointer' }} value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                {['new', 'pending_payment', 'paid', 'in_progress', 'contacted', 'completed', 'rejected'].map(s => (
                  <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Admin Notes</label>
              <textarea style={{ ...S.input, width: '100%', minHeight: 60, resize: 'vertical', boxSizing: 'border-box' }} value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="Internal notes..." />
            </div>
          </div>
          <button onClick={saveUpdate} disabled={saving} style={{ ...S.btnPrimary, marginTop: 16, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : '💾 Save Changes'}
          </button>
        </div>

        {/* Upload Admission Receipt */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: '#10b981', fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🧾 Upload Admission Receipt</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, alignItems: 'end' }}>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Receipt Title / University Name</label>
              <input type="text" style={{ ...S.input, width: '100%', boxSizing: 'border-box' }} placeholder="e.g. Harvard Admission Receipt" value={receiptTitle} onChange={e => setReceiptTitle(e.target.value)} />
            </div>
            <div>
              <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Select PDF or Image</label>
              <input type="file" style={{ ...S.input, width: '100%', boxSizing: 'border-box' }} accept=".pdf,image/*" onChange={e => setReceiptFile(e.target.files?.[0] || null)} />
            </div>
          </div>
          <button onClick={handleUploadReceipt} disabled={uploadingReceipt || !receiptFile || !receiptTitle} style={{ ...S.btnPrimary, background: 'linear-gradient(135deg, #10b981, #059669)', marginTop: 16, opacity: (uploadingReceipt || !receiptFile || !receiptTitle) ? 0.6 : 1 }}>
            {uploadingReceipt ? 'Uploading...' : '📤 Upload Receipt for Student'}
          </button>
        </div>

        {/* Personal Details */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>👤 Personal Details</h3>
          <InfoRow label="Full Name" value={selected.full_name} />
          <InfoRow label="Tracking ID" value={selected.tracking_id} />
          <InfoRow label="Payment Status" value={selected.payment_status} />
          <InfoRow label="Payment Amount" value={selected.payment_amount ? `₹${selected.payment_amount}` : null} />
          <InfoRow label="Razorpay Payment ID" value={selected.razorpay_payment_id} />
          <InfoRow label="Date of Birth" value={selected.date_of_birth} />
          <InfoRow label="Gender" value={selected.gender} />
          <InfoRow label="Nationality" value={selected.nationality} />
          <InfoRow label="Resident Status" value={selected.resident_status} />
          <InfoRow label="Aadhar Number" value={selected.aadhar_number} />
          <InfoRow label="Email" value={selected.email} />
          <InfoRow label="Mobile" value={selected.mobile_numbers} />
          <InfoRow label="Alternate Mobile" value={selected.alternate_mobile} />
        </div>

        {/* Address */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🏠 Address</h3>
          <InfoRow label="Permanent Address" value={selected.permanent_address} />
          <InfoRow label="Correspondence Address" value={selected.correspondence_address} />
        </div>

        {/* Parent Details */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>👨‍👩‍👧 Parent / Guardian</h3>
          <InfoRow label="Father / Guardian" value={selected.father_name} />
          <InfoRow label="Father Occupation" value={selected.father_occupation} />
          <InfoRow label="Father Mobile" value={selected.father_mobile} />
          <InfoRow label="Father Email" value={selected.father_email} />
          <InfoRow label="Mother Name" value={selected.mother_name} />
          <InfoRow label="Mother Contact" value={selected.mother_contact} />
        </div>

        {/* Academics */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📚 Academic Information</h3>
          <InfoRow label="10th School" value={selected.tenth_school} />
          <InfoRow label="10th Board" value={selected.tenth_board} />
          <InfoRow label="10th Year" value={selected.tenth_year} />
          <InfoRow label="10th Percentage" value={selected.tenth_percentage} />
          <div style={{ height: 8 }} />
          <InfoRow label="12th School" value={selected.twelfth_school} />
          <InfoRow label="12th Board" value={selected.twelfth_board} />
          <InfoRow label="12th Year" value={selected.twelfth_year} />
          <InfoRow label="12th Stream" value={selected.twelfth_stream} />
          <InfoRow label="12th 1st Year Marks" value={selected.twelfth_first_year_marks} />
          <InfoRow label="12th Total %" value={selected.twelfth_total_percentage} />
        </div>

        {/* Program Preferences */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🎯 Program Preferences</h3>
          <InfoRow label="Universities Count" value={selected.universities_count} />
          <InfoRow label="University-1" value={selected.university_1} />
          <InfoRow label="University-2" value={selected.university_2} />
          <InfoRow label="University-3" value={selected.university_3} />
          <InfoRow label="Course" value={selected.course_preference} />
          <InfoRow label="Specialization" value={selected.specialization} />
          <InfoRow label="Admission Mode" value={selected.admission_mode} />
          <InfoRow label="Hostel" value={selected.hostel_requirement} />
        </div>

        {/* Documents */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📄 Uploaded Documents</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
            <DocLink label="Photo" path={selected.photo_path} />
            <DocLink label="Signature" path={selected.signature_path} />
            <DocLink label="10th Marksheet" path={selected.tenth_marksheet_path} />
            <DocLink label="12th Marksheet" path={selected.twelfth_marksheet_path} />
            <DocLink label="Transfer Certificate" path={selected.transfer_certificate_path} />
            <DocLink label="Migration Certificate" path={selected.migration_certificate_path} />
            <DocLink label="ID Proof" path={selected.id_proof_path} />
          </div>
          {![selected.photo_path, selected.signature_path, selected.tenth_marksheet_path, selected.twelfth_marksheet_path, selected.transfer_certificate_path, selected.migration_certificate_path, selected.id_proof_path].some(Boolean) && (
            <p style={{ color: S.textMuted, fontSize: 13, fontStyle: 'italic', marginTop: 8 }}>No documents uploaded</p>
          )}
        </div>

        {/* Signatures */}
        <div style={{ ...S.card, padding: 24 }}>
          <h3 style={{ color: S.textPrimary, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>✍️ Signatures</h3>
          <InfoRow label="Student Signature" value={selected.student_signature} />
          <InfoRow label="Parent Signature" value={selected.parent_signature} />
          <InfoRow label="Submitted At" value={new Date(selected.createdAt).toLocaleString('en-IN')} />
        </div>
      </div>
    );
  }

  // List View
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800 }}>📋 Master Applications</h2>
        <button onClick={exportCSV} style={S.btnPrimary}>📥 Export CSV</button>
      </div>

      {/* Filters */}
      <div style={{ ...S.card, padding: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input style={{ ...S.input, flex: '1 1 200px', minWidth: 200 }} placeholder="Search by name, email, mobile, app number..."
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }} />
        <select style={{ ...S.input, cursor: 'pointer', minWidth: 140 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="all">All Statuses</option>
          {['new', 'in_progress', 'contacted', 'completed', 'rejected'].map(s => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
        </select>
        <button onClick={handleSearch} style={S.btnPrimary}>🔍 Search</button>
      </div>

      {/* Stats Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        {[
          { label: 'Total', count: apps.length, color: 'blue' },
          { label: 'New', count: apps.filter(a => a.status === 'new').length, color: 'blue' },
          { label: 'In Progress', count: apps.filter(a => a.status === 'in_progress').length, color: 'yellow' },
          { label: 'Contacted', count: apps.filter(a => a.status === 'contacted').length, color: 'cyan' },
          { label: 'Completed', count: apps.filter(a => a.status === 'completed').length, color: 'green' },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding: '16px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: S.textPrimary }}>{s.count}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: S.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ ...S.card, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>Loading...</div>
        ) : apps.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: S.textMuted }}>No applications found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr>
                {['App No', 'Tracking ID', 'Name', 'Mobile', 'University-1', 'Course', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apps.map(app => (
                <tr key={app.id} style={{ cursor: 'pointer' }}
                  onMouseEnter={e => { e.currentTarget.style.background = S.bgHover; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                  <td style={S.td}><span style={{ fontWeight: 700, color: '#1D5D9B', fontSize: 12 }}>{app.application_number}</span></td>
                  <td style={S.td}><span style={{ fontWeight: 700, color: '#10b981', fontSize: 11, letterSpacing: 1 }}>{app.tracking_id}</span></td>
                  <td style={S.td} onClick={() => openDetail(app)}>
                    <div style={{ fontWeight: 600, color: S.textPrimary, fontSize: 13 }}>{app.full_name}</div>
                    <div style={{ fontSize: 11, color: S.textMuted }}>{app.email}</div>
                  </td>
                  <td style={S.td}><span style={{ fontSize: 12 }}>{app.mobile_numbers}</span></td>
                  <td style={S.td}><span style={{ fontSize: 12 }}>{app.university_1}</span></td>
                  <td style={S.td}><span style={{ fontSize: 12 }}>{app.course_preference}</span></td>
                  <td style={S.td}><span style={S.badge(app.payment_status === 'completed' ? 'green' : 'yellow')}>{app.payment_status || 'pending'}</span></td>
                  <td style={S.td}><span style={S.badge(statusColors[app.status] || 'blue')}>{app.status.replace('_', ' ')}</span></td>
                  <td style={S.td}><span style={{ fontSize: 11, color: S.textMuted }}>{new Date(app.createdAt).toLocaleDateString('en-IN')}</span></td>
                  <td style={S.td}>
                    <button onClick={() => openDetail(app)} style={S.actionBtn}>View</button>
                    <button onClick={() => deleteApp(app.id)} style={{ ...S.actionBtn, color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8 }}>
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={{ ...S.actionBtn, opacity: page <= 1 ? 0.5 : 1 }}>← Prev</button>
          <span style={{ padding: '6px 14px', color: S.textMuted, fontSize: 13, fontWeight: 600 }}>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={{ ...S.actionBtn, opacity: page >= totalPages ? 0.5 : 1 }}>Next →</button>
        </div>
      )}
    </div>
  );
}
