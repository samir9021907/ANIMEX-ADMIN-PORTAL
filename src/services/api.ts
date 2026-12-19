// Centralized API Service for ANIMEX Animal Health Care Admin Portal
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL =
  (import.meta as any).env?.VITE_API_URL ||
  (isLocalHost ? 'http://localhost:5000/api' : 'https://animex-backend-tr5q.onrender.com/api');

export const TOKEN_STORAGE_KEY = 'animex_admin_token';

export const getAuthToken = (): string => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
};

export const setAuthToken = (token: string) => {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {}
};

const authHeaders = (extra?: Record<string, string>): Record<string, string> => {
  const token = getAuthToken();
  return {
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const syncToBridge = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Storage sync error:', e);
  }
};

const requestJson = async (path: string, options: RequestInit = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: authHeaders(options.headers as Record<string, string>),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: json?.message || `Request failed (${res.status})`,
      };
    }
    return json;
  } catch (error: any) {
    console.warn(`API request failed for ${path}:`, error);
    return null;
  }
};

// ─── AUTH & PORTAL ACCESS USERS ───────────────────────────────────────────
export const loginAdminApi = async (identifier: string, password: string) => {
  return requestJson('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });
};

export const fetchCurrentAdminApi = async () => {
  return requestJson('/auth/me', { cache: 'no-store' });
};

export const fetchPortalUsersApi = async () => {
  const res = await requestJson('/auth/users', { cache: 'no-store' });
  return res?.data || null;
};

export const createPortalUserApi = async (payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: string;
  allowedTabs: string[];
}) => {
  return requestJson('/auth/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
};

export const updatePortalUserApi = async (id: string, updates: any) => {
  return requestJson(`/auth/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
};

export const deletePortalUserApi = async (id: string) => {
  return requestJson(`/auth/users/${id}`, { method: 'DELETE' });
};

// ─── PRODUCTS ─────────────────────────────────────────────────────────────
export const getProducts = async (filters?: {
  search?: string;
  animal?: string;
  category?: string;
  disease?: string;
}) => {
  try {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.animal && filters.animal !== 'ALL') params.append('animal', filters.animal);
    if (filters?.category && filters.category !== 'ALL') params.append('category', filters.category);
    if (filters?.disease && filters.disease !== 'ALL') params.append('disease', filters.disease);

    const res = await fetch(`${API_BASE_URL}/products?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data;
      if (Array.isArray(list) && list.length > 0) {
        syncToBridge('animex_live_products', list);
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for products, checking local bridge:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_products');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const createProductApi = (productData: any) =>
  requestJson('/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });

export const updateProductApi = (id: string, productData: any) =>
  requestJson(`/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });

export const deleteProductApi = (id: string) =>
  requestJson(`/products/${id}`, { method: 'DELETE' });

// ─── PRODUCT REVIEWS ──────────────────────────────────────────────────────
export const getReviewsApi = async () => {
  const res = await requestJson('/reviews', { cache: 'no-store' });
  return Array.isArray(res?.data) ? res.data : null;
};

export const updateReviewApi = (id: string, updates: { status?: string; verified?: boolean }) =>
  requestJson(`/reviews/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });

export const deleteReviewApi = (id: string) =>
  requestJson(`/reviews/${id}`, { method: 'DELETE' });

// ─── DEALERS ──────────────────────────────────────────────────────────────
export const getDealers = async (filters?: { state?: string; district?: string }) => {
  try {
    const params = new URLSearchParams();
    if (filters?.state) params.append('state', filters.state);
    if (filters?.district) params.append('district', filters.district);

    const res = await fetch(`${API_BASE_URL}/dealers?${params.toString()}`, {
      cache: 'no-store',
      headers: authHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data;
      if (Array.isArray(list) && list.length > 0) {
        syncToBridge('animex_live_dealers', list);
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for dealers, checking local bridge:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_dealers');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const registerDealerApi = (dealerData: any) =>
  requestJson('/dealers/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dealerData),
  });

export const updateDealerStatusApi = (id: string, status: string) =>
  requestJson(`/dealers/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

export const updateDealerApi = (id: string, dealerData: any) =>
  requestJson(`/dealers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dealerData),
  });

export const deleteDealerApi = (id: string) =>
  requestJson(`/dealers/${id}`, { method: 'DELETE' });

// ─── ENQUIRIES ────────────────────────────────────────────────────────────
export const getEnquiries = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries`, {
      cache: 'no-store',
      headers: authHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data;
      if (Array.isArray(list) && list.length > 0) {
        syncToBridge('animex_live_enquiries', list);
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for enquiries:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_enquiries');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const updateEnquiryStatusApi = (id: string, status: string) =>
  requestJson(`/enquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

export const deleteEnquiryApi = (id: string) =>
  requestJson(`/enquiries/${id}`, { method: 'DELETE' });

// ─── DISEASES ─────────────────────────────────────────────────────────────
export const getDiseases = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/diseases`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data;
      if (Array.isArray(list) && list.length > 0) {
        syncToBridge('animex_live_diseases', list);
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for diseases:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_diseases');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const createDiseaseApi = (diseaseData: any) =>
  requestJson('/diseases', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(diseaseData),
  });

export const updateDiseaseApi = (id: string, diseaseData: any) =>
  requestJson(`/diseases/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(diseaseData),
  });

export const deleteDiseaseApi = (id: string) =>
  requestJson(`/diseases/${id}`, { method: 'DELETE' });

// ─── BLOGS ────────────────────────────────────────────────────────────────
export const getBlogs = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/blogs`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data;
      if (Array.isArray(list) && list.length > 0) {
        syncToBridge('animex_live_blogs', list);
        return list;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for blogs:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_blogs');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const createBlogApi = (blogData: any) =>
  requestJson('/blogs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(blogData),
  });

export const updateBlogApi = (id: string, blogData: any) =>
  requestJson(`/blogs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(blogData),
  });

export const deleteBlogApi = (id: string) =>
  requestJson(`/blogs/${id}`, { method: 'DELETE' });

// ─── COMPANY SETTINGS & QUOTATIONS ────────────────────────────────────────
export const getCompanySettingsApi = async () => {
  const res = await requestJson('/company-details', { cache: 'no-store' });
  if (res?.data) {
    syncToBridge('animex_company_info', res.data);
    return res.data;
  }
  return null;
};

export const updateCompanySettingsApi = (settings: any) =>
  requestJson('/company-details', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });

// ─── CERTIFICATES & REGISTRATIONS ─────────────────────────────────────────
export interface CertificateItem {
  id: string;
  title: string;
  issuedBy: string;
  imageUrl: string;
}

export const getCertificatesApi = async (): Promise<CertificateItem[] | null> => {
  const res = await requestJson('/certificates', { cache: 'no-store' });
  const list = Array.isArray(res) ? res : res?.data;
  if (Array.isArray(list)) {
    syncToBridge('animex_live_certificates', list);
    return list;
  }
  return null;
};

export const createCertificateApi = (certData: { title: string; issuedBy: string; imageUrl?: string }) =>
  requestJson('/certificates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(certData),
  });

