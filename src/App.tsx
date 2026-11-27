import React, { useState, useEffect } from 'react';
import { AdminDashboard } from './pages/AdminDashboard';
import { Header } from './components/ui/Header';
import { Footer } from './components/ui/Footer';
import { LanguageProvider } from './context/LanguageContext';
import { Product, Dealer, Enquiry } from './types';
import { PRODUCTS, DEALERS } from './data/seedData';
import {
  getProducts,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  getDealers,
  updateDealerStatusApi,
  getEnquiries,
} from './services/api';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('admin');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Live Data States with Neon Seed Data fallback
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS as any);
  const [dealersList, setDealersList] = useState<Dealer[]>(DEALERS as any);
  const [enquiriesList, setEnquiriesList] = useState<Enquiry[]>([
    { id: 'enq-1', name: 'Karan Rahane', phone: '+91 87998 83858', email: 'karanrahane@gmail.com', message: 'Need bulk price for 100 cans of Cal-Gold 5 Litre', productId: 'prod-1', status: 'PENDING', createdAt: '2026-08-01' },
    { id: 'enq-2', name: 'Sunil Verma', phone: '+91 98980 11223', email: 'sunil@verma.com', message: 'Interested in becoming sole distributor in Karnal area.', status: 'IN_PROGRESS', createdAt: '2026-08-03' }
  ]);

  // Dark Mode Toggle Effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch Live Data from Neon Cloud Backend on Mount
  useEffect(() => {
    getProducts().then(data => {
      if (data && Array.isArray(data) && data.length > 0) {
        setProductsList(data);
      }
    });

    getDealers().then(data => {
      if (data && Array.isArray(data) && data.length > 0) {
        setDealersList(data);
      }
    });

    getEnquiries().then(data => {
      if (data && Array.isArray(data) && data.length > 0) {
        setEnquiriesList(data);
      }
    });
  }, []);

  // Handlers with live Neon API sync
  const handleAddProduct = async (newProd: any) => {
    const created: Product = {
      id: `prod-${Date.now()}`,
      slug: newProd.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      ...newProd
    };
    setProductsList([created, ...productsList]);
    await createProductApi(newProd);
  };

  const handleUpdateProduct = async (id: string, updatedPayload: any) => {
    setProductsList(productsList.map(p => p.id === id ? { ...p, ...updatedPayload } : p));
    await updateProductApi(id, updatedPayload);
  };

  const handleDeleteProduct = async (id: string) => {
    setProductsList(productsList.filter(p => p.id !== id));
    await deleteProductApi(id);
  };

  const handleApproveDealer = async (id: string) => {
    setDealersList(dealersList.map(d => d.id === id ? { ...d, status: 'APPROVED' } : d));
    await updateDealerStatusApi(id, 'APPROVED');
  };

  const handleRejectDealer = async (id: string) => {
    setDealersList(dealersList.map(d => d.id === id ? { ...d, status: 'REJECTED' } : d));
    await updateDealerStatusApi(id, 'REJECTED');
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        <main className="flex-1 w-full">
          <AdminDashboard
            products={productsList}
            dealers={dealersList}
            enquiries={enquiriesList}
            stats={{
              totalProducts: productsList.length,
              totalDealers: dealersList.length,
              pendingDealers: dealersList.filter(d => d.status === 'PENDING').length,
              totalEnquiries: enquiriesList.length,
              pendingEnquiries: enquiriesList.filter(e => e.status === 'PENDING').length,
              totalFarmersServed: '10,000+',
              monthlyGrowthRate: '+24.5%'
            }}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onApproveDealer={handleApproveDealer}
            onRejectDealer={handleRejectDealer}
          />
        </main>

        <Footer setActiveTab={setActiveTab} />
      </div>
    </LanguageProvider>
  );
};

export default App;
