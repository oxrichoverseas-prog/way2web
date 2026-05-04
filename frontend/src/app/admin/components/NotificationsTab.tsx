'use client';
import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/adminApi';
import { FormField, inputStyle, selectStyle, submitBtn } from './Modal';

const msgBox = (type: 'success' | 'error' | 'info') => ({
  padding: '12px 18px',
  borderRadius: 12,
  fontSize: 13,
  fontWeight: 500,
  background: type === 'success' ? 'rgba(52,211,153,0.12)' : type === 'error' ? 'rgba(251,113,133,0.12)' : 'rgba(59,130,246,0.12)',
  color: type === 'success' ? '#059669' : type === 'error' ? '#dc2626' : '#2563eb',
  border: `1px solid ${type === 'success' ? 'rgba(52,211,153,0.15)' : type === 'error' ? 'rgba(251,113,133,0.15)' : 'rgba(59,130,246,0.15)'}`,
  marginBottom: 20
});

export default function NotificationsTab({ S }: { S: any }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
  
  const [targetType, setTargetType] = useState<'all' | 'students' | 'agents' | 'individual_student' | 'individual_agent'>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('info');
  
  const [students, setStudents] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (targetType === 'individual_student') {
      loadStudents();
    } else if (targetType === 'individual_agent') {
      loadAgents();
    }
  }, [targetType]);

  const loadStudents = async () => {
    try {
      const r = await adminApi.getStudents(1, searchQuery);
      setStudents(r.data?.students || r.data || []);
    } catch (err) {
      console.error('Failed to load students', err);
    }
  };

  const loadAgents = async () => {
    try {
      const r = await adminApi.getAgents(1);
      setAgents(r.data || []);
    } catch (err) {
      console.error('Failed to load agents', err);
    }
  };

  const handleSend = async () => {
    if (!title || !message) {
      setMsg({ text: 'Title and message are required.', type: 'error' });
      return;
    }

    if ((targetType === 'individual_student' || targetType === 'individual_agent') && !selectedUserId) {
      setMsg({ text: 'Please select a recipient.', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const isBroadcast = ['all', 'students', 'agents'].includes(targetType);
      const userType = targetType === 'all' ? 'all' : (targetType.includes('student') ? 'student' : 'agent');
      
      const payload = {
        user_type: userType,
        user_id: isBroadcast ? undefined : selectedUserId,
        title,
        message,
        type,
        is_broadcast: isBroadcast
      };

      const r = await adminApi.sendNotification(payload);
      if (r.success) {
        setMsg({ text: r.message || 'Notification sent successfully!', type: 'success' });
        setTitle('');
        setMessage('');
        setSelectedUserId('');
      } else {
        setMsg({ text: r.message || 'Failed to send notification.', type: 'error' });
      }
    } catch (err) {
      setMsg({ text: 'An error occurred while sending notification.', type: 'error' });
    }
    setLoading(false);
    setTimeout(() => setMsg(null), 5000);
  };

  const filteredStudents = students.filter(s => 
    !searchQuery || 
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAgents = agents.filter(a => 
    !searchQuery || 
    a.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(29,93,155,0.2)' }}>
          <span style={{ fontSize: 24 }}>🔔</span>
        </div>
        <div>
          <h2 style={{ color: S.textPrimary, fontSize: 22, fontWeight: 800, margin: 0 }}>Push Notifications</h2>
          <p style={{ color: S.textMuted, fontSize: 13, marginTop: 4 }}>Send real-time alerts to students and agents on their dashboards.</p>
        </div>
      </div>

      {msg && <div style={msgBox(msg.type)}>{msg.text}</div>}

      <div style={{ ...S.card, padding: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Target Selection */}
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Target Audience">
              <select 
                style={selectStyle} 
                value={targetType} 
                onChange={(e) => {
                  setTargetType(e.target.value as any);
                  setSearchQuery('');
                  setSelectedUserId('');
                }}
              >
                <option value="all">📢 Broadcast to Everyone (Students + Agents)</option>
                <option value="students">🎓 All Students</option>
                <option value="agents">🤝 All Campus Advisors (Agents)</option>
                <option value="individual_student">👤 Individual Student</option>
                <option value="individual_agent">👤 Individual Campus Advisor</option>
              </select>
            </FormField>
          </div>

          {/* Individual Selection (Search) */}
          {(targetType === 'individual_student' || targetType === 'individual_agent') && (
            <div style={{ gridColumn: '1 / -1', background: 'rgba(29,93,155,0.03)', padding: 20, borderRadius: 16, border: `1px solid ${S.borderSubtle}` }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: S.textMuted, fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 8 }}>
                  Search {targetType === 'individual_student' ? 'Student' : 'Campus Advisor'}
                </label>
                <input 
                  style={{ ...inputStyle, width: '100%' }} 
                  placeholder="Type name or email..." 
                  value={searchQuery} 
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (targetType === 'individual_student') loadStudents();
                  }} 
                />
              </div>
              
              <div style={{ maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(targetType === 'individual_student' ? filteredStudents : filteredAgents).map((item: any) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedUserId(item.id)}
                    style={{ 
                      padding: '10px 14px', 
                      borderRadius: 10, 
                      cursor: 'pointer',
                      background: selectedUserId === item.id ? 'rgba(29,93,155,0.1)' : 'transparent',
                      border: `1px solid ${selectedUserId === item.id ? '#1D5D9B' : 'transparent'}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: S.avatarColor, fontSize: 11, fontWeight: 700 }}>
                      {(item.first_name || item.full_name || '?')[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: S.textPrimary }}>
                        {item.full_name || `${item.first_name} ${item.last_name}`}
                      </div>
                      <div style={{ fontSize: 11, color: S.textMuted }}>{item.email}</div>
                    </div>
                    {selectedUserId === item.id && <span style={{ color: '#1D5D9B' }}>✓</span>}
                  </div>
                ))}
                {(targetType === 'individual_student' ? filteredStudents : filteredAgents).length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: S.textMuted, fontSize: 13 }}>
                    No results found.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notification Content */}
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Notification Title">
              <input 
                style={inputStyle} 
                placeholder="e.g. Important Update! New Courses Available" 
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </FormField>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Message Content">
              <textarea 
                style={{ ...inputStyle, minHeight: 120, resize: 'vertical', width: '100%', fontFamily: 'inherit' }} 
                placeholder="Enter the detailed notification message here..." 
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </FormField>
          </div>

          <div>
            <FormField label="Alert Style">
              <select style={selectStyle} value={type} onChange={e => setType(e.target.value)}>
                <option value="info">🔵 Info (Blue)</option>
                <option value="success">🟢 Success (Green)</option>
                <option value="warning">🟠 Warning (Orange)</option>
                <option value="error">🔴 Critical (Red)</option>
              </select>
            </FormField>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            <button 
              style={{ ...submitBtn, width: '100%', height: 46 }} 
              onClick={handleSend}
              disabled={loading}
            >
              {loading ? 'Sending...' : '🚀 Send Notification Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div style={{ ...S.card, padding: 24, background: 'rgba(29,93,155,0.04)', border: '1px solid rgba(29,93,155,0.08)' }}>
        <h4 style={{ margin: '0 0 12px 0', color: '#1D5D9B', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>💡</span> Quick Tips
        </h4>
        <ul style={{ margin: 0, paddingLeft: 20, color: S.textMuted, fontSize: 13, lineHeight: 1.8 }}>
          <li>Notifications appear instantly in the user&apos;s dashboard header and notification center.</li>
          <li>Use <strong>Broadcast</strong> sparingly for major announcements to all users.</li>
          <li><strong>Success</strong> style is great for approvals or credit alerts.</li>
          <li><strong>Warning/Error</strong> styles help draw immediate attention to pending documents or issues.</li>
        </ul>
      </div>
    </div>
  );
}
