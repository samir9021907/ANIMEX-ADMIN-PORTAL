// Centralized API Service for ANIMEX Animal Health Care Admin Portal
export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'https://animex-backend-tr5q.onrender.com/api';

// Shared localStorage bridge helper
const syncToBridge = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Storage sync error:', e);
  }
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
  } catch (e) {}

  return null;
};

export const createProductApi = async (productData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error creating product:', error);
    return null;
  }
};

export const updateProductApi = async (id: string, productData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating product:', error);
    return null;
  }
};

export const deleteProductApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  } catch (error) {
    console.warn('API error deleting product:', error);
    return null;
  }
};

// ─── DEALERS ──────────────────────────────────────────────────────────────
export const getDealers = async (filters?: { state?: string; district?: string }) => {
  try {
    const params = new URLSearchParams();
    if (filters?.state) params.append('state', filters.state);
    if (filters?.district) params.append('district', filters.district);

    const res = await fetch(`${API_BASE_URL}/dealers?${params.toString()}`, { cache: 'no-store' });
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
  } catch (e) {}

  return null;
};

export const registerDealerApi = async (dealerData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dealerData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error registering dealer:', error);
    return null;
  }
};

export const updateDealerStatusApi = async (id: string, status: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating dealer status:', error);
    return null;
  }
};

export const updateDealerApi = async (id: string, dealerData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dealerData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating dealer:', error);
    return null;
  }
};

export const deleteDealerApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  } catch (error) {
    console.warn('API error deleting dealer:', error);
    return null;
  }
};

// ─── ENQUIRIES ────────────────────────────────────────────────────────────
export const getEnquiries = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries`, { cache: 'no-store' });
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
  } catch (e) {}

  return null;
};

export const updateEnquiryStatusApi = async (id: string, status: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating enquiry status:', error);
    return null;
  }
};

export const deleteEnquiryApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  } catch (error) {
    console.warn('API error deleting enquiry:', error);
    return null;
  }
};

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
  } catch (e) {}

  return null;
};

export const createDiseaseApi = async (diseaseData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/diseases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diseaseData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error creating disease:', error);
    return null;
  }
};

export const updateDiseaseApi = async (id: string, diseaseData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/diseases/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diseaseData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating disease:', error);
    return null;
  }
};

export const deleteDiseaseApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/diseases/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  } catch (error) {
    console.warn('API error deleting disease:', error);
    return null;
  }
};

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
  } catch (e) {}

  return null;
};

export const createBlogApi = async (blogData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/blogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blogData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error creating blog:', error);
    return null;
  }
};

export const updateBlogApi = async (id: string, blogData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/blogs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blogData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error updating blog:', error);
    return null;
  }
};

export const deleteBlogApi = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/blogs/${id}`, {
      method: 'DELETE',
    });
    return await res.json();
  } catch (error) {
    console.warn('API error deleting blog:', error);
    return null;
  }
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
  } catch (e) {}

  return null;
};

// ─── SYNC HELPER FOR DIRECT TAB-TO-TAB BROADCAST ──────────────────────────
export const broadcastLiveUpdate = (key: string, data: any) => {
  syncToBridge(key, data);
};
