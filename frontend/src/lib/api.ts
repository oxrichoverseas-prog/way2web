const API_BASE = '/api';
const API_HOST = process.env.NODE_ENV === 'production' ? 'https://way2vidyalaya.in' : '';

interface FetchOptions extends RequestInit {
  token?: string;
}

export async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { token, ...fetchOptions } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((fetchOptions.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (!token && storedToken) {
    headers['Authorization'] = `Bearer ${storedToken}`;
  }

  const fullUrl = `${API_HOST}${API_BASE}${endpoint}`;
  
  console.log(`[DEBUG] Fetching: ${fullUrl}`);
  const response = await fetch(fullUrl, {
    ...fetchOptions,
    headers,
  });

  console.log(`[DEBUG] Received status ${response.status} for ${endpoint}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

export const authApi = {
  register: (body: any) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body: any) => apiFetch('/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  getProfile: () => apiFetch('/auth/profile'),
  updateProfile: (body: any) => apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
};

export const universityApi = {
  getAll: (params?: string) => apiFetch(`/universities${params ? `?${params}` : ''}`),
  getFeatured: () => apiFetch('/universities/featured'),
  getCountries: () => apiFetch('/universities/countries'),
  getById: (id: string) => apiFetch(`/universities/${id}`),
};

export const cartApi = {
  get: () => apiFetch('/cart'),
  add: (body: any) => apiFetch('/cart', { method: 'POST', body: JSON.stringify(body) }),
  remove: (id: string) => apiFetch(`/cart/${id}`, { method: 'DELETE' }),
  clear: () => apiFetch('/cart/clear', { method: 'DELETE' }),
};

export const applicationApi = {
  create: (body: any) => apiFetch('/applications', { method: 'POST', body: JSON.stringify(body) }),
  getMyApplications: () => apiFetch('/applications/my'),
  getById: (id: string) => apiFetch(`/applications/${id}`),
  submit: (id: string) => apiFetch(`/applications/${id}/submit`, { method: 'POST' }),
};

export const paymentApi = {
  createRazorpay: (body: any) => apiFetch('/payments/razorpay/create', { method: 'POST', body: JSON.stringify(body) }),
  verifyRazorpay: (body: any) => apiFetch('/payments/razorpay/verify', { method: 'POST', body: JSON.stringify(body) }),
  createStripe: (body: any) => apiFetch('/payments/stripe/create', { method: 'POST', body: JSON.stringify(body) }),
  getHistory: () => apiFetch('/payments/history'),
};

export const documentApi = {
  getMyDocuments: () => apiFetch('/documents/my'),
  delete: (id: string) => apiFetch(`/documents/${id}`, { method: 'DELETE' }),
};
