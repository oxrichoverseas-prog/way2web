const API = '/api';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

async function request(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as Record<string, string> || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'https:';
  const host = typeof window !== 'undefined' ? window.location.host : 'way2vidyalaya.in';
  const fullUrl = `${protocol}//${host}${API}${endpoint}`;
  const res = await fetch(fullUrl, { ...options, headers });
  const data = await res.json();
  // Don't redirect on 401 for login requests — let the login page handle the error
  if (res.status === 401 && !endpoint.includes('/login')) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }
  return data;
}

// Auth
export const adminApi = {
  login: (email: string, password: string) => request('/auth/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  // Dashboard
  getDashboard: () => request('/admin/dashboard'),

  // Universities
  getUniversities: (page = 1) => request(`/universities?page=${page}&limit=10000`),
  getUniversity: (id: number) => request(`/universities/${id}`),
  createUniversity: (data: any) => request('/universities', { method: 'POST', body: JSON.stringify(data) }),
  updateUniversity: (id: number, data: any) => request(`/universities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  uploadUniversityLogo: async (id: number, file: File) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('logo', file);
    const res = await fetch(`${API}/universities/${id}/logo`, {
      method: 'PUT',
      headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
      body: formData
    });
    return res.json();
  },
  deleteUniversity: (id: number) => request(`/universities/${id}`, { method: 'DELETE' }),

  // Courses
  createCourse: (data: any) => request('/universities/courses', { method: 'POST', body: JSON.stringify(data) }),
  updateCourse: (id: number, data: any) => request(`/universities/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCourse: (id: number) => request(`/universities/courses/${id}`, { method: 'DELETE' }),

  // Applications
  getApplications: (page = 1) => request(`/applications?page=${page}&limit=50`),
  getApplication: (id: number) => request(`/applications/${id}`),
  updateApplicationStatus: (id: number, status: string) => request(`/applications/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Students
  getStudents: (page = 1, search = '') => request(`/admin/students?page=${page}&limit=50${search ? `&search=${search}` : ''}`),
  createStudent: (data: any) => request('/admin/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id: string, data: any) => request(`/admin/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id: string) => request(`/admin/students/${id}`, { method: 'DELETE' }),
  resetStudentPassword: (id: string, password: string) => request(`/admin/students/${id}/reset-password`, { method: 'PUT', body: JSON.stringify({ password }) }),

  // Documents
  getDocuments: () => request('/documents/all'),
  verifyDocument: (id: number, status: string, notes = '') => request(`/documents/${id}/verify`, { method: 'PUT', body: JSON.stringify({ verification_status: status, verification_notes: notes }) }),
  downloadDocument: async (id: number) => {
    const token = getToken();
    const res = await fetch(`${API}/documents/download/${id}`, { headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) } });
    if (!res.ok) throw new Error('Download failed');
    return res.blob();
  },

  // Payments
  getPayments: () => request('/payments/all'),

  // CRM Leads
  getLeads: () => request('/crm/leads'),
  getLeadStats: () => request('/crm/leads/stats'),
  createLead: (data: any) => request('/crm/leads', { method: 'POST', body: JSON.stringify(data) }),
  updateLead: (id: number, data: any) => request(`/crm/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLead: (id: number) => request(`/crm/leads/${id}`, { method: 'DELETE' }),
  addLeadNote: (id: number, note: string) => request(`/crm/leads/${id}/note`, { method: 'POST', body: JSON.stringify({ note }) }),

  // Admin Users
  getAdmins: () => request('/admin/admins'),
  createAdmin: (data: any) => request('/admin/admins', { method: 'POST', body: JSON.stringify(data) }),
  updateAdmin: (id: number, data: any) => request(`/admin/admins/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  resetAdminPassword: (id: string, password: string) => request(`/admin/admins/${id}/reset-password`, { method: 'PUT', body: JSON.stringify({ password }) }),

  // Gallery
  getGallery: (universityId: string) => request(`/universities/${universityId}/gallery`),
  uploadGalleryImages: async (universityId: string, files: File[]) => {
    const token = getToken();
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));
    const res = await fetch(`${API}/universities/${universityId}/gallery`, {
      method: 'POST',
      headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
      body: formData
    });
    return res.json();
  },
  deleteGalleryImage: (universityId: string, imageId: string) => request(`/universities/${universityId}/gallery/${imageId}`, { method: 'DELETE' }),

  // Consultation Bookings
  getConsultations: () => request('/consultations'),
  updateConsultation: (id: number, data: any) => request(`/consultations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteConsultation: (id: number) => request(`/consultations/${id}`, { method: 'DELETE' }),

  // Coupons
  getCoupons: () => request('/coupons'),
  createCoupon: (data: any) => request('/coupons', { method: 'POST', body: JSON.stringify(data) }),
  updateCoupon: (id: number, data: any) => request(`/coupons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCoupon: (id: number) => request(`/coupons/${id}`, { method: 'DELETE' }),

  // Messages
  getConversations: () => request('/messages/admin/conversations'),
  getThread: (studentId: string) => request(`/messages/admin/thread/${studentId}`),
  sendMessage: (studentId: string, content: string, subject?: string) => request('/messages/admin/send', { method: 'POST', body: JSON.stringify({ student_id: studentId, content, subject }) }),
  getUnreadMessageCount: () => request('/messages/admin/unread-count'),
  getStudentsForMessage: () => request('/messages/admin/students'),

  // Agents
  getAgents: (page = 1, status = '') => request(`/admin/agents?page=${page}&limit=1000${status ? `&status=${status}` : ''}`),

  // Notifications
  sendNotification: (data: { user_type: string, user_id?: string, title: string, message: string, type?: string, is_broadcast?: boolean }) => 
    request('/admin/notifications', { method: 'POST', body: JSON.stringify(data) }),
};
