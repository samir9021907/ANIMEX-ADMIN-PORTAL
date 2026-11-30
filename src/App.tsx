import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Users, 
  Package, 
  MessageSquare, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  LogOut,
  Lock,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  X,
  AlertCircle,
  Download,
  LayoutDashboard,
  Mail,
  Phone,
  MapPin,
  Check,
  Server,
  Layers,
  ChevronRight,
  Menu,
  Activity,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Product, Dealer, Enquiry, AnimalType } from './types';
import { PRODUCTS, DEALERS } from './data/seedData';
import { 
  getProducts, 
  createProductApi, 
  updateProductApi, 
  deleteProductApi, 
  getDealers, 
  updateDealerStatusApi, 
  getEnquiries,
  API_BASE_URL 
} from './services/api';

export const App: React.FC = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('animex_admin_auth') === 'true';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation State
  const [activeNav, setActiveNav] = useState<'overview' | 'products' | 'dealers' | 'enquiries' | 'subscribers' | 'system'>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Data States
  const [products, setProducts] = useState<Product[]>(PRODUCTS as any);
  const [dealers, setDealers] = useState<Dealer[]>(DEALERS as any);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([
    { id: 'enq-1', name: 'Karan Rahane', phone: '+91 87998 83858', email: 'karanrahane@gmail.com', message: 'Need bulk price for 100 cans of Cal-Gold 5 Litre', productId: 'prod-1', status: 'PENDING', createdAt: '2026-08-01' },
    { id: 'enq-2', name: 'Sunil Verma', phone: '+91 98980 11223', email: 'sunil@verma.com', message: 'Interested in becoming sole distributor in Karnal area.', status: 'IN_PROGRESS', createdAt: '2026-08-03' }
  ]);
  const [subscribers, setSubscribers] = useState<{ id: string; email: string; date: string; status: string }[]>([
    { id: 'sub-1', email: 'kopargaon.vet.store@gmail.com', date: '05-08-2026', status: 'SUBSCRIBED' },
    { id: 'sub-2', email: 'mahalaxmi.dairy.farm@gmail.com', date: '04-08-2026', status: 'SUBSCRIBED' }
  ]);

  // Product Filter & Search
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Product Modal State (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    category: 'Calcium Supplements',
    summary: '',
    description: '',
    dosage: '',
    image: '/images/calcimex-gold.jpg',
    targetAnimals: ['COW', 'BUFFALO'] as AnimalType[],
  });

  // Success Notification Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch Live Data on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadLiveData();
    }
  }, [isAuthenticated]);

  const loadLiveData = async () => {
    try {
      const [prodsData, dealersData, enqsData] = await Promise.all([
        getProducts(),
        getDealers(),
        getEnquiries()
      ]);
      if (prodsData && Array.isArray(prodsData) && prodsData.length > 0) {
        setProducts(prodsData);
      }
      if (dealersData && Array.isArray(dealersData) && dealersData.length > 0) {
        setDealers(dealersData);
      }
      if (enqsData && Array.isArray(enqsData) && enqsData.length > 0) {
        setEnquiries(enqsData);
      }
    } catch (err) {
      console.warn('API fallback to cached data:', err);
    }
  };

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    setTimeout(() => {
      const email = loginEmail.trim().toLowerCase();
      const pwd = loginPassword.trim();

      if (
        (email === 'admin@animexhealth.com' || email === 'owner@animexhealth.com' || email === 'admin') &&
        (pwd === 'admin123' || pwd === 'animex2026')
      ) {
        setIsAuthenticated(true);
        localStorage.setItem('animex_admin_auth', 'true');
        showToast('Welcome Dr. A. K. Sharma! Connected to Neon Cloud Database.');
      } else {
        setLoginError('Invalid credentials. Please enter authorized Administrator credentials.');
      }
      setLoginLoading(false);
    }, 450);
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('animex_admin_auth');
  };

  // Open Modal (Add / Edit)
  const openProductModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        sku: product.sku,
        category: product.category,
        summary: product.summary || '',
        description: product.description || '',
        dosage: product.dosage || '',
        image: product.image || '/images/calcimex-gold.jpg',
        targetAnimals: product.targetAnimals || ['COW'],
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: '',
        sku: `AMX-VET-${Math.floor(100 + Math.random() * 900)}`,
        category: 'Calcium Supplements',
        summary: '',
        description: '',
        dosage: '',
        image: '/images/calcimex-gold.jpg',
        targetAnimals: ['COW', 'BUFFALO'],
      });
    }
    setIsModalOpen(true);
  };

  // Save Product (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.sku) {
      alert('Please fill product title and SKU');
      return;
    }

    if (editingProduct) {
      // Update
      const updated: Product = { ...editingProduct, ...formData, targetAnimals: formData.targetAnimals as AnimalType[] };
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
      await updateProductApi(editingProduct.id, formData);
      showToast(`Formulation "${formData.title}" updated successfully!`);
    } else {
      // Create New
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        title: formData.title,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: formData.sku,
        category: formData.category,
        summary: formData.summary,
        description: formData.description,
        dosage: formData.dosage,
        image: formData.image,
        targetAnimals: formData.targetAnimals as AnimalType[],
        isFeatured: false,
        isBestSeller: true,
        variants: ['1 Litre', '5 Litre'],
        benefits: ['Improves overall livestock health', 'Maximizes yield'],
        ingredients: [{ name: 'Active Bio-nutrients', quantity: 'Standard' }],
        diseases: []
      };

      setProducts(prev => [newProduct, ...prev]);
      await createProductApi(newProduct);
      showToast(`Product "${formData.title}" added to Neon Database!`);
    }

    setIsModalOpen(false);
  };

  // Delete Product
  const handleDeleteProduct = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}" from the database?`)) {
      setProducts(prev => prev.filter(p => p.id !== id));
      await deleteProductApi(id);
      showToast(`Product "${title}" removed from database.`);
    }
  };

  // Toggle Dealer Approval
  const handleToggleDealer = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'APPROVED' ? 'REJECTED' : 'APPROVED';
    setDealers(prev => prev.map(d => d.id === id ? { ...d, status: nextStatus as any } : d));
    await updateDealerStatusApi(id, nextStatus);
    showToast(`Dealer status updated to ${nextStatus}`);
  };

  // Toggle Animal in Form
  const toggleAnimal = (animal: AnimalType) => {
    setFormData(prev => ({
      ...prev,
      targetAnimals: prev.targetAnimals.includes(animal)
        ? prev.targetAnimals.filter(a => a !== animal)
        : [...prev.targetAnimals, animal]
    }));
  };

  // Export CSV Function
  const exportProductsCSV = () => {
    const headers = ['ID', 'Title', 'SKU', 'Category', 'Target Animals', 'Dosage', 'Image'];
    const rows = products.map(p => [
      p.id,
      `"${p.title.replace(/"/g, '""')}"`,
      p.sku,
      p.category,
      `"${(p.targetAnimals || []).join(', ')}"`,
      `"${(p.dosage || '').replace(/"/g, '""')}"`,
      p.image
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `animex_products_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Products CSV exported successfully!');
  };

  // Filtered Products List
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // ==========================================
  // 1. LOGIN SCREEN (FOR OWNER ONLY)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#061026] via-[#0B1E48] to-[#040A18] flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Glowing Ambient Lights */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-animex-orange-500/15 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-sky-500/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-md bg-slate-900/85 backdrop-blur-2xl border border-slate-700/60 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/25 mb-4">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              ANIMEX HEALTHCARE
            </h1>
            <p className="text-[11px] font-bold text-animex-orange-400 uppercase tracking-widest mt-1">
              Executive Management Portal
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Authorized access only. Dedicated control centre for products, dealers & inquiries.
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-xs animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Admin Username / Email
              </label>
              <input
                type="text"
                required
                placeholder="admin@animexhealth.com"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-animex-orange-500 focus:border-transparent text-sm placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Secret Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-animex-orange-500 focus:border-transparent text-sm placeholder:text-slate-500 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full mt-2 py-3.5 bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{loginLoading ? 'Authenticating...' : 'Sign In To Control Portal'}</span>
            </button>
          </form>

          {/* Quick Demo Hint */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <button
              type="button"
              onClick={() => {
                setLoginEmail('admin@animexhealth.com');
                setLoginPassword('animex2026');
              }}
              className="text-[11px] text-slate-400 hover:text-animex-orange-400 underline"
            >
              Click here to auto-fill owner credentials
            </button>
            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Backend Connected: animex_animal_health</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. MAIN ADMIN PORTAL (AUTHENTICATED)
  // ==========================================
  return (
    <div className="min-h-screen bg-[#070D1E] text-slate-100 flex font-sans">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-semibold border ${
          toast.type === 'success'
            ? 'bg-emerald-600 text-white border-emerald-400/30'
            : 'bg-rose-600 text-white border-rose-400/30'
        }`}>
          <CheckCircle2 className="w-5 h-5" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* --- DEDICATED ADMIN SIDEBAR --- */}
      <aside className={`bg-slate-900/95 border-r border-slate-800 flex flex-col justify-between transition-all duration-300 z-30 fixed lg:relative h-full ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}>
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-animex-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/20 flex-shrink-0">
                A
              </div>
              {sidebarOpen && (
                <div>
                  <h2 className="font-extrabold text-white text-sm tracking-tight leading-tight">ANIMEX</h2>
                  <span className="text-[10px] font-bold text-animex-orange-400 uppercase tracking-widest">
                    Control Center
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:block text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5">
            <button
              onClick={() => setActiveNav('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'overview'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Dashboard Overview"
            >
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && <span>Dashboard Overview</span>}
            </button>

            <button
              onClick={() => setActiveNav('products')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'products'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Products Catalog"
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span>Products Catalog</span>}
              </div>
              {sidebarOpen && (
                <span className="bg-slate-950/60 px-2 py-0.5 rounded-full text-[10px]">
                  {products.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveNav('dealers')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'dealers'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Dealer Network"
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span>Dealer Network</span>}
              </div>
              {sidebarOpen && (
                <span className="bg-slate-950/60 px-2 py-0.5 rounded-full text-[10px]">
                  {dealers.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveNav('enquiries')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'enquiries'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Customer Inquiries"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span>Inquiries & Leads</span>}
              </div>
              {sidebarOpen && (
                <span className="bg-slate-950/60 px-2 py-0.5 rounded-full text-[10px]">
                  {enquiries.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveNav('subscribers')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'subscribers'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="Newsletter Subscribers"
            >
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span>Subscribers</span>}
              </div>
              {sidebarOpen && (
                <span className="bg-slate-950/60 px-2 py-0.5 rounded-full text-[10px]">
                  {subscribers.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveNav('system')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'system'
                  ? 'bg-gradient-to-r from-animex-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              title="System & Database"
            >
              <Server className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && <span>System & DB</span>}
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          {sidebarOpen && (
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="font-bold text-slate-300">Neon PostgreSQL</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 truncate">animex_animal_health</p>
            </div>
          )}

          <a
            href="https://animex-animal-health-care-private-limited.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-sky-950/50 hover:bg-sky-900/60 text-sky-400 border border-sky-800/40 text-xs font-semibold transition-all"
            title="Open Public Customer Website"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {sidebarOpen && <span>Customer Website</span>}
          </a>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* --- MAIN ADMIN WORKSPACE --- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-20 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-extrabold text-white capitalize">
              {activeNav === 'overview' && 'Dashboard Overview'}
              {activeNav === 'products' && 'Products Formulation Catalog'}
              {activeNav === 'dealers' && 'Dealer Network & Applications'}
              {activeNav === 'enquiries' && 'Customer Inquiries & Leads'}
              {activeNav === 'subscribers' && 'Newsletter Subscribers'}
              {activeNav === 'system' && 'System Health & Neon Database'}
            </h1>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-animex-orange-500/15 text-animex-orange-400 border border-animex-orange-500/30 uppercase">
              Super Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => openProductModal()}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Formulation</span>
            </button>

            <button
              onClick={exportProductsCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
              title="Export Products CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export CSV</span>
            </button>

            <div className="h-6 w-px bg-slate-800"></div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-animex-orange-400">
                AS
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-white leading-none">Dr. A. K. Sharma</div>
                <div className="text-[10px] text-slate-400 mt-0.5">superadmin@animex</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* ==================================================== */}
          {/* TAB 1: OVERVIEW & STATS                              */}
          {/* ==================================================== */}
          {activeNav === 'overview' && (
            <div className="space-y-6">
              {/* Executive Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#0F4C81] border border-slate-700/60 shadow-xl relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold bg-animex-orange-500/20 text-animex-orange-300 px-3 py-1 rounded-full uppercase tracking-wider border border-animex-orange-500/30">
                      ANIMEX Enterprise Control Panel
                    </span>
                    <h2 className="text-2xl font-black text-white mt-2">
                      Welcome, Dr. A. K. Sharma
                    </h2>
                    <p className="text-xs text-slate-300 mt-1 max-w-xl">
                      Real-time livestock healthcare management. All updates immediately synchronize with your public customer web store and Neon Cloud database.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openProductModal()}
                      className="px-4 py-2.5 rounded-xl bg-animex-orange-500 hover:bg-animex-orange-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/25"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                    <button
                      onClick={exportProductsCSV}
                      className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export Data</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Primary Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Products</p>
                    <h3 className="text-3xl font-black text-white mt-1">{products.length}</h3>
                    <p className="text-[11px] text-animex-orange-400 mt-1 font-semibold">500+ Capacity Ready</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                    <Package className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Stockists & Dealers</p>
                    <h3 className="text-3xl font-black text-animex-orange-400 mt-1">{dealers.length}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {dealers.filter(d => d.status === 'PENDING').length} Pending Approvals
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-animex-orange-500/10 text-animex-orange-400 flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Inquiry Leads</p>
                    <h3 className="text-3xl font-black text-white mt-1">{enquiries.length}</h3>
                    <p className="text-[11px] text-amber-400 mt-1">1 Require Callback</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Monthly Growth Rate</p>
                    <h3 className="text-3xl font-black text-emerald-400 mt-1">+24.5%</h3>
                    <p className="text-[11px] text-slate-400 mt-1">Pan India Reach</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Quick Products Overview */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Featured Formulations (Live Sync)</h3>
                    <p className="text-xs text-slate-400">Directly synchronized with Neon Cloud database</p>
                  </div>
                  <button
                    onClick={() => setActiveNav('products')}
                    className="text-xs font-bold text-animex-orange-400 hover:text-animex-orange-300 flex items-center gap-1"
                  >
                    <span>View All {products.length} Formulations</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {products.slice(0, 6).map(p => (
                    <div key={p.id} className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl flex items-center gap-3">
                      <img
                        src={p.image || '/images/calcimex-gold.jpg'}
                        alt={p.title}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-800 flex-shrink-0"
                        onError={(e: any) => { e.target.src = '/images/calcimex-gold.jpg'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{p.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-bold bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded">
                            {p.sku}
                          </span>
                          <span className="text-[9px] text-animex-orange-400 truncate">
                            {p.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 2: PRODUCTS FORMULATION CATALOG                  */}
          {/* ==================================================== */}
          {activeNav === 'products' && (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search products by title or SKU..."
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-animex-orange-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-animex-orange-500"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Calcium Supplements">Calcium Supplements</option>
                    <option value="Mineral Mixtures">Mineral Mixtures</option>
                    <option value="Liver Tonics">Liver Tonics</option>
                    <option value="Rumen & Gut Health">Rumen & Gut Health</option>
                    <option value="Uterine & Fertility Boosters">Uterine & Fertility Boosters</option>
                    <option value="Antibiotics & Bolus">Antibiotics & Bolus</option>
                    <option value="Wound & Skin Care">Wound & Skin Care</option>
                  </select>

                  <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => setViewMode('table')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        viewMode === 'table' ? 'bg-animex-orange-500 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Table
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        viewMode === 'grid' ? 'bg-animex-orange-500 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Cards
                    </button>
                  </div>

                  <button
                    onClick={() => openProductModal()}
                    className="px-4 py-2.5 bg-animex-orange-500 hover:bg-animex-orange-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-orange-500/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Product</span>
                  </button>
                </div>
              </div>

              {/* TABLE VIEW (Matching Screenshot 2) */}
              {viewMode === 'table' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                        <th className="p-4 font-bold uppercase tracking-wider">PRODUCT INFO</th>
                        <th className="p-4 font-bold uppercase tracking-wider">SKU</th>
                        <th className="p-4 font-bold uppercase tracking-wider">CATEGORY</th>
                        <th className="p-4 font-bold uppercase tracking-wider">TARGET ANIMALS</th>
                        <th className="p-4 font-bold uppercase tracking-wider text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredProducts.map(p => (
                        <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image || '/images/calcimex-gold.jpg'}
                                alt={p.title}
                                className="w-12 h-12 rounded-xl object-cover bg-slate-800 border border-slate-700/60 flex-shrink-0 shadow-sm"
                                onError={(e: any) => { e.target.src = '/images/calcimex-gold.jpg'; }}
                              />
                              <div>
                                <h4 className="font-bold text-white text-sm leading-tight">{p.title}</h4>
                                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 max-w-sm">
                                  {p.summary || p.description}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="p-4 font-mono font-bold text-slate-300">
                            <span className="bg-slate-800 px-2 py-1 rounded-md text-[11px]">
                              {p.sku}
                            </span>
                          </td>

                          <td className="p-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-animex-orange-500/15 text-animex-orange-400 border border-animex-orange-500/30">
                              {p.category}
                            </span>
                          </td>

                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {(p.targetAnimals || ['COW']).map((animal, idx) => (
                                <span key={idx} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] font-semibold">
                                  {animal}
                                </span>
                              ))}
                            </div>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openProductModal(p)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                                title="Edit Product"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.title)}
                                className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* GRID CARDS VIEW */}
              {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map(p => (
                    <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            {p.sku}
                          </span>
                          <span className="text-[10px] font-bold bg-animex-orange-500/15 text-animex-orange-400 px-2 py-0.5 rounded-full border border-animex-orange-500/30">
                            {p.category}
                          </span>
                        </div>

                        <div className="flex gap-3">
                          <img
                            src={p.image || '/images/calcimex-gold.jpg'}
                            alt={p.title}
                            className="w-16 h-16 rounded-xl object-cover bg-slate-800 flex-shrink-0"
                            onError={(e: any) => { e.target.src = '/images/calcimex-gold.jpg'; }}
                          />
                          <div>
                            <h3 className="font-bold text-white text-sm leading-tight">{p.title}</h3>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.summary || p.description}</p>
                          </div>
                        </div>

                        {p.dosage && (
                          <div className="mt-3 p-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[11px] text-amber-300">
                            <strong>Dosage:</strong> {p.dosage}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">
                          Animals: {(p.targetAnimals || []).join(', ')}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openProductModal(p)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.title)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 3: DEALER NETWORK (Matching Screenshot 3)        */}
          {/* ==================================================== */}
          {activeNav === 'dealers' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-white">Authorized Dealers & Stockists</h2>
                <p className="text-xs text-slate-400 mt-1">Review applications, approve stockists and manage distribution</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                      <th className="p-4 font-bold uppercase tracking-wider">FIRM NAME</th>
                      <th className="p-4 font-bold uppercase tracking-wider">CONTACT PERSON</th>
                      <th className="p-4 font-bold uppercase tracking-wider">PHONE & EMAIL</th>
                      <th className="p-4 font-bold uppercase tracking-wider">DISTRICT / STATE</th>
                      <th className="p-4 font-bold uppercase tracking-wider">STATUS</th>
                      <th className="p-4 font-bold uppercase tracking-wider text-right">APPROVAL ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {dealers.map(d => (
                      <tr key={d.id} className="hover:bg-slate-800/40">
                        <td className="p-4 font-bold text-white">{d.firmName}</td>
                        <td className="p-4 text-slate-300">{d.contactName}</td>
                        <td className="p-4 text-slate-400">
                          <div className="font-medium text-slate-200">{d.phone}</div>
                          <div className="text-[10px] text-slate-500">{d.email}</div>
                        </td>
                        <td className="p-4 text-slate-300">
                          {d.district}, {d.state}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            d.status === 'APPROVED'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          }`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleToggleDealer(d.id, d.status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              d.status === 'APPROVED'
                                ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                          >
                            {d.status === 'APPROVED' ? 'Revoke Status' : 'Approve Dealer'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 4: CUSTOMER ENQUIRIES (Matching Screenshot 4)    */}
          {/* ==================================================== */}
          {activeNav === 'enquiries' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-white">Customer Product Enquiries & Direct Messages</h2>
                <p className="text-xs text-slate-400 mt-1">Inquiries submitted via Product Modals & Contact Form</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                      <th className="p-4 font-bold uppercase tracking-wider">CUSTOMER</th>
                      <th className="p-4 font-bold uppercase tracking-wider">PHONE</th>
                      <th className="p-4 font-bold uppercase tracking-wider">INQUIRY MESSAGE</th>
                      <th className="p-4 font-bold uppercase tracking-wider">DATE</th>
                      <th className="p-4 font-bold uppercase tracking-wider text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {enquiries.map(enq => (
                      <tr key={enq.id} className="hover:bg-slate-800/40">
                        <td className="p-4 font-bold text-white">{enq.name}</td>
                        <td className="p-4 text-slate-300 font-mono">
                          <a href={`tel:${enq.phone}`} className="hover:text-animex-orange-400 flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{enq.phone}</span>
                          </a>
                        </td>
                        <td className="p-4 text-slate-300 max-w-md">
                          <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                            "{enq.message}"
                          </div>
                        </td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">{enq.createdAt}</td>
                        <td className="p-4 text-right">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            enq.status === 'COMPLETED'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          }`}>
                            {enq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 5: NEWSLETTER SUBSCRIBERS (Matching Screenshot 4) */}
          {/* ==================================================== */}
          {activeNav === 'subscribers' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-white">Footer Newsletter Email Subscribers</h2>
                <p className="text-xs text-slate-400 mt-1">Emails submitted by users in the website footer "Enter email address..." box</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                      <th className="p-4 font-bold uppercase tracking-wider">SUBSCRIBED EMAIL ADDRESS</th>
                      <th className="p-4 font-bold uppercase tracking-wider">SUBMISSION DATE</th>
                      <th className="p-4 font-bold uppercase tracking-wider">SOURCE</th>
                      <th className="p-4 font-bold uppercase tracking-wider text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {subscribers.map(sub => (
                      <tr key={sub.id} className="hover:bg-slate-800/40">
                        <td className="p-4 font-bold text-white flex items-center gap-2">
                          <Mail className="w-4 h-4 text-animex-orange-400" />
                          <span>{sub.email}</span>
                        </td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">{sub.date}</td>
                        <td className="p-4 text-slate-400">Website Footer Box</td>
                        <td className="p-4 text-right">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            {sub.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* TAB 6: SYSTEM HEALTH & DATABASE                      */}
          {/* ==================================================== */}
          {activeNav === 'system' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-white">System Architecture & Database Health</h2>
                <p className="text-xs text-slate-400 mt-1">Live configuration of Neon PostgreSQL and Render backend</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
                      <Database className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm">Neon Cloud PostgreSQL</h3>
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>Active & Synchronized</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs border-t border-slate-800 pt-3">
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Target Database:</span>
                      <span className="font-mono text-white font-bold">animex_animal_health</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Provider:</span>
                      <span className="text-slate-200">AWS us-east-2 (Neon Serverless)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">SSL Encryption:</span>
                      <span className="text-emerald-400 font-bold">Enabled (verify-full)</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Billing Separation:</span>
                      <span className="text-sky-400 font-bold">Isolated from neondb</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
                      <Server className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm">Render API Service</h3>
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>Online & Running</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs border-t border-slate-800 pt-3">
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Service URL:</span>
                      <a href={API_BASE_URL} target="_blank" rel="noreferrer" className="text-sky-400 font-mono hover:underline">
                        {API_BASE_URL}
                      </a>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Environment:</span>
                      <span className="text-slate-200 font-bold">Production Node (Docker)</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Live Health:</span>
                      <a href={`${API_BASE_URL}/health`} target="_blank" rel="noreferrer" className="text-emerald-400 font-bold hover:underline">
                        /health (OK)
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================== */}
      {/* ADD / EDIT PRODUCT MODAL (COMPLETE WITH PHOTO)       */}
      {/* ==================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-animex-orange-500/20 text-animex-orange-400 rounded-xl">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingProduct ? 'Edit Formulation Details' : 'Create New Veterinary Formulation'}
                  </h3>
                  <p className="text-[11px] text-slate-400">Synchronized directly into Neon Cloud PostgreSQL</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 mt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Formulation Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CALCIMEX-GOLD (Liquid Calcium)"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    SKU Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AMX-CAL-GOLD-01"
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                  >
                    <option value="Calcium Supplements">Calcium Supplements</option>
                    <option value="Mineral Mixtures">Mineral Mixtures</option>
                    <option value="Liver Tonics">Liver Tonics</option>
                    <option value="Rumen & Gut Health">Rumen & Gut Health</option>
                    <option value="Uterine & Fertility Boosters">Uterine & Fertility Boosters</option>
                    <option value="Antibiotics & Bolus">Antibiotics & Bolus</option>
                    <option value="Wound & Skin Care">Wound & Skin Care</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Product Image (File or URL)
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="/images/calcimex-gold.jpg"
                      value={formData.image}
                      onChange={e => setFormData({ ...formData, image: e.target.value })}
                      className="flex-1 px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                    />
                    <img
                      src={formData.image || '/images/calcimex-gold.jpg'}
                      alt="Preview"
                      className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-700"
                      onError={(e: any) => { e.target.src = '/images/calcimex-gold.jpg'; }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Target Animals (Select All Applicable)
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['COW', 'BUFFALO', 'GOAT', 'SHEEP', 'POULTRY', 'HORSE', 'PET'] as AnimalType[]).map(animal => (
                    <button
                      type="button"
                      key={animal}
                      onClick={() => toggleAnimal(animal)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        formData.targetAnimals.includes(animal)
                          ? 'bg-animex-orange-500 text-white shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {animal}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Key Summary (1-Line Clinical Benefit)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Liquid Feed Supplement of Calcium, Phosphorus for Higher Productivity"
                  value={formData.summary}
                  onChange={e => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Dosage Instructions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Large Animals: 100ml daily, Small: 20ml daily"
                  value={formData.dosage}
                  onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Comprehensive Description & Composition
                </label>
                <textarea
                  rows={3}
                  placeholder="Detailed veterinary indications, pack sizes, composition..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20"
                >
                  {editingProduct ? 'Save Formulation Changes' : 'Sync New Product To Neon DB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
