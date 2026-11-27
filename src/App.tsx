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
  LogOut,
  Lock,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  X,
  AlertCircle
} from 'lucide-react';
import { Product, Dealer, Enquiry } from './types';
import { 
  fetchProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct,
  fetchDealers,
  updateDealerStatus,
  fetchEnquiries 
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

  // Tab & UI State
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'dealers' | 'enquiries'>('overview');

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  // Product Filter & Search
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Product Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    category: 'Calcium Supplements',
    summary: '',
    description: '',
    dosage: '',
    image: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
    targetAnimals: ['COW', 'BUFFALO'] as any[],
  });

  // Success Notification
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Initial Data Fetch
  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const loadAllData = async () => {
    try {
      const [prodsData, dealersData, enqsData] = await Promise.all([
        fetchProducts(),
        fetchDealers(),
        fetchEnquiries()
      ]);
      setProducts(prodsData);
      setDealers(dealersData);
      setEnquiries(enqsData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    setTimeout(() => {
      // Owner Authentication Credentials
      if (
        (loginEmail.trim() === 'admin@animexhealth.com' || loginEmail.trim() === 'owner@animexhealth.com' || loginEmail.trim() === 'admin') &&
        (loginPassword.trim() === 'admin123' || loginPassword.trim() === 'animex2026')
      ) {
        setIsAuthenticated(true);
        localStorage.setItem('animex_admin_auth', 'true');
        showNotification('Welcome! Connected to Neon Cloud Database.');
      } else {
        setLoginError('Invalid Administrator credentials. Please enter correct Email & Password.');
      }
      setLoginLoading(false);
    }, 400);
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('animex_admin_auth');
  };

  // Open Modal (Add / Edit)
  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        sku: product.sku,
        category: product.category,
        summary: product.summary || '',
        description: product.description || '',
        dosage: product.dosage || '',
        image: product.image || '',
        targetAnimals: product.targetAnimals || ['COW'],
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: '',
        sku: `AMX-${Math.floor(100 + Math.random() * 900)}`,
        category: 'Calcium Supplements',
        summary: '',
        description: '',
        dosage: '',
        image: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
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
      await updateProduct(editingProduct.id, formData);
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...formData } : p));
      showNotification(`Product "${formData.title}" updated successfully!`);
    } else {
      const newProduct: any = {
        ...formData,
        id: `prod-${Date.now()}`,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        isFeatured: false,
        isBestSeller: true,
        variants: ['1 Litre', '5 Litre'],
        benefits: ['Improves milk yield', 'Enhances vitality'],
        ingredients: [{ name: 'Active Minerals', quantity: '3500 mg' }],
        diseases: []
      };

      await createProduct(newProduct);
      setProducts(prev => [newProduct, ...prev]);
      showNotification(`New Product "${formData.title}" added to Neon Database!`);
    }

    setIsModalOpen(false);
  };

  // Delete Product
  const handleDeleteProduct = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete product "${title}" from database?`)) {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      showNotification(`Product "${title}" deleted.`);
    }
  };

  // Toggle Dealer Approval
  const handleToggleDealer = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'APPROVED' ? 'REJECTED' : 'APPROVED';
    await updateDealerStatus(id, nextStatus as any);
    setDealers(prev => prev.map(d => d.id === id ? { ...d, status: nextStatus as any } : d));
    showNotification(`Dealer status changed to ${nextStatus}`);
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0B132B] via-[#0F4C81] to-[#03182E] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/85 backdrop-blur-2xl border border-slate-700/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-animex-orange-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-sky-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center mb-8 relative z-10">
            <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-animex-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 mb-3">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              ANIMEX HEALTHCARE
            </h1>
            <p className="text-xs font-semibold text-animex-orange-400 uppercase tracking-widest mt-1">
              Owner & Admin Control Centre
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Private portal for managing veterinary products, dealers & inquiries
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Admin Email / Username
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
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter secret password"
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
              <span>{loginLoading ? 'Verifying...' : 'Secure Admin Login'}</span>
            </button>
          </form>

          <div className="mt-8 pt-5 border-t border-slate-800 text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Connected to Neon Cloud PostgreSQL (animex_animal_health)</span>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD ---
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-semibold border border-emerald-400/30">
          <CheckCircle2 className="w-5 h-5" />
          <span>{notification}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-40 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-animex-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-xl shadow-md">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white text-base tracking-tight">ANIMEX</span>
                <span className="text-[10px] font-bold bg-animex-orange-500/20 text-animex-orange-400 border border-animex-orange-500/30 px-2 py-0.5 rounded-full uppercase">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Animal Health Care Private Limited</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/60 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-300 font-medium">Neon DB: Connected</span>
            </div>

            <a
              href="https://animex-animal-health-care-private-limited.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="hidden md:flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 bg-sky-950/60 border border-sky-800/50 px-3 py-1.5 rounded-xl"
            >
              <span>View Customer Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 px-3 py-1.5 rounded-xl border border-rose-500/30 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* NAVIGATION TABS */}
      <div className="bg-slate-900 border-b border-slate-800 px-6">
        <div className="max-w-7xl mx-auto flex gap-1 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'overview'
                ? 'bg-animex-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Overview & Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'products'
                ? 'bg-animex-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products Management</span>
            <span className="bg-slate-950/60 px-1.5 py-0.5 rounded-md text-[10px]">
              {products.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('dealers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dealers'
                ? 'bg-animex-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Dealer Network</span>
            <span className="bg-slate-950/60 px-1.5 py-0.5 rounded-md text-[10px]">
              {dealers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('enquiries')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'enquiries'
                ? 'bg-animex-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Customer Inquiries</span>
            <span className="bg-slate-950/60 px-1.5 py-0.5 rounded-md text-[10px]">
              {enquiries.length}
            </span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {/* --- TAB 1: OVERVIEW --- */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-white">Operations Dashboard</h2>
              <p className="text-xs text-slate-400 mt-1">Live metrics of veterinary products, network & inquiries</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Products</p>
                  <h3 className="text-2xl font-black text-white mt-1">{products.length}</h3>
                  <p className="text-[11px] text-emerald-400 mt-1">Synced to Neon Cloud</p>
                </div>
                <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dealers Network</p>
                  <h3 className="text-2xl font-black text-white mt-1">{dealers.length}</h3>
                  <p className="text-[11px] text-slate-400 mt-1">All across India</p>
                </div>
                <div className="p-3 bg-animex-orange-500/10 text-animex-orange-400 rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Inquiries</p>
                  <h3 className="text-2xl font-black text-white mt-1">{enquiries.length}</h3>
                  <p className="text-[11px] text-amber-400 mt-1">Farmers & Stockists</p>
                </div>
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <MessageSquare className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Database</p>
                  <h3 className="text-lg font-bold text-emerald-400 mt-1">Neon PostgreSQL</h3>
                  <p className="text-[11px] text-slate-400 mt-1">animex_animal_health</p>
                </div>
                <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
                  <Database className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/60 rounded-3xl p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white">Add a new medicine formulation to catalog</h3>
                  <p className="text-xs text-slate-400 mt-1">Provide SKU, title, category, target animals, dosage and submit directly to database.</p>
                </div>
                <button
                  onClick={() => openModal()}
                  className="px-5 py-2.5 bg-animex-orange-500 hover:bg-animex-orange-600 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product Now</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: PRODUCTS --- */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-white">Formulations & Supplements</h2>
                <p className="text-xs text-slate-400 mt-1">Add, edit, or delete items from the customer catalog</p>
              </div>
              <button
                onClick={() => openModal()}
                className="px-4 py-2.5 bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 hover:to-amber-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products by name or SKU..."
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-animex-orange-500"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-animex-orange-500"
              >
                <option value="ALL">All Categories</option>
                <option value="Calcium Supplements">Calcium Supplements</option>
                <option value="Mineral Mixtures">Mineral Mixtures</option>
                <option value="Liver Tonics">Liver Tonics</option>
                <option value="Rumen & Gut Health">Rumen & Gut Health</option>
                <option value="Uterine & Fertility Boosters">Uterine & Fertility Boosters</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map(p => (
                <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                        {p.sku}
                      </span>
                      <span className="text-[10px] font-bold bg-animex-orange-500/15 text-animex-orange-400 px-2 py-0.5 rounded-full border border-animex-orange-500/30">
                        {p.category}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-sm mt-3 line-clamp-1">{p.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.summary || p.description}</p>
                    
                    {p.dosage && (
                      <p className="text-[11px] text-amber-400/90 mt-2 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                        <strong>Dosage:</strong> {p.dosage}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      Animals: {p.targetAnimals?.join(', ') || 'All'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openModal(p)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                        title="Edit Product"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id, p.title)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB 3: DEALERS --- */}
        {activeTab === 'dealers' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-white">Stockists Network</h2>
              <p className="text-xs text-slate-400 mt-1">Approve or update authorized state/district stockists</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-800/60 text-slate-400 border-b border-slate-800">
                    <th className="p-3.5 font-bold uppercase tracking-wider">Firm Name</th>
                    <th className="p-3.5 font-bold uppercase tracking-wider">Contact</th>
                    <th className="p-3.5 font-bold uppercase tracking-wider">Location</th>
                    <th className="p-3.5 font-bold uppercase tracking-wider">Status</th>
                    <th className="p-3.5 font-bold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {dealers.map(d => (
                    <tr key={d.id} className="hover:bg-slate-800/40">
                      <td className="p-3.5 font-bold text-white">{d.firmName}</td>
                      <td className="p-3.5 text-slate-300">
                        <div>{d.contactName}</div>
                        <div className="text-[10px] text-slate-500">{d.phone}</div>
                      </td>
                      <td className="p-3.5 text-slate-400">{d.district}, {d.state}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        }`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleToggleDealer(d.id, d.status)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                            d.status === 'APPROVED'
                              ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                        >
                          {d.status === 'APPROVED' ? 'Revoke' : 'Approve'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB 4: ENQUIRIES --- */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-white">Farmer Inquiries</h2>
              <p className="text-xs text-slate-400 mt-1">Inquiries received via customer portal</p>
            </div>

            <div className="space-y-3">
              {enquiries.map(enq => (
                <div key={enq.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{enq.name}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md">
                        {enq.createdAt}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      <span>Phone: <strong className="text-slate-300">{enq.phone}</strong></span>
                      {enq.email && <span className="ml-3">Email: <strong className="text-slate-300">{enq.email}</strong></span>}
                    </div>
                    <p className="text-xs text-slate-300 mt-2 bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                      "{enq.message}"
                    </p>
                  </div>

                  <div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      {enq.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* --- ADD / EDIT PRODUCT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? 'Edit Formulation Details' : 'Add New Animal Healthcare Formulation'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CALCIMEX-GOLD"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AMX-CAL-01"
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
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
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Key Summary</label>
                <input
                  type="text"
                  placeholder="Short description of benefits"
                  value={formData.summary}
                  onChange={e => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Dosage Instructions</label>
                <input
                  type="text"
                  placeholder="e.g. Large Animals: 100ml daily, Small: 20ml daily"
                  value={formData.dosage}
                  onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  placeholder="Composition, veterinary indications..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-animex-orange-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-animex-orange-500 to-amber-600 hover:from-animex-orange-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20"
                >
                  {editingProduct ? 'Save Changes' : 'Create & Sync to Neon DB'}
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
