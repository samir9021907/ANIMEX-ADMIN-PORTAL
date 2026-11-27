import { Product, Dealer, Enquiry } from '../types';
import { PRODUCTS, DEALERS } from '../types/seedData';

export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'https://animex-backend-tr5q.onrender.com/api';

// --- PRODUCTS API ---
export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const res = await fetch(`${API_BASE_URL}/products`);
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    return data.data || data;
  } catch (err) {
    console.warn('Backend API unreachable, using local database cache:', err);
    return PRODUCTS as any;
  }
};

export const createProduct = async (product: Partial<Product>): Promise<Product | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) throw new Error('Failed to create product');
    const data = await res.json();
    return data.data || data;
  } catch (err) {
    console.error('Error creating product:', err);
    return null;
  }
};

export const updateProduct = async (id: string, product: Partial<Product>): Promise<Product | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) throw new Error('Failed to update product');
    const data = await res.json();
    return data.data || data;
  } catch (err) {
    console.error('Error updating product:', err);
    return null;
  }
};

export const deleteProduct = async (id: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch (err) {
    console.error('Error deleting product:', err);
    return false;
  }
};

// --- DEALERS API ---
export const fetchDealers = async (): Promise<Dealer[]> => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers`);
    if (!res.ok) throw new Error('Failed to fetch dealers');
    const data = await res.json();
    return data.data || data;
  } catch (err) {
    console.warn('Dealers API fallback:', err);
    return DEALERS as any;
  }
};

export const updateDealerStatus = async (id: string, status: 'APPROVED' | 'REJECTED'): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE_URL}/dealers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.ok;
  } catch (err) {
    console.error('Error updating dealer:', err);
    return false;
  }
};

// --- ENQUIRIES API ---
export const fetchEnquiries = async (): Promise<Enquiry[]> => {
  try {
    const res = await fetch(`${API_BASE_URL}/enquiries`);
    if (!res.ok) throw new Error('Failed to fetch enquiries');
    const data = await res.json();
    return data.data || data;
  } catch (err) {
    console.warn('Enquiries API fallback:', err);
    return [
      { id: 'enq-1', name: 'Ramesh Patel', phone: '+91 98250 12345', email: 'ramesh@gmail.com', message: 'Need bulk quote for 100 cans of Cal-Gold 5 Litre', productId: 'prod-1', status: 'PENDING', createdAt: '2026-11-20' },
      { id: 'enq-2', name: 'Sunil Verma', phone: '+91 98980 11223', email: 'sunil@verma.com', message: 'Interested in becoming sole distributor in Karnal area.', status: 'IN_PROGRESS', createdAt: '2026-11-22' }
    ];
  }
};