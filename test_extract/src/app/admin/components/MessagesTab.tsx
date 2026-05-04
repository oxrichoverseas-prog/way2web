'use client';
import { useState, useEffect, useRef } from 'react';
import { adminApi } from '@/lib/adminApi';

const msgBox: React.CSSProperties = { padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669', fontSize: 13, fontWeight: 500 };

export default function MessagesTab({ S }: { S: any }) {
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [searchStudent, setSearchStudent] = useState('');
  const [msg, setMsg] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const r = await adminApi.getConversations();
      setConversations(r.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadConversations(); }, []);

  const openThread = async (conv: any) => {
    setSelectedStudent({ id: conv.student_id, name: conv.student_name, email: conv.student_email });
    try {
      const r = await adminApi.getThread(conv.student_id);
      setMessages(r.data?.messages || []);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch {}
    // Refresh conversations to reset unread
    loadConversations();
  };

  const openNewChat = async () => {
    setShowNewChat(true);
    try {
      const r = await adminApi.getStudentsForMessage();
      setStudents(r.data || []);
    } catch {}
  };

  const startChatWithStudent = async (student: any) => {
    setSelectedStudent({ id: student.id, name: `${student.first_name} ${student.last_name}`, email: student.email });
    setShowNewChat(false);
    setSearchStudent('');
    try {
      const r = await adminApi.getThread(student.id);
      setMessages(r.data?.messages || []);
    } catch {
      setMessages([]);
    }
  };

  const handleSend = async () => {
    if (!newMsg.trim() || !selectedStudent) return;
    setSending(true);
    try {
      await adminApi.sendMessage(selectedStudent.id, newMsg.trim());
      setNewMsg('');
      // Reload thread
      const r = await adminApi.getThread(selectedStudent.id);
      setMessages(r.data?.messages || []);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      loadConversations();
    } catch {
      setMsg('Failed to send message');
      setTimeout(() => setMsg(''), 3000);
    }
    setSending(false);
  };

  const filteredStudents = students.filter(s => {
    const q = searchStudent.toLowerCase();
    return !q || `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q);
  });

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  const formatTime = (d: string) => {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ color: S.textPrimary, fontSize: 20, fontWeight: 800, margin: 0 }}>💬 Messages</h2>
          {totalUnread > 0 && (
            <span style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10, minWidth: 20, textAlign: 'center' }}>{totalUnread}</span>
          )}
        </div>
        <button style={S.btnPrimary} onClick={openNewChat}>+ New Message</button>
      </div>

      {msg && <div style={msgBox}>{msg}</div>}

      <div style={{ display: 'flex', flex: 1, gap: 0, overflow: 'hidden', borderRadius: 16, border: `1px solid ${S.borderSubtle}`, background: S.bgCard }}>
        {/* Conversations List */}
        <div style={{ width: 320, borderRight: `1px solid ${S.borderSubtle}`, display: 'flex', flexDirection: 'column', background: S.bgHover }}>
          <div style={{ padding: '16px', borderBottom: `1px solid ${S.borderSubtle}`, fontWeight: 700, fontSize: 14, color: S.textPrimary }}>
            📋 Conversations ({conversations.length})
          </div>

          {/* New Chat Modal */}
          {showNewChat && (
            <div style={{ padding: 12, borderBottom: `1px solid ${S.borderSubtle}`, background: 'rgba(29,93,155,0.04)' }}>
              <input
                placeholder="Search student by name or email..."
                style={{ ...S.input, width: '100%', marginBottom: 8, fontSize: 12, padding: '8px 12px' }}
                value={searchStudent}
                onChange={e => setSearchStudent(e.target.value)}
                autoFocus
              />
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {filteredStudents.slice(0, 20).map(s => (
                  <div key={s.id} onClick={() => startChatWithStudent(s)}
                    style={{ padding: '8px 10px', borderRadius: 8, cursor: 'pointer', transition: 'background 0.2s', fontSize: 12 }}
                    onMouseEnter={e => e.currentTarget.style.background = S.bgHoverActive}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <div style={{ fontWeight: 600, color: S.textPrimary }}>{s.first_name} {s.last_name}</div>
                    <div style={{ color: S.textMuted, fontSize: 11 }}>{s.email}</div>
                  </div>
                ))}
                {filteredStudents.length === 0 && <div style={{ padding: 12, textAlign: 'center', color: S.textMuted, fontSize: 12 }}>No students found</div>}
              </div>
              <button style={{ ...S.actionBtn, width: '100%', marginTop: 6, fontSize: 11, padding: 6 }} onClick={() => setShowNewChat(false)}>Cancel</button>
            </div>
          )}

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: S.textMuted, fontSize: 13 }}>Loading...</div>
            ) : conversations.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: S.textMuted, fontSize: 13 }}>
                No conversations yet.<br />Click &quot;+ New Message&quot; to start.
              </div>
            ) : (
              conversations.map(c => (
                <div key={c.student_id}
                  onClick={() => openThread(c)}
                  style={{
                    padding: '14px 16px', cursor: 'pointer', borderBottom: `1px solid ${S.borderSubtle}`,
                    background: selectedStudent?.id === c.student_id ? 'rgba(29,93,155,0.08)' : 'transparent',
                    borderLeft: selectedStudent?.id === c.student_id ? '3px solid #1D5D9B' : '3px solid transparent',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { if (selectedStudent?.id !== c.student_id) e.currentTarget.style.background = S.bgHoverActive; }}
                  onMouseLeave={e => { if (selectedStudent?.id !== c.student_id) e.currentTarget.style.background = 'transparent'; }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 10, background: c.unread > 0 ? 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' : S.avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.unread > 0 ? 'white' : S.avatarColor, fontSize: 12, fontWeight: 700 }}>{c.student_name?.[0]}</div>
                      <div>
                        <div style={{ fontWeight: c.unread > 0 ? 700 : 600, fontSize: 13, color: S.textPrimary }}>{c.student_name}</div>
                        <div style={{ fontSize: 10, color: S.textMuted }}>{c.student_email}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <span style={{ fontSize: 10, color: S.textFaint }}>{formatTime(c.last_message_at)}</span>
                      {c.unread > 0 && (
                        <span style={{ background: '#1D5D9B', color: 'white', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 8, minWidth: 16, textAlign: 'center' }}>{c.unread}</span>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: c.unread > 0 ? S.textSecondary : S.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginLeft: 40 }}>
                    {c.last_message?.substring(0, 60)}{c.last_message?.length > 60 ? '...' : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedStudent ? (
            <>
              {/* Chat Header */}
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${S.borderSubtle}`, display: 'flex', alignItems: 'center', gap: 12, background: S.bgHover }}>
                <div style={{ width: 36, height: 36, borderRadius: 12, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 14, fontWeight: 700 }}>{selectedStudent.name?.[0]}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: S.textPrimary }}>{selectedStudent.name}</div>
                  <div style={{ fontSize: 11, color: S.textMuted }}>{selectedStudent.email}</div>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', color: S.textMuted, fontSize: 13, padding: 40 }}>
                    No messages yet. Start the conversation below.
                  </div>
                )}
                {messages.map((m: any) => {
                  const isAdmin = m.sender_type === 'admin';
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: isAdmin ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: '70%', padding: '10px 16px', borderRadius: isAdmin ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isAdmin ? 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' : S.bgHover,
                        color: isAdmin ? 'white' : S.textPrimary,
                        border: isAdmin ? 'none' : `1px solid ${S.borderSubtle}`,
                        fontSize: 13, lineHeight: 1.5,
                      }}>
                        <div>{m.content}</div>
                        <div style={{ fontSize: 10, marginTop: 6, opacity: 0.7, textAlign: 'right' }}>
                          {formatTime(m.created_at)}
                          {isAdmin && m.is_read && ' ✓✓'}
                          {isAdmin && !m.is_read && ' ✓'}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '12px 20px', borderTop: `1px solid ${S.borderSubtle}`, display: 'flex', gap: 10, background: S.bgHover }}>
                <input
                  placeholder="Type your message..."
                  style={{ ...S.input, flex: 1, borderRadius: 12, padding: '10px 16px', fontSize: 13 }}
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  disabled={sending}
                />
                <button
                  style={{ ...S.btnPrimary, borderRadius: 12, padding: '10px 20px', fontSize: 13, opacity: sending || !newMsg.trim() ? 0.5 : 1 }}
                  onClick={handleSend}
                  disabled={sending || !newMsg.trim()}>
                  {sending ? '...' : 'Send →'}
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: S.textMuted }}>
              <span style={{ fontSize: 48 }}>💬</span>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Select a conversation</div>
              <div style={{ fontSize: 13 }}>or start a new message to a student</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
