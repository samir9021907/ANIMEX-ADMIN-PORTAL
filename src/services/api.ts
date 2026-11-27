// Centralized API Service for ANIMEX Animal Health Care
export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'https://animex-backend-tr5q.onrender.com/api';

// â”€â”€â”€ PRODUCTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const getProducts = async (filters?: {
  search?: string;
  animal?: string;
  category?: string;
  disease?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
}) => {
  try {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.animal && filters.animal !== 'ALL') params.append('animal', filters.animal);
    if (filters?.category && filters.category !== 'ALL') params.append('category', filters.category);
    if (filters?.disease && filters.disease !== 'ALL') params.append('disease', filters.disease);
    if (filters?.isFeatured) params.append('isFeatured', 'true');
    if (filters?.isBestSeller) params.append('isBestSeller', 'true');

    const res = await fetch(`${API_BASE_URL}/products?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.warn('Backend API unreachable for products, using fallback:', error);
    return null;
  }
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

// â”€â”€â”€ DEALERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const getDealers = async (filters?: { state?: string; district?: string }) => {
  try {
    const params = new URLSearchParams();
    if (filters?.state) params.append('state', filters.state);
    if (filters?.district) params.append('district', filters.district);

    const res = await fetch(`${API_BASE_URL}/dealers?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch dealers');
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.warn('Backend API unreachable for dealers, using fallback:', error);
    return null;
  }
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

// â”€â”€â”€ ENQUIRIES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const getEnquiries = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries`);
    if (!res.ok) throw new Error('Failed to fetch enquiries');
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.warn('Backend API unreachable for enquiries, using fallback:', error);
    return null;
  }
};

export const submitEnquiryApi = async (enquiryData: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryData),
    });
    return await res.json();
  } catch (error) {
    console.warn('API error submitting enquiry:', error);
    return null;
  }
};

// Legacy alias
export const fetchProducts = getProducts;