export const updateCertificateApi = (id: string, certData: Partial<CertificateItem>) =>
  requestJson(`/certificates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(certData),
  });

export const deleteCertificateApi = (id: string) =>
  requestJson(`/certificates/${id}`, { method: 'DELETE' });

export const getQuotationsApi = async () => {
  const res = await requestJson('/quotations', { cache: 'no-store' });
  return Array.isArray(res?.data) ? res.data : null;
};

export const saveQuotationApi = (quote: any) =>
  requestJson('/quotations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(quote),
  });

export const updateQuotationStatusApi = (id: string, status: string) =>
  requestJson(`/quotations/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

export const deleteQuotationApi = (id: string) =>
  requestJson(`/quotations/${id}`, { method: 'DELETE' });

// ─── WEBSITE CUSTOMER ACCOUNTS (READ-ONLY PORTAL VISIBILITY) ───────────────
export interface CustomerAccountItem {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  district: string;
  role: string;
  avatarUrl?: string;
  createdAt?: string;
}

export const getCustomerUsersApi = async (): Promise<CustomerAccountItem[] | null> => {
  const res = await requestJson('/customer-auth/users', { cache: 'no-store' });
  if (res && res.success !== false && Array.isArray(res.data)) {
    return res.data;
  }
  return null;
};

// ─── WEBSITE ANALYTICS (VIEWS & VISITORS) ──────────────────────────────────
export interface SiteVisitStats {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayDate?: string;
  lastVisitedAt: string | null;
  lastPage?: string;
  source?: string;
}

export const getWebsiteViewsApi = async (fresh = false): Promise<SiteVisitStats | null> => {
  try {
    const query = fresh ? '?fresh=1' : '';
    const res = await fetch(`${API_BASE_URL}/analytics/views${query}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const data = json?.data || json;
      if (data && typeof data.totalViews === 'number') {
        syncToBridge('animex_live_site_views', data);
        return data;
      }
    }
  } catch (error) {
    console.warn('Backend API unreachable for website analytics:', error);
  }

  try {
    const cached = localStorage.getItem('animex_live_site_views');
    if (cached) return JSON.parse(cached);
  } catch {}

  return null;
};

export const broadcastLiveUpdate = (key: string, data: any) => {
  syncToBridge(key, data);
};

export const getBackendHealthApi = async (): Promise<{ dbConnected: boolean; database: string } | null> => {
  try {
    const rootUrl = API_BASE_URL.replace(/\/api\/?$/, '');
    const res = await fetch(`${rootUrl}/health`, { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return null;
};
