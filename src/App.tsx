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
  Sparkles,
  Stethoscope,
  BookOpen,
  Settings,
  HelpCircle,
  Clock,
  Send,
  Building,
  RefreshCw,
  Globe,
  Upload,
  Image as ImageIcon,
  Camera,
  FileText,
  Video,
  Award,
  Sun,
  Moon
} from 'lucide-react';
import { Product, Dealer, Enquiry, AnimalType, Disease, Blog, Quotation, QuotationStatus, PortalAccessUser } from './types';
import { QuotationManager, QuotationPrefillSeed } from './components/QuotationManager';
import { QuotationPreviewModal } from './components/QuotationPreviewModal';
import { PRODUCTS, CATEGORIES, DEALERS, DISEASES, BLOGS, COMPANY_DETAILS, CERTIFICATES } from './data/seedData';
import { 
  loginAdminApi,
  fetchCurrentAdminApi,
  fetchPortalUsersApi,
  createPortalUserApi,
  updatePortalUserApi,
  deletePortalUserApi,
  getAuthToken,
  setAuthToken,
  getProducts, 
  createProductApi, 
  updateProductApi, 
  deleteProductApi,
  getDealers, 
  registerDealerApi,
  updateDealerApi,
  updateDealerStatusApi, 
  deleteDealerApi,
  getEnquiries,
  updateEnquiryStatusApi,
  deleteEnquiryApi,
  getDiseases,
  createDiseaseApi,
  updateDiseaseApi,
  deleteDiseaseApi,
  getBlogs,
  createBlogApi,
  updateBlogApi,
  deleteBlogApi,
  getCompanySettingsApi,
  updateCompanySettingsApi,
  getCertificatesApi,
  createCertificateApi,
  updateCertificateApi,
  deleteCertificateApi,
  CertificateItem,
  getQuotationsApi,
  saveQuotationApi,
  updateQuotationStatusApi,
  deleteQuotationApi,
  getCustomerUsersApi,
  CustomerAccountItem,
  getWebsiteViewsApi,
  getBackendHealthApi,
  SiteVisitStats,
  broadcastLiveUpdate,
  API_BASE_URL 
} from './services/api';

export const App: React.FC = () => {
  // Authentication State & Portal Role Access
  type NavTab = 'overview' | 'about' | 'products' | 'dealers' | 'enquiries' | 'quotations' | 'diseases' | 'blogs' | 'settings' | 'subscribers' | 'system';

  const PORTAL_TAB_OPTIONS: { id: NavTab; label: string }[] = [
    { id: 'overview', label: 'Dashboard Overview' },
    { id: 'about', label: 'About Us & Media' },
    { id: 'products', label: 'Products Catalog' },
    { id: 'diseases', label: 'Disease Solutions' },
    { id: 'dealers', label: 'Stockists & Dealers' },
    { id: 'blogs', label: 'Veterinary Articles' },
    { id: 'enquiries', label: 'Customer Inquiries' },
    { id: 'quotations', label: 'Quotations & PDF' },
    { id: 'subscribers', label: 'Footer Leads & Accounts' },
    { id: 'settings', label: 'Hotline & Portal Access' },
    { id: 'system', label: 'Neon Cloud Database' },
  ];

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('animex_admin_auth') === 'true' && Boolean(getAuthToken());
  });
  const [portalUsers, setPortalUsers] = useState<PortalAccessUser[]>([]);
  const [customerUsers, setCustomerUsers] = useState<CustomerAccountItem[]>([]);
  const [currentPortalSession, setCurrentPortalSession] = useState<{
    name: string;
    role: string;
    isOwner: boolean;
    allowedTabs: string[];
  }>(() => {
    try {
      const saved = localStorage.getItem('animex_portal_session');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: 'Karan & Pratik Rahane', role: 'Owner Enterprise', isOwner: true, allowedTabs: ['ALL'] };
  });
  const [newAccessForm, setNewAccessForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'Sales & Quotation Staff',
    allowedTabs: ['overview', 'products', 'dealers', 'enquiries', 'quotations'] as string[],
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation State (Active Tab)
  const [activeNav, setActiveNav] = useState<NavTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const hasTabAccess = (tab: NavTab): boolean => {
    if (currentPortalSession.isOwner || currentPortalSession.allowedTabs.includes('ALL')) return true;
    return currentPortalSession.allowedTabs.includes(tab);
  };

  const selectNav = (tab: NavTab) => {
    if (!hasTabAccess(tab)) return;
    setActiveNav(tab);
    setMobileSidebarOpen(false);
  };

  // Quotations State (persisted locally in Admin Portal, pre-seeded with Samir Rahane sample quote)
  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    const samirStarterQuote: Quotation = {
      id: 'qtn-samir-rahane-001',
      quotationNo: 'QTN-2026-001',
      date: '2026-12-10',
      validUntil: '2026-12-25',
      referenceNo: 'Direct Customer Quote',
      subject: 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations',
      preparedBy: 'Sales & Institutional Desk',
      dispatchFrom: 'Kopargaon Depot, Maharashtra',
      paymentTerms: '100% Advance via NEFT / RTGS / UPI',
      party: {
        firmName: 'Samir Rahane',
        contactName: 'Samir Rahane',
        phone: '9021590368',
        email: 'rahanesamir5@gmail.com',
        district: 'Ahmednagar',
        state: 'Maharashtra',
        address: 'Bahadurpur, Tal. Kopargaon, Dist. Ahmednagar - 423605',
      },
      items: [
        {
          id: 'qi-samir-1',
          productId: 'prod-1',
          sku: 'AMX-CAL-GOLD-01',
          itemName: 'CALCIMEX-GOLD (Liquid Calcium)',
          packSize: '5 Litre Can',
          hsn: '2309',
          mrp: 750,
          quantity: 10,
          unit: 'Can',
          pricePerUnit: 532,
          discountPercent: 0,
          gstPercent: 0,
          taxAmount: 0,
          amount: 5320,
        },
        {
          id: 'qi-samir-2',
          productId: 'prod-6',
          sku: 'AMX-MLK-DS-06',
          itemName: 'MILKYMEX-DS™ (Chelated Mineral Mixture Powder)',
          packSize: '5 kg Bucket',
          hsn: '2309',
          mrp: 950,
          quantity: 5,
          unit: 'Bucket',
          pricePerUnit: 720,
          discountPercent: 0,
          gstPercent: 0,
          taxAmount: 0,
          amount: 3600,
        },
        {
          id: 'qi-samir-3',
          productId: 'prod-4',
          sku: 'AMX-LIV-04',
          itemName: 'ANIMEX LIV (Herbal Liver Tonic)',
          packSize: '1 Litre Bottle',
          hsn: '2309',
          mrp: 240,
          quantity: 2,
          unit: 'Bottle',
          pricePerUnit: 0,
          discountPercent: 0,
          gstPercent: 0,
          taxAmount: 0,
          amount: 0,
          isFree: true,
        },
      ],
      subTotal: 8920,
      discount: 220,
      discountLabel: 'Special Introductory Discount (Flat)',
      gstTotal: 0,
      freightCharges: 0,
      roundOff: 0,
      totalAmount: 8700,
      amountInWords: 'Eight Thousand Seven Hundred Rupees only',
      deliveryTime: 'Within 2-4 Working Days',
      transportTerms: 'Free Delivery in Kopargaon / Ahmednagar Area',
      notes: 'Special Introductory Scheme: 2 Bottles of ANIMEX LIV (1L) Complimentary on this order.',
      termsAndConditions:
        '1. Quoted dealer rates are valid until the validity date mentioned. 2. Dispatch starts upon order confirmation & advance UPI/NEFT. 3. Goods once sold will not be taken back unless damaged in transit.',
      bankDetails: {
        bankName: 'Indian Overseas Bank',
        accountName: 'ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED',
        accountNo: '083602000001131',
        ifsc: 'IOBA0000836',
        branch: 'Kopargaon, Maharashtra',
        upiId: 'animex@sbi',
      },
      signatoryName: 'Karan Vijay Rahane',
      signatoryDesignation: 'Director — Sales & Supply',
      status: 'SENT',
      createdAt: '2026-12-10',
    };

    try {
      const saved = localStorage.getItem('animex_portal_quotations');
      const v2Seeded = localStorage.getItem('animex_samir_quote_v2_seeded');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (!v2Seeded) {
            const hasStarter = parsed.some((q: Quotation) => q.id === samirStarterQuote.id);
            const nextList = hasStarter
              ? parsed.map((q: Quotation) => (q.id === samirStarterQuote.id ? samirStarterQuote : q))
              : [samirStarterQuote, ...parsed];
            localStorage.setItem('animex_portal_quotations', JSON.stringify(nextList));
            localStorage.setItem('animex_samir_quote_v2_seeded', 'true');
            return nextList;
          }
          return parsed;
        }
      }
      localStorage.setItem('animex_portal_quotations', JSON.stringify([samirStarterQuote]));
      localStorage.setItem('animex_samir_quote_v2_seeded', 'true');
    } catch {}
    return [samirStarterQuote];
  });
  const [selectedPreviewQuotation, setSelectedPreviewQuotation] = useState<Quotation | null>(null);
  const [quotationPrefillSeed, setQuotationPrefillSeed] = useState<QuotationPrefillSeed | null>(null);

  // Core Data States
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_products');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return PRODUCTS as any;
  });

  const [dealers, setDealers] = useState<Dealer[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_dealers');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return DEALERS as any;
  });

  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_enquiries');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return [
      { id: 'enq-1', name: 'Karan Rahane', phone: '+91 87998 83858', email: 'karanrahane@gmail.com', message: 'Need bulk price for 100 cans of Cal-Gold 5 Litre', productId: 'prod-1', status: 'PENDING', createdAt: '2026-08-01' },
      { id: 'enq-2', name: 'Sunil Verma', phone: '+91 98980 11223', email: 'sunil@verma.com', message: 'Interested in becoming sole distributor in Karnal area.', status: 'IN_PROGRESS', createdAt: '2026-08-03' }
    ];
  });

  const [diseases, setDiseases] = useState<Disease[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_diseases');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return DISEASES as any;
  });

  const [blogs, setBlogs] = useState<Blog[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_blogs');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return BLOGS as any;
  });

  const [subscribers, setSubscribers] = useState<{ id: string; email: string; date: string; status: string }[]>(() => {
    const defaults = [
      { id: 'sub-1', email: 'kopargaon.vet.store@gmail.com', date: '05-08-2026', status: 'SUBSCRIBED' },
      { id: 'sub-2', email: 'mahalaxmi.dairy.farm@gmail.com', date: '04-08-2026', status: 'SUBSCRIBED' }
    ];
    try {
      const saved = JSON.parse(localStorage.getItem('animex_newsletter_subscribers') || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        const mapped = saved.map((s: any, idx: number) => ({
          id: s.id || `sub-local-${idx}`,
          email: s.email,
          date: s.date || new Date().toLocaleDateString('en-IN'),
          status: s.status || 'SUBSCRIBED'
        }));
        const seen = new Set(mapped.map((m: any) => m.email?.toLowerCase()));
        return [...mapped, ...defaults.filter(d => !seen.has(d.email.toLowerCase()))];
      }
    } catch (e) {}
    return defaults;
  });

  const [companySettings, setCompanySettings] = useState<{
    name: string;
    cin: string;
    incorporationDate: string;
    roc: string;
    classOfCompany: string;
    activity: string;
    authorisedCapital: string;
    paidUpCapital: string;
    tagline: string;
    tollFree: string;
    phone: string;
    email: string;
    gstin: string;
    signatoryName: string;
    signatoryDesignation: string;
    address: string;
    announcement: string;
    companyVideoUrl: string;
    companyVideoTitle: string;
    companyVideos: {
      id: string;
      title: string;
      caption: string;
      badge: string;
      url: string;
      poster?: string;
    }[];
    socialLinks: {
      googleMapsUrl: string;
      instagram: string;
      facebook: string;
      youtube: string;
    };
    aboutGallery: {
      id: string;
      title: string;
      caption: string;
      badge: string;
      image: string;
    }[];
    directors: { name: string; din: string; designation: string; dateOfAppointment: string }[];
    aboutHeroBadge: string;
    aboutHeroDescription: string;
    aboutHighlights: { label: string; value: string; sub: string }[];
    aboutStoryBadge: string;
    aboutStoryHeading: string;
    aboutStoryPara1: string;
    aboutStoryPara2: string;
    aboutStoryPill1: string;
    aboutStoryPill2: string;
    aboutVision: string;
    aboutMissionPoints: string[];
    aboutQualityBadge: string;
    aboutQualityTitle: string;
    aboutQualitySubtitle: string;
    aboutQualityPillars: { title: string; desc: string }[];
    aboutQualitySteps: { step: string; title: string; desc: string }[];
    aboutGalleryBadge: string;
    aboutGalleryTitle: string;
    aboutGallerySubtitle: string;
    aboutCtaTitle: string;
    aboutCtaSubtitle: string;
  }>(() => {
    const defaults = {
      name: COMPANY_DETAILS.name,
      cin: COMPANY_DETAILS.cin,
      incorporationDate: COMPANY_DETAILS.incorporationDate,
      roc: COMPANY_DETAILS.roc,
      classOfCompany: COMPANY_DETAILS.classOfCompany,
      activity: COMPANY_DETAILS.activity,
      authorisedCapital: COMPANY_DETAILS.authorisedCapital,
      paidUpCapital: COMPANY_DETAILS.paidUpCapital,
      tagline: COMPANY_DETAILS.tagline,
      tollFree: '+91 8999323908',
      phone: '+91 8999323908',
      email: 'animexanimalhealthcare@gmail.com',
      gstin: '',
      signatoryName: 'Karan Vijay Rahane',
      signatoryDesignation: 'Director — Sales & Supply',
      address: '0208/RVN Havaldar Mala, Bahadurpur, Kopargaon Jawalke, Dist. Ahmednagar - 423605, Maharashtra, India',
      announcement: 'GMP & ISO 9001:2015 Veterinary Formulations — Direct Supply Across Maharashtra & Pan-India!',
      companyVideoUrl: '/videos/animex-company-showcase.mp4',
      companyVideoTitle: 'Inside ANIMEX: Quality Labs, Formulations & Farm Walkthroughs',
      companyVideos: [
        {
          id: 'vid-1',
          title: 'Dairy Herd Vitality & CALCIMEX-GOLD Nutrition',
          caption: 'Supporting lactating dairy cows & buffaloes with liquid calcium and bio-available phosphorus.',
          badge: 'Dairy Yield',
          url: '/videos/animex-company-showcase.mp4',
          poster: '/images/calcimex-gold.jpg',
        },
        {
          id: 'vid-2',
          title: 'Liquid Tonic & Hepatic Bio-Assay Verification',
          caption: 'Controlled formulation consistency checks for oral calcium, liver tonics & herbal solutions.',
          badge: 'Quality Lab',
          url: '/videos/liquid-formulation-assay.mp4',
          poster: '/images/gallery/liquid-assay.jpg',
        },
        {
          id: 'vid-3',
          title: 'Microscopic Screening & GMP Batch Control',
          caption: 'Raw material purity screening and chelated mineral ratio verification before bottling.',
          badge: 'GMP Standards',
          url: '/videos/quality-control-lab.mp4',
          poster: '/images/gallery/lab-assay.jpg',
        },
        {
          id: 'vid-4',
          title: 'Pasture Herd Management & Chelated Minerals',
          caption: 'Improving daily milk FAT, SNF, reproductive regularity and immunity with MILKYMEX-DS.',
          badge: 'Farm Advisory',
          url: '/videos/dairy-cow-nutrition.mp4',
          poster: '/images/gallery/dairy-herd.jpg',
        },
        {
          id: 'vid-5',
          title: 'Dairy Barn Metabolic & Post-Calving Care',
          caption: 'Preventing hypocalcemia (Milk Fever) and supporting rapid post-partum lactation recovery.',
          badge: 'Clinical Care',
          url: '/videos/cattle-farm-herd.mp4',
          poster: '/images/gallery/dairy-cattle.jpg',
        },
        {
          id: 'vid-6',
          title: 'Goat & Sheep Rumen Health & Growth Support',
          caption: 'Enhancing appetite, digestion and healthy weight gain across small ruminant farms.',
          badge: 'Goat & Sheep',
          url: '/videos/goat-sheep-health.mp4',
          poster: '/images/gallery/goat-farm.jpg',
        },
      ],
      socialLinks: {
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bahadurpur+Kopargaon+Ahmednagar+Maharashtra+423605',
        instagram: 'https://www.instagram.com/animexanimalhealthcare',
        facebook: 'https://www.facebook.com/animexanimalhealthcare',
        youtube: 'https://www.youtube.com/@animexanimalhealthcare',
      },
      aboutGallery: [
        {
          id: 'gal-1',
          title: 'Flagship Veterinary Formulations — Kopargaon',
          caption: 'Standardized liquid calcium, oral gel, liver tonics & chelated mineral packs.',
          badge: 'Product Line',
          image: '/images/calcimex-gold.jpg',
        },
        {
          id: 'gal-2',
          title: 'Microscopic Screening & GMP Control',
          caption: 'Hygienic ingredient testing and sealed batch-coded veterinary production.',
          badge: 'Manufacturing',
          image: '/images/gallery/manufacturing-lab.jpg',
        },
        {
          id: 'gal-3',
          title: 'Quality Control & Bio-Assay Lab',
          caption: 'Liquid potency, trace mineral chelation, and shelf-stability verification.',
          badge: 'Quality Lab',
          image: '/images/gallery/lab-assay.jpg',
        },
        {
          id: 'gal-4',
          title: 'Maharashtra Dairy Field Advisory',
          caption: 'Direct farm visits & pasture dairy nutrition guidance across Maharashtra.',
          badge: 'Field Support',
          image: '/images/gallery/dairy-herd.jpg',
        },
        {
          id: 'gal-5',
          title: 'High-Yield Herd Nutrition Trials',
          caption: 'Field monitoring for milk FAT, SNF, post-calving strength & conception rates.',
          badge: 'Field Trials',
          image: '/images/gallery/dairy-cattle.jpg',
        },
        {
          id: 'gal-6',
          title: 'Regional Stockist & Cold-Dry Dispatch',
          caption: 'Inventory-checked storage and rapid 2–5 day distributor fulfillment across India.',
          badge: 'Logistics Hub',
          image: '/images/gallery/warehouse-dispatch.jpg',
        },
      ],
      directors: COMPANY_DETAILS.directors,
      aboutHeroBadge: 'ROC Pune Registered • ISO 9001:2015 & GMP Formulations',
      aboutHeroDescription:
        'Headquartered in Kopargaon, Maharashtra, ANIMEX Animal Health Care Private Limited develops high bio-availability veterinary nutritional supplements, chelated mineral mixtures, hepato-protective liver tonics, and herbal uterine restoratives engineered for Indian dairy farms, poultry integrators, goat breeders, and veterinary practitioners.',
      aboutHighlights: [
        { label: 'Incorporation Year', value: '26 May 2026', sub: 'ROC Pune Registered' },
        { label: 'Quality Compliance', value: 'ISO & GMP', sub: 'ISO 9001:2015 Formulations' },
        { label: 'Product Portfolio', value: 'Core Veterinary SKUs', sub: 'Dairy, Goat, Poultry & Herbal' },
        { label: 'Central Dispatch Hub', value: 'Kopargaon', sub: 'Ahilyanagar, Maharashtra' },
      ],
      aboutStoryBadge: 'Our Purpose & Story',
      aboutStoryHeading: 'Empowering Dairy Farmers With Reliable, Research-Backed Animal Nutrition',
      aboutStoryPara1:
        "India's livestock economy depends on healthy dairy animals, resilient goats and sheep, and productive poultry flocks. Post-calving milk fever, mineral deficiencies, liver toxin stress, and seasonal anorexia directly impact rural farm profitability.",
      aboutStoryPara2:
        'Incorporated in Maharashtra under the Ministry of Corporate Affairs (ROC Pune), ANIMEX Animal Health Care Private Limited bridges the gap between clinical veterinary science and practical farm-gate affordability—delivering potent oral calcium gels, liquid vitamin tonics, rumenotorics, and organic chelated mineral mixtures across India.',
      aboutStoryPill1: 'Veterinarian Recommended Formulas',
      aboutStoryPill2: 'Fast Regional & Pan-India Dispatch',
      aboutVision:
        "To become one of India's most trusted veterinary nutrition and herbal animal healthcare companies—recognized by veterinarians, medical stores, and livestock producers for consistent batch quality, transparent pricing, and measurable milk and growth outcomes.",
      aboutMissionPoints: [
        'Formulate high bio-availability calcium, mineral, and herbal supplements that prevent metabolic losses at the farm level.',
        'Build a reliable network of ethical district stockists and agro-vet retail partners with timely supply and technical guidance.',
      ],
      aboutQualityBadge: 'Pharmaceutical Standards',
      aboutQualityTitle: 'Quality, Bio-Availability & Clinical Safety',
      aboutQualitySubtitle:
        'Every ANIMEX formulation follows strict veterinary nutrition standards from ingredient screening to sealed dispatch.',
      aboutQualityPillars: [
        {
          title: 'GMP-Grade Packaging',
          desc: 'Hygienic bottling and sealed packaging lines designed to preserve potency and shelf stability.',
        },
        {
          title: 'Chelated Nutrition',
          desc: 'Amino-acid chelated trace minerals engineered for superior rumen and intestinal absorption.',
        },
        {
          title: 'Residue-Free Actives',
          desc: 'Standardized herbal galactagogues and hepatoprotectives safe for lactating dairy animals.',
        },
        {
          title: 'Batch Traceability',
          desc: 'Clear SKU codes, composition tables, and veterinary dosage guidelines on every pack.',
        },
      ],
      aboutQualitySteps: [
        {
          step: '01',
          title: 'Raw Material & Potency Assay',
          desc: 'Bio-available Calcium, organic chelated trace minerals (Cu, Zn, Mn, Co), probiotics, and standardized herbal extracts (Shatavari, Ashwagandha, Jivanti) are screened before blending.',
        },
        {
          step: '02',
          title: 'Hygienic Batch Formulation & Chelation',
          desc: 'Controlled liquid stabilization, high-density oral gel emulsification, and trace mineral micro-blending ensure uniform active concentration in every pack size.',
        },
        {
          step: '03',
          title: 'Sealed Stability & Field Verification',
          desc: 'Tamper-evident HDPE bottles, single-dose tubes, and moisture-barrier buckets carry batch SKU traceability, clinical dosage tables, and veterinarian-backed field performance.',
        },
      ],
      aboutGalleryBadge: 'Infrastructure & Operations',
      aboutGalleryTitle: 'Office, Quality & Field Gallery',
      aboutGallerySubtitle: 'Representative facility & operations showcase',
      aboutCtaTitle: 'Partner With ANIMEX for Territory Distribution or Dairy Herd Supply',
      aboutCtaSubtitle:
        'Get official wholesale rate cards, promotional leaflets, and priority dispatch directly from our Kopargaon depot.',
    };
    try {
      const saved = localStorage.getItem('animex_company_info');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaults,
          ...parsed,
          socialLinks: { ...defaults.socialLinks, ...(parsed.socialLinks || {}) },
          companyVideos:
            Array.isArray(parsed.companyVideos) && parsed.companyVideos.length > 0
              ? parsed.companyVideos
              : defaults.companyVideos,
          aboutGallery: Array.isArray(parsed.aboutGallery) && parsed.aboutGallery.length > 0 ? parsed.aboutGallery : defaults.aboutGallery,
          directors: Array.isArray(parsed.directors) && parsed.directors.length > 0 ? parsed.directors : defaults.directors,
          aboutHighlights: Array.isArray(parsed.aboutHighlights) && parsed.aboutHighlights.length > 0 ? parsed.aboutHighlights : defaults.aboutHighlights,
          aboutMissionPoints: Array.isArray(parsed.aboutMissionPoints) && parsed.aboutMissionPoints.length > 0 ? parsed.aboutMissionPoints : defaults.aboutMissionPoints,
          aboutQualityPillars: Array.isArray(parsed.aboutQualityPillars) && parsed.aboutQualityPillars.length > 0 ? parsed.aboutQualityPillars : defaults.aboutQualityPillars,
          aboutQualitySteps: Array.isArray(parsed.aboutQualitySteps) && parsed.aboutQualitySteps.length > 0 ? parsed.aboutQualitySteps : defaults.aboutQualitySteps,
        };
      }
    } catch {}
    return defaults;
  });

  const [certificates, setCertificates] = useState<CertificateItem[]>(() => {
    try {
      const cached = localStorage.getItem('animex_live_certificates');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return CERTIFICATES;
  });
  const [certForm, setCertForm] = useState<{ id?: string; title: string; issuedBy: string; imageUrl: string }>({
    title: '',
    issuedBy: '',
    imageUrl: '',
  });
  const [aboutSubTab, setAboutSubTab] = useState<'all' | 'hero' | 'story' | 'directors' | 'quality' | 'media' | 'certificates' | 'social'>('all');
  const [isSavingAbout, setIsSavingAbout] = useState(false);

  // Filter & Search States
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [dealerSearch, setDealerSearch] = useState('');
  const [enquirySearch, setEnquirySearch] = useState('');

  // Modals & Theme States (Default Light Mode cleanly on portal)
  const [portalDarkMode, setPortalDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('animex_portal_theme_mode') === 'dark';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('animex_portal_theme_mode', portalDarkMode ? 'dark' : 'light');
    } catch {}
  }, [portalDarkMode]);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [backendHealth, setBackendHealth] = useState<{ dbConnected: boolean; database: string } | null>(null);
  const [productForm, setProductForm] = useState({
    title: '',
    sku: '',
    category: '',
    subCategory: '',
    summary: '',
    description: '',
    dosage: '',
    mrp: '',
    storageInfo: '',
    image: '',
    images: [] as string[],
    videoUrl: '',
    targetAnimals: ['COW', 'BUFFALO'] as AnimalType[],
    variants: [] as string[],
    variantMrps: {} as Record<string, string>,
    benefits: [''] as string[],
    ingredients: [{ name: '', quantity: '' }] as { name: string; quantity: string }[],
    diseases: [] as string[],
  });
  const [newVariantInput, setNewVariantInput] = useState('');
  const [newAngleUrlInput, setNewAngleUrlInput] = useState('');

  const [isDealerModalOpen, setIsDealerModalOpen] = useState(false);
  const [editingDealer, setEditingDealer] = useState<Dealer | null>(null);
  const [dealerForm, setDealerForm] = useState({
    firmName: '',
    contactName: '',
    phone: '',
    email: '',
    district: '',
    state: 'Maharashtra',
    address: '',
    status: 'APPROVED' as 'PENDING' | 'APPROVED' | 'REJECTED'
  });

  const [isDiseaseModalOpen, setIsDiseaseModalOpen] = useState(false);
  const [editingDisease, setEditingDisease] = useState<Disease | null>(null);
  const [diseaseForm, setDiseaseForm] = useState({
    name: '',
    slug: '',
    category: 'Metabolic & Parturition',
    summary: '',
    symptoms: '',
    targetAnimals: ['COW', 'BUFFALO'] as AnimalType[],
    linkedProductIds: [] as string[],
  });

  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Livestock Nutrition',
    excerpt: '',
    content: '',
    coverImage: ''
  });

  // Image Upload States & Shared Auto-Compressor (~50-80 KB WebP/JPEG to protect DB quota)
  const [productImageMode, setProductImageMode] = useState<'upload' | 'preset' | 'url'>('upload');
  const [blogImageMode, setBlogImageMode] = useState<'upload' | 'preset' | 'url'>('upload');

  const compressUploadImage = (file: File, maxStringBytes = 75 * 1024): Promise<{ dataUrl: string; kb: number }> =>
    new Promise((resolve, reject) => {
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error('Image file too large! Please choose an image under 15MB.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ dataUrl: String(reader.result || ''), kb: Math.round(file.size / 1024) });
            return;
          }

          const tryEncode = (maxDim: number, mime: string, quality: number) => {
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL(mime, quality);
          };

          const supportsWebp = tryEncode(16, 'image/webp', 0.8).startsWith('data:image/webp');
          const mime = supportsWebp ? 'image/webp' : 'image/jpeg';

          let bestUrl = '';
          const dims = [960, 760, 600];
          const qualities = [0.8, 0.68, 0.56, 0.44];
          for (const dim of dims) {
            for (const q of qualities) {
              const candidate = tryEncode(dim, mime, q);
              bestUrl = candidate;
              if (candidate.length <= maxStringBytes) {
                resolve({ dataUrl: candidate, kb: Math.max(1, Math.round(candidate.length / 1024)) });
                return;
              }
            }
          }
          resolve({ dataUrl: bestUrl, kb: Math.max(1, Math.round(bestUrl.length / 1024)) });
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });

  const handleProductImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setProductForm(prev => ({ ...prev, image: dataUrl }));
      showToast(`Product photo compressed to ${kb} KB & ready!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compress product photo.', 'error');
    }
  };

  const handleExtraAngleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setProductForm(prev => ({
        ...prev,
        images: prev.images.includes(dataUrl) ? prev.images : [...prev.images, dataUrl],
      }));
      showToast(`Extra angle image compressed to ${kb} KB & added to gallery!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to add extra angle image.', 'error');
    }
  };

  const handleBlogImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setBlogForm(prev => ({ ...prev, coverImage: dataUrl }));
      showToast(`Article cover photo compressed to ${kb} KB & ready!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compress article photo.', 'error');
    }
  };

  const handleAboutGalleryFile = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setCompanySettings(prev => ({
        ...prev,
        aboutGallery: prev.aboutGallery.map((g, i) => (i === index ? { ...g, image: dataUrl } : g)),
      }));
      showToast(`Gallery photo #${index + 1} compressed to ${kb} KB & ready to save!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compress gallery photo.', 'error');
    }
  };

  const handleVideoPosterFile = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setCompanySettings(prev => ({
        ...prev,
        companyVideos: prev.companyVideos.map((v, i) => (i === index ? { ...v, poster: dataUrl } : v)),
      }));
      showToast(`Video #${index + 1} poster compressed to ${kb} KB!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compress video poster.', 'error');
    }
  };

  const handleCertificateImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressUploadImage(file);
      setCertForm(prev => ({ ...prev, imageUrl: dataUrl }));
      showToast(`Certificate image compressed to ${kb} KB!`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compress certificate image.', 'error');
    }
  };

  const resolvePublicMediaUrl = (rawUrl?: string): string => {
    const u = String(rawUrl || '').trim();
    if (!u) return '';
    if (u.startsWith('/videos/')) {
      return `https://animex-animal-health-care-private-limited.vercel.app${u}`;
    }
    return u;
  };

  const saveFullAboutUs = async () => {
    setIsSavingAbout(true);
    try {
      localStorage.setItem('animex_company_info', JSON.stringify(companySettings));
      broadcastLiveUpdate('animex_company_info', companySettings);
      const res = await updateCompanySettingsApi(companySettings);
      if (res?.status === 401) {
        showToast('Session expired — please Sign Out & Sign In again.', 'error');
        return;
      }
      if (res && res.success !== false) {
        if (res.data) {
          localStorage.setItem('animex_company_info', JSON.stringify(res.data));
          broadcastLiveUpdate('animex_company_info', res.data);
        }
        showToast('Full About Us page saved & synced live to website!');
      } else {
        showToast(res?.message || 'Saved locally, but backend sync failed.', 'error');
      }
    } finally {
      setIsSavingAbout(false);
    }
  };

  const handleSaveCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title.trim() || !certForm.issuedBy.trim()) {
      showToast('Enter Certificate Title and Issuing Authority.', 'error');
      return;
    }
    if (certForm.id) {
      const res = await updateCertificateApi(certForm.id, {
        title: certForm.title.trim(),
        issuedBy: certForm.issuedBy.trim(),
        imageUrl: certForm.imageUrl.trim(),
      });
      if (res?.status === 401) {
        showToast('Session expired — please Sign Out & Sign In again.', 'error');
        return;
      }
      if (res && res.success !== false) {
        const updatedItem = res.data || { id: certForm.id, title: certForm.title.trim(), issuedBy: certForm.issuedBy.trim(), imageUrl: certForm.imageUrl.trim() };
        const nextList = certificates.map(c => (c.id === certForm.id ? updatedItem : c));
        setCertificates(nextList);
        localStorage.setItem('animex_live_certificates', JSON.stringify(nextList));
        broadcastLiveUpdate('animex_live_certificates', nextList);
        setCertForm({ title: '', issuedBy: '', imageUrl: '' });
        showToast('Certificate updated & synced live!');
      } else {
        showToast(res?.message || 'Failed to update certificate.', 'error');
      }
    } else {
      const res = await createCertificateApi({
        title: certForm.title.trim(),
        issuedBy: certForm.issuedBy.trim(),
        imageUrl: certForm.imageUrl.trim() || undefined,
      });
      if (res?.status === 401) {
        showToast('Session expired — please Sign Out & Sign In again.', 'error');
        return;
      }
      if (res && res.success !== false && res.data) {
        const nextList = [...certificates, res.data];
        setCertificates(nextList);
        localStorage.setItem('animex_live_certificates', JSON.stringify(nextList));
        broadcastLiveUpdate('animex_live_certificates', nextList);
        setCertForm({ title: '', issuedBy: '', imageUrl: '' });
        showToast('New certificate added & synced live!');
      } else {
        showToast(res?.message || 'Failed to add certificate.', 'error');
      }
    }
  };

  const handleDeleteCertificate = async (id: string, title: string) => {
    if (!window.confirm(`Remove certificate "${title}" from About Us page?`)) return;
    const res = await deleteCertificateApi(id);
    if (res?.status === 401) {
      showToast('Session expired — please Sign Out & Sign In again.', 'error');
      return;
    }
    if (res && res.success !== false) {
      const nextList = certificates.filter(c => c.id !== id);
      setCertificates(nextList);
      localStorage.setItem('animex_live_certificates', JSON.stringify(nextList));
      broadcastLiveUpdate('animex_live_certificates', nextList);
      if (certForm.id === id) setCertForm({ title: '', issuedBy: '', imageUrl: '' });
      showToast('Certificate removed from website.');
    } else {
      showToast(res?.message || 'Failed to remove certificate.', 'error');
    }
  };

  // Toast & Live Sync System
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dealerErrors, setDealerErrors] = useState<Record<string, string>>({});
  const lastSyncRef = React.useRef<number>(0);

  // Live Main Website Views & Visitors Counter (Top-right corner widget)
  const [siteViews, setSiteViews] = useState<SiteVisitStats>(() => {
    const defaults: SiteVisitStats = {
      totalViews: 0,
      uniqueVisitors: 0,
      todayViews: 0,
      lastVisitedAt: null,
      lastPage: '#/home',
    };
    try {
      const saved = localStorage.getItem('animex_live_site_views');
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch {}
    return defaults;
  });
  const [showViewsPopover, setShowViewsPopover] = useState(false);
  const [isRefreshingViews, setIsRefreshingViews] = useState(false);

  const refreshSiteViews = async (fresh = true) => {
    setIsRefreshingViews(true);
    try {
      const stats = await getWebsiteViewsApi(fresh);
      if (stats) setSiteViews(stats);
    } finally {
      setIsRefreshingViews(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Live DB Fetch on Load + Session Token Validation
  useEffect(() => {
    if (!isAuthenticated) return;

    fetchCurrentAdminApi().then((res) => {
      if (res && res.status === 401) {
        handleLogout();
        return;
      }
      if (res?.data) {
        const nextSession = {
          name: res.data.name,
          role: res.data.role || 'Portal Staff',
          isOwner: Boolean(res.data.isOwner || res.data.allowedTabs?.includes('ALL')),
          allowedTabs: Array.isArray(res.data.allowedTabs) ? res.data.allowedTabs : ['overview'],
        };
        setCurrentPortalSession(nextSession);
        localStorage.setItem('animex_portal_session', JSON.stringify(nextSession));
      }
    });

    loadLiveData(true);

    const onFocus = () => loadLiveData(false);
    window.addEventListener('focus', onFocus);

    const viewsTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        getWebsiteViewsApi(false).then(stats => {
          if (stats) setSiteViews(stats);
        });
      }
    }, 45000);

    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(viewsTimer);
    };
  }, [isAuthenticated]);

  const loadLiveData = async (force = false) => {
    const now = Date.now();
    if (!force && now - lastSyncRef.current < 180000) return;
    lastSyncRef.current = now;
    setIsSyncing(true);
    try {
      const [
        prodsData,
        dealersData,
        enqsData,
        diseasesData,
        blogsData,
        viewsData,
        companyData,
        quotesData,
        customersData,
        usersData,
        healthData,
        certsData,
      ] = await Promise.all([
        getProducts(),
        getDealers(),
        getEnquiries(),
        getDiseases(),
        getBlogs(),
        getWebsiteViewsApi(force),
        getCompanySettingsApi(),
        hasTabAccess('quotations') ? getQuotationsApi() : Promise.resolve(null),
        hasTabAccess('subscribers') || hasTabAccess('overview') ? getCustomerUsersApi() : Promise.resolve(null),
        currentPortalSession.isOwner ? fetchPortalUsersApi() : Promise.resolve(null),
        getBackendHealthApi(),
        getCertificatesApi(),
      ]);
      if (healthData) setBackendHealth(healthData);
      if (viewsData) setSiteViews(viewsData);
      if (Array.isArray(certsData) && certsData.length > 0) setCertificates(certsData);
      if (prodsData && Array.isArray(prodsData) && prodsData.length > 0) setProducts(prodsData);
      if (dealersData && Array.isArray(dealersData) && dealersData.length > 0) setDealers(dealersData);
      if (companyData) {
        setCompanySettings(prev => ({
          ...prev,
          ...companyData,
          socialLinks: { ...prev.socialLinks, ...(companyData.socialLinks || {}) },
          companyVideos:
            Array.isArray(companyData.companyVideos) && companyData.companyVideos.length > 0
              ? companyData.companyVideos
              : prev.companyVideos,
          aboutGallery:
            Array.isArray(companyData.aboutGallery) && companyData.aboutGallery.length > 0
              ? companyData.aboutGallery
              : prev.aboutGallery,
          directors:
            Array.isArray(companyData.directors) && companyData.directors.length > 0
              ? companyData.directors
              : prev.directors,
          aboutHighlights:
            Array.isArray(companyData.aboutHighlights) && companyData.aboutHighlights.length > 0
              ? companyData.aboutHighlights
              : prev.aboutHighlights,
          aboutMissionPoints:
            Array.isArray(companyData.aboutMissionPoints) && companyData.aboutMissionPoints.length > 0
              ? companyData.aboutMissionPoints
              : prev.aboutMissionPoints,
          aboutQualityPillars:
            Array.isArray(companyData.aboutQualityPillars) && companyData.aboutQualityPillars.length > 0
              ? companyData.aboutQualityPillars
              : prev.aboutQualityPillars,
          aboutQualitySteps:
            Array.isArray(companyData.aboutQualitySteps) && companyData.aboutQualitySteps.length > 0
              ? companyData.aboutQualitySteps
              : prev.aboutQualitySteps,
        }));
      }
      if (Array.isArray(quotesData) && quotesData.length > 0) setQuotations(quotesData);
      if (Array.isArray(customersData)) setCustomerUsers(customersData);
      if (Array.isArray(usersData)) setPortalUsers(usersData);
      if (enqsData && Array.isArray(enqsData) && enqsData.length > 0) {
        const realEnquiries = enqsData.filter((e: any) => e.message !== 'FOOTER_NEWSLETTER_SUBSCRIPTION');
        const liveLeads = enqsData
          .filter((e: any) => e.message === 'FOOTER_NEWSLETTER_SUBSCRIPTION' && e.email)
          .map((e: any) => ({
            id: e.id,
            email: e.email,
            date: e.createdAt ? String(e.createdAt).split('T')[0] : new Date().toLocaleDateString('en-IN'),
            status: 'SUBSCRIBED'
          }));

        if (realEnquiries.length > 0) setEnquiries(realEnquiries);
        if (liveLeads.length > 0) {
          const uniqueMap = new Map<string, { id: string; email: string; date: string; status: string }>();
          for (const lead of liveLeads) {
            const key = String(lead.email).trim().toLowerCase();
            if (key && !uniqueMap.has(key)) uniqueMap.set(key, lead);
          }
          const uniqueLiveLeads = Array.from(uniqueMap.values());
          setSubscribers(prev => {
            const seen = new Set(uniqueLiveLeads.map(l => l.email.toLowerCase()));
            return [...uniqueLiveLeads, ...prev.filter(p => !seen.has(p.email.toLowerCase()))];
          });
        }
      }
      if (diseasesData && Array.isArray(diseasesData) && diseasesData.length > 0) setDiseases(diseasesData);
      if (blogsData && Array.isArray(blogsData) && blogsData.length > 0) setBlogs(blogsData);
    } catch (err) {
      console.warn('API sync fallback active:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Real Backend JWT Login Handler (supports Owner & Staff via Email, Username, or Mobile)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await loginAdminApi(loginEmail.trim(), loginPassword.trim());
      if (!res) {
        setLoginError('Cannot reach backend server. Ensure API server is running.');
        return;
      }
      if (!res.success || !res.token || !res.user) {
        setLoginError(res.message || 'Invalid credentials or access disabled. Please contact Portal Administrator.');
        return;
      }

      const user = res.user;
      const sessionObj = {
        name: user.name,
        role: user.role || 'Portal Staff',
        isOwner: Boolean(user.isOwner || user.allowedTabs?.includes('ALL')),
        allowedTabs: Array.isArray(user.allowedTabs) && user.allowedTabs.length > 0 ? user.allowedTabs : ['overview'],
      };

      setAuthToken(res.token);
      setCurrentPortalSession(sessionObj);
      localStorage.setItem('animex_admin_auth', 'true');
      localStorage.setItem('animex_portal_session', JSON.stringify(sessionObj));
      const firstTab = (sessionObj.allowedTabs.includes('ALL')
        ? 'overview'
        : sessionObj.allowedTabs[0] || 'overview') as NavTab;
      setActiveNav(firstTab);
      setIsAuthenticated(true);
      setLoginPassword('');
      showToast(`Welcome ${sessionObj.name} (${sessionObj.role})!`);
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout Handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthToken('');
    localStorage.removeItem('animex_admin_auth');
    localStorage.removeItem('animex_portal_session');
  };

  // Portal Access CRUD (Owner Only - Saved in Backend / Neon DB)
  const handleAddPortalUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccessForm.name.trim() || !newAccessForm.email.trim() || newAccessForm.password.trim().length < 4) {
      showToast('Enter Name, Email/Username, and Password (min 4 chars).', 'error');
      return;
    }
    if (newAccessForm.allowedTabs.length === 0) {
      showToast('Select at least one portal section for access.', 'error');
      return;
    }
    const res = await createPortalUserApi({
      name: newAccessForm.name.trim(),
      email: newAccessForm.email.trim(),
      phone: newAccessForm.phone.trim(),
      password: newAccessForm.password.trim(),
      role: newAccessForm.role.trim() || 'Portal Staff',
      allowedTabs: [...newAccessForm.allowedTabs],
    });
    if (!res || res.success === false || !res.data) {
      showToast(res?.message || 'Could not create portal user in database.', 'error');
      return;
    }
    setPortalUsers(prev => [res.data, ...prev]);
    setNewAccessForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'Sales & Quotation Staff',
      allowedTabs: ['overview', 'products', 'dealers', 'enquiries', 'quotations'],
    });
    showToast(`Portal access granted to ${res.data.name}!`);
  };

  const togglePortalUserTab = async (userId: string, tabId: string) => {
    const target = portalUsers.find(u => u.id === userId);
    if (!target) return;
    const has = target.allowedTabs.includes(tabId);
    const nextTabs = has ? target.allowedTabs.filter(t => t !== tabId) : [...target.allowedTabs, tabId];
    const resolvedTabs = nextTabs.length > 0 ? nextTabs : ['overview'];
    const res = await updatePortalUserApi(userId, { allowedTabs: resolvedTabs });
    if (!res || res.success === false) {
      showToast(res?.message || 'Failed to update permissions.', 'error');
      return;
    }
    setPortalUsers(prev => prev.map(u => (u.id === userId ? { ...u, allowedTabs: resolvedTabs } : u)));
    showToast('Portal section permissions updated!');
  };

  // ==========================================
  // PRODUCT CRUD OPERATIONS
  // ==========================================
  const openProductModal = (prod?: Product) => {
    setNewVariantInput('');
    setNewAngleUrlInput('');
    if (prod) {
      setEditingProduct(prod);
      setProductForm({
        title: prod.title,
        sku: prod.sku,
        category: prod.category,
        subCategory: prod.subCategory || '',
        summary: prod.summary || '',
        description: prod.description || '',
        dosage: prod.dosage || '',
        mrp: prod.mrp || '',
        storageInfo: prod.storageInfo || '',
        image: prod.image || '',
        images: Array.isArray(prod.images) ? [...prod.images] : (prod.image ? [prod.image] : []),
        videoUrl: prod.videoUrl || '',
        targetAnimals: prod.targetAnimals || ['COW'],
        variants: Array.isArray(prod.variants) ? [...prod.variants] : [],
        variantMrps: prod.variantMrps ? { ...prod.variantMrps } : {},
        benefits: Array.isArray(prod.benefits) && prod.benefits.length > 0 ? [...prod.benefits] : [''],
        ingredients: Array.isArray(prod.ingredients) && prod.ingredients.length > 0
          ? prod.ingredients.map(i => ({ name: i.name, quantity: i.quantity }))
          : [{ name: '', quantity: '' }],
        diseases: Array.isArray(prod.diseases) ? [...prod.diseases] : [],
      });
      if (prod.image?.startsWith('/images/')) {
        setProductImageMode('preset');
      } else if (prod.image?.startsWith('http')) {
        setProductImageMode('url');
      } else {
        setProductImageMode('upload');
      }
    } else {
      setEditingProduct(null);
      setProductImageMode('upload');
      setProductForm({
        title: '',
        sku: `AMX-VET-${Math.floor(100 + Math.random() * 900)}`,
        category: '',
        subCategory: '',
        summary: '',
        description: '',
        dosage: '',
        mrp: '',
        storageInfo: '',
        image: '',
        images: [],
        videoUrl: '',
        targetAnimals: ['COW', 'BUFFALO'],
        variants: [],
        variantMrps: {},
        benefits: [''],
        ingredients: [{ name: '', quantity: '' }],
        diseases: [],
      });
    }
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title.trim() || !productForm.sku.trim() || !productForm.category.trim()) {
      showToast('Please fill Product Title, SKU Code, and Category.', 'error');
      return;
    }
    if (!productForm.image.trim()) {
      showToast('Please upload or select a Product Photo before publishing.', 'error');
      return;
    }

    const pendingVariant = newVariantInput.trim();
    const rawVariants = pendingVariant && !productForm.variants.some(v => v.trim() === pendingVariant)
      ? [...productForm.variants, pendingVariant]
      : productForm.variants;
    const cleanedVariants = rawVariants.map(v => v.trim()).filter(Boolean);
    const cleanedBenefits = productForm.benefits.map(b => b.trim()).filter(Boolean);
    const cleanedIngredients = productForm.ingredients
      .map(i => ({ name: i.name.trim(), quantity: i.quantity.trim() }))
      .filter(i => i.name || i.quantity);

    const finalImages = Array.from(
      new Set([productForm.image.trim(), ...productForm.images.map(u => u.trim()).filter(Boolean)])
    );

    const finalPayload = {
      title: productForm.title.trim(),
      sku: productForm.sku.trim(),
      category: productForm.category.trim(),
      subCategory: productForm.subCategory.trim() || undefined,
      summary: productForm.summary.trim(),
      description: productForm.description.trim() || productForm.summary.trim(),
      dosage: productForm.dosage.trim() || 'As directed by Veterinarian.',
      mrp: productForm.mrp.trim() || undefined,
      storageInfo: productForm.storageInfo.trim() || undefined,
      image: productForm.image.trim(),
      images: finalImages,
      videoUrl: productForm.videoUrl.trim() || undefined,
      targetAnimals: productForm.targetAnimals,
      variants: cleanedVariants.length > 0 ? cleanedVariants : ['1 Litre Bottle', '5 Litre Can'],
      variantMrps: productForm.variantMrps,
      benefits: cleanedBenefits.length > 0
        ? cleanedBenefits
        : (productForm.summary.trim() ? [productForm.summary.trim()] : ['Supports livestock health & productivity']),
      ingredients: cleanedIngredients.length > 0
        ? cleanedIngredients
        : [{ name: 'Active Bio-nutrients', quantity: 'Standard' }],
      diseases: productForm.diseases,
    };

    if (editingProduct) {
      const apiRes = await updateProductApi(editingProduct.id, finalPayload);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to update formulation in Neon Database. Please try again.', 'error');
        return;
      }
      const savedProduct: Product = apiRes.data ? apiRes.data : { ...editingProduct, ...finalPayload };
      const nextList = products.map(p => p.id === editingProduct.id ? savedProduct : p);
      setProducts(nextList);
      broadcastLiveUpdate('animex_live_products', nextList);
      showToast(`Formulation "${savedProduct.title}" updated and synced live!`);
    } else {
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        slug: finalPayload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `prod-${Date.now()}`,
        isFeatured: true,
        isBestSeller: true,
        ...finalPayload,
      };
      const apiRes = await createProductApi(newProduct);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to publish formulation to Neon Database. Please try again.', 'error');
        return;
      }
      const savedProduct: Product = apiRes.data ? apiRes.data : newProduct;
      const nextList = [savedProduct, ...products];
      setProducts(nextList);
      broadcastLiveUpdate('animex_live_products', nextList);
      showToast(`Product "${savedProduct.title}" added to Neon Database and Live Website!`);
    }
    setNewVariantInput('');
    setIsProductModalOpen(false);
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete formulation "${title}" from database? This will remove it from the live website.`)) {
      const apiRes = await deleteProductApi(id);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to delete formulation from database. Please try again.', 'error');
        return;
      }
      const nextList = products.filter(p => p.id !== id);
      setProducts(nextList);
      broadcastLiveUpdate('animex_live_products', nextList);
      showToast(`"${title}" deleted from database and website.`, 'error');
    }
  };

  // Toggle Animal in Product Form
  const toggleAnimal = (animal: AnimalType) => {
    setProductForm(prev => ({
      ...prev,
      targetAnimals: prev.targetAnimals.includes(animal)
        ? prev.targetAnimals.filter(a => a !== animal)
        : [...prev.targetAnimals, animal]
    }));
  };

  // Toggle Disease in Product Form
  const toggleProductDisease = (slug: string) => {
    setProductForm(prev => ({
      ...prev,
      diseases: prev.diseases.includes(slug)
        ? prev.diseases.filter(d => d !== slug)
        : [...prev.diseases, slug]
    }));
  };

  // Add Pack Size Variant
  const addVariantChip = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.includes(trimmed) ? prev.variants : [...prev.variants, trimmed]
    }));
  };

  // ==========================================
  // DEALER CRUD OPERATIONS
  // ==========================================
  const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const extractPhoneDigits = (val: string) => {
    let d = val.replace(/\D/g, '');
    if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
    else if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
    return d.slice(0, 10);
  };

  const countAlphaChars = (val: string) => (val.match(/[a-zA-Z\u0900-\u097F]/g) || []).length;

  const openDealerModal = (dealer?: Dealer) => {
    setDealerErrors({});
    if (dealer) {
      setEditingDealer(dealer);
      setDealerForm({
        firmName: dealer.firmName,
        contactName: dealer.contactName,
        phone: extractPhoneDigits(dealer.phone),
        email: dealer.email || '',
        district: dealer.district,
        state: dealer.state || 'Maharashtra',
        address: dealer.address || '',
        status: dealer.status
      });
    } else {
      setEditingDealer(null);
      setDealerForm({
        firmName: '',
        contactName: '',
        phone: '',
        email: '',
        district: '',
        state: 'Maharashtra',
        address: '',
        status: 'APPROVED'
      });
    }
    setIsDealerModalOpen(true);
  };

  const handleSaveDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const digits = extractPhoneDigits(dealerForm.phone);

    if (!dealerForm.firmName.trim() || dealerForm.firmName.trim().length < 3 || countAlphaChars(dealerForm.firmName) < 2) {
      errs.firmName = 'Firm / Store name must contain at least 3 characters.';
    }
    if (!dealerForm.contactName.trim() || dealerForm.contactName.trim().length < 3 || countAlphaChars(dealerForm.contactName) < 3) {
      errs.contactName = 'Contact person name must be letters only (min 3 letters).';
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      errs.phone = 'Enter valid 10-digit mobile number starting with 6-9.';
    }
    if (dealerForm.email.trim() && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(dealerForm.email.trim())) {
      errs.email = 'Enter a valid email address (e.g. store@gmail.com).';
    }
    if (!dealerForm.district.trim() || dealerForm.district.trim().length < 2 || countAlphaChars(dealerForm.district) < 2) {
      errs.district = 'Enter valid District name (letters only, min 2 letters).';
    }
    if (!dealerForm.state.trim()) {
      errs.state = 'Please select a State.';
    }
    if (!dealerForm.address.trim() || dealerForm.address.trim().length < 10) {
      errs.address = 'Enter complete address (min 10 characters).';
    }

    setDealerErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const cleanDealerPayload = {
      firmName: dealerForm.firmName.trim(),
      contactName: dealerForm.contactName.trim(),
      phone: `+91 ${digits}`,
      email: dealerForm.email.trim(),
      district: dealerForm.district.trim(),
      state: dealerForm.state.trim(),
      address: dealerForm.address.trim(),
      status: dealerForm.status,
    };

    if (editingDealer) {
      const apiRes = await updateDealerApi(editingDealer.id, cleanDealerPayload);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to update stockist in Neon Database.', 'error');
        return;
      }
      const savedDealer: Dealer = apiRes.data ? apiRes.data : { ...editingDealer, ...cleanDealerPayload };
      const nextList = dealers.map(d => d.id === editingDealer.id ? savedDealer : d);
      setDealers(nextList);
      broadcastLiveUpdate('animex_live_dealers', nextList);
      showToast(`Dealer "${savedDealer.firmName}" updated in Neon Database!`);
    } else {
      const newDealer: Dealer = {
        id: `dlr-${Date.now()}`,
        ...cleanDealerPayload
      };
      const apiRes = await registerDealerApi(newDealer);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to register stockist in Neon Database.', 'error');
        return;
      }
      const savedDealer: Dealer = apiRes.data ? apiRes.data : newDealer;
      const nextList = [savedDealer, ...dealers];
      setDealers(nextList);
      broadcastLiveUpdate('animex_live_dealers', nextList);
      showToast(`New stockist "${savedDealer.firmName}" saved to Neon DB & Network!`);
    }
    setIsDealerModalOpen(false);
  };

  const handleSetDealerStatus = async (id: string, nextStatus: 'APPROVED' | 'REJECTED') => {
    const apiRes = await updateDealerStatusApi(id, nextStatus);
    if (!apiRes || apiRes.success === false) {
      showToast(apiRes?.message || 'Failed to update dealer status in database.', 'error');
      return;
    }
    const nextList = dealers.map(d => d.id === id ? { ...d, status: nextStatus } : d);
    setDealers(nextList);
    broadcastLiveUpdate('animex_live_dealers', nextList);
    showToast(`Dealer status updated to ${nextStatus}!`);
  };

  const handleDeleteDealer = async (id: string, firmName: string) => {
    if (window.confirm(`Delete dealer "${firmName}" permanently?`)) {
      const apiRes = await deleteDealerApi(id);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to delete dealer from database.', 'error');
        return;
      }
      const nextList = dealers.filter(d => d.id !== id);
      setDealers(nextList);
      broadcastLiveUpdate('animex_live_dealers', nextList);
      showToast(`Dealer "${firmName}" removed from database.`, 'error');
    }
  };

  // ==========================================
  // ENQUIRY CRUD OPERATIONS
  // ==========================================
  const buildEnquiryWhatsAppUrl = (enq: Enquiry) => {
    const digits = enq.phone.replace(/[^0-9]/g, '');
    const waNumber = digits.length === 10 ? `91${digits}` : digits;
    const reqSummary = enq.message ? enq.message.replace(/\s+/g, ' ').trim() : 'your product inquiry';
    const replyText =
      `Hello ${enq.name},\n\n` +
      `Thank you for contacting *ANIMEX Animal Health Care Pvt. Ltd.* regarding:\n` +
      `_${reqSummary}_\n\n` +
      `Our team is happy to share pricing, dealership details, and stock availability. Please let us know your required quantity and city/district.`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(replyText)}`;
  };

  const handleUpdateEnquiryStatus = async (id: string, nextStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    const apiRes = await updateEnquiryStatusApi(id, nextStatus);
    if (!apiRes || apiRes.success === false) {
      showToast(apiRes?.message || 'Failed to update inquiry status in database.', 'error');
      return;
    }
    const nextList = enquiries.map(e => e.id === id ? { ...e, status: nextStatus } : e);
    setEnquiries(nextList);
    broadcastLiveUpdate('animex_live_enquiries', nextList);
    showToast(`Inquiry status updated to ${nextStatus}`);
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (window.confirm('Delete this customer inquiry record?')) {
      const apiRes = await deleteEnquiryApi(id);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to delete inquiry from database.', 'error');
        return;
      }
      const nextList = enquiries.filter(e => e.id !== id);
      setEnquiries(nextList);
      broadcastLiveUpdate('animex_live_enquiries', nextList);
      showToast('Customer enquiry deleted.', 'error');
    }
  };

  // ==========================================
  // QUOTATION PDF CRUD & INQUIRY SHORTCUT
  // ==========================================
  const handleSaveQuotation = async (quote: Quotation, isEdit?: boolean) => {
    setQuotations(prev => {
      const next = [quote, ...prev.filter(q => q.id !== quote.id)];
      try {
        localStorage.setItem('animex_portal_quotations', JSON.stringify(next));
      } catch {}
      return next;
    });
    await saveQuotationApi(quote);
    showToast(isEdit ? `Quotation ${quote.quotationNo} updated & saved!` : `Quotation ${quote.quotationNo} generated & saved!`);
  };

  const handleUpdateQuotationStatus = async (id: string, status: QuotationStatus) => {
    setQuotations(prev => {
      const next = prev.map(q => (q.id === id ? { ...q, status } : q));
      try {
        localStorage.setItem('animex_portal_quotations', JSON.stringify(next));
      } catch {}
      return next;
    });
    await updateQuotationStatusApi(id, status);
    showToast(`Quotation status marked ${status}`);
  };

  const handleDeleteQuotation = async (id: string) => {
    if (!window.confirm('Delete this saved quotation?')) return;
    setQuotations(prev => {
      const next = prev.filter(q => q.id !== id);
      try {
        localStorage.setItem('animex_portal_quotations', JSON.stringify(next));
      } catch {}
      return next;
    });
    await deleteQuotationApi(id);
    showToast('Quotation deleted.', 'error');
  };

  const openQuotationFromEnquiry = (enq: Enquiry) => {
    const packMatch = enq.message?.match(/Pack Size:\s*([^|(]+)/i);
    const prodMatch = enq.message?.match(/Product:\s*([^|(\n]+)/i);
    setQuotationPrefillSeed({
      firmName: enq.name,
      contactName: enq.name,
      phone: enq.phone,
      email: enq.email,
      district: enq.district,
      rawMessage: enq.message,
      productId: enq.productId,
      productTitle: prodMatch ? prodMatch[1].trim() : undefined,
      packSize: packMatch ? packMatch[1].trim() : undefined,
      key: Date.now(),
    });
    selectNav('quotations');
  };

  // ==========================================
  // DISEASE SOLUTIONS CRUD
  // ==========================================
  const openDiseaseModal = (dis?: Disease) => {
    if (dis) {
      setEditingDisease(dis);
      const linkedIds = products
        .filter(p => Array.isArray(p.diseases) && p.diseases.includes(dis.slug))
        .map(p => p.id);
      setDiseaseForm({
        name: dis.name,
        slug: dis.slug,
        category: dis.category,
        summary: dis.summary,
        symptoms: dis.symptoms,
        targetAnimals: dis.targetAnimals,
        linkedProductIds: linkedIds,
      });
    } else {
      setEditingDisease(null);
      setDiseaseForm({
        name: '',
        slug: '',
        category: 'Metabolic & Parturition',
        summary: '',
        symptoms: '',
        targetAnimals: ['COW', 'BUFFALO'],
        linkedProductIds: [],
      });
    }
    setIsDiseaseModalOpen(true);
  };

  const toggleDiseaseAnimal = (animal: AnimalType) => {
    setDiseaseForm(prev => ({
      ...prev,
      targetAnimals: prev.targetAnimals.includes(animal)
        ? prev.targetAnimals.filter(a => a !== animal)
        : [...prev.targetAnimals, animal],
    }));
  };

  const toggleDiseaseProduct = (prodId: string) => {
    setDiseaseForm(prev => ({
      ...prev,
      linkedProductIds: prev.linkedProductIds.includes(prodId)
        ? prev.linkedProductIds.filter(id => id !== prodId)
        : [...prev.linkedProductIds, prodId],
    }));
  };

  const syncProductsForDiseaseSlug = (diseaseSlug: string, linkedIds: string[]) => {
    const nextProducts = products.map(p => {
      const currentDis = Array.isArray(p.diseases) ? p.diseases : [];
      const shouldLink = linkedIds.includes(p.id);
      if (shouldLink && !currentDis.includes(diseaseSlug)) {
        return { ...p, diseases: [...currentDis, diseaseSlug] };
      }
      if (!shouldLink && currentDis.includes(diseaseSlug)) {
        return { ...p, diseases: currentDis.filter(d => d !== diseaseSlug) };
      }
      return p;
    });
    setProducts(nextProducts);
    broadcastLiveUpdate('animex_live_products', nextProducts);
  };

  const handleSaveDisease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diseaseForm.name.trim()) {
      showToast('Please enter Disease Name.', 'error');
      return;
    }

    if (editingDisease) {
      const payload = {
        name: diseaseForm.name.trim(),
        category: diseaseForm.category.trim() || 'Metabolic & Parturition',
        summary: diseaseForm.summary.trim(),
        symptoms: diseaseForm.symptoms.trim(),
        targetAnimals: diseaseForm.targetAnimals.length > 0 ? diseaseForm.targetAnimals : (['COW', 'BUFFALO'] as AnimalType[]),
        linkedProductIds: diseaseForm.linkedProductIds,
      };
      const apiRes = await updateDiseaseApi(editingDisease.id, payload);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to update Disease Solution in database.', 'error');
        return;
      }
      const saved: Disease = apiRes.data ? apiRes.data : { ...editingDisease, ...payload };
      const nextList = diseases.map(d => d.id === editingDisease.id ? saved : d);
      setDiseases(nextList);
      broadcastLiveUpdate('animex_live_diseases', nextList);
      syncProductsForDiseaseSlug(saved.slug, diseaseForm.linkedProductIds);
      showToast(`Disease guide "${saved.name}" updated & linked medicines synced live!`);
    } else {
      const id = `dis-${Date.now()}`;
      const rawSlug = diseaseForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const slug = rawSlug || id;
      const newDisPayload = {
        id,
        name: diseaseForm.name.trim(),
        slug,
        category: diseaseForm.category.trim() || 'Metabolic & Parturition',
        summary: diseaseForm.summary.trim(),
        symptoms: diseaseForm.symptoms.trim(),
        targetAnimals: diseaseForm.targetAnimals.length > 0 ? diseaseForm.targetAnimals : (['COW', 'BUFFALO'] as AnimalType[]),
        linkedProductIds: diseaseForm.linkedProductIds,
      };
      const apiRes = await createDiseaseApi(newDisPayload);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to add Disease Solution to database.', 'error');
        return;
      }
      const saved: Disease = apiRes.data ? apiRes.data : newDisPayload;
      const nextList = [saved, ...diseases];
      setDiseases(nextList);
      broadcastLiveUpdate('animex_live_diseases', nextList);
      syncProductsForDiseaseSlug(saved.slug, diseaseForm.linkedProductIds);
      showToast(`New disease solution "${saved.name}" added to Neon DB & Live Website!`);
    }
    setIsDiseaseModalOpen(false);
  };

  const handleDeleteDisease = async (id: string, name: string) => {
    if (window.confirm(`Delete disease solution guide "${name}" permanently?`)) {
      const target = diseases.find(d => d.id === id);
      const apiRes = await deleteDiseaseApi(id);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to delete disease guide from database.', 'error');
        return;
      }
      const nextList = diseases.filter(d => d.id !== id);
      setDiseases(nextList);
      broadcastLiveUpdate('animex_live_diseases', nextList);
      if (target?.slug) {
        syncProductsForDiseaseSlug(target.slug, []);
      }
      showToast(`Disease guide "${name}" deleted from database.`, 'error');
    }
  };

  // ==========================================
  // BLOGS CRUD
  // ==========================================
  const openBlogModal = (b?: Blog) => {
    if (b) {
      setEditingBlog(b);
      setBlogForm({
        title: b.title,
        category: b.category,
        excerpt: b.excerpt,
        content: b.content,
        coverImage: b.coverImage
      });
    } else {
      setEditingBlog(null);
      setBlogForm({
        title: '',
        category: 'Livestock Nutrition',
        excerpt: '',
        content: '',
        coverImage: ''
      });
    }
    setIsBlogModalOpen(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = blogForm.title.trim();
    if (!cleanTitle) {
      showToast('Please enter Article Title.', 'error');
      return;
    }

    const payload = {
      title: cleanTitle,
      category: blogForm.category.trim() || 'Livestock Nutrition',
      excerpt: blogForm.excerpt.trim(),
      content: blogForm.content.trim() || blogForm.excerpt.trim(),
      coverImage: blogForm.coverImage.trim(),
    };

    if (editingBlog) {
      const apiRes = await updateBlogApi(editingBlog.id, payload);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to update article in Neon Database. Please try again.', 'error');
        return;
      }
      const updated: Blog = apiRes.data ? apiRes.data : { ...editingBlog, ...payload };
      const nextList = blogs.map(b => b.id === editingBlog.id ? updated : b);
      setBlogs(nextList);
      broadcastLiveUpdate('animex_live_blogs', nextList);
      showToast(`Article "${updated.title}" updated and synced live!`);
    } else {
      const newBlog: Blog = {
        id: `blog-${Date.now()}`,
        slug: cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `blog-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...payload,
      };
      const apiRes = await createBlogApi(newBlog);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to publish article to Neon Database. Please try again.', 'error');
        return;
      }
      const savedBlog: Blog = apiRes.data ? apiRes.data : newBlog;
      const nextList = [savedBlog, ...blogs];
      setBlogs(nextList);
      broadcastLiveUpdate('animex_live_blogs', nextList);
      showToast(`New veterinary article "${savedBlog.title}" published to Neon DB & Website!`);
    }
    setIsBlogModalOpen(false);
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (window.confirm(`Delete blog article "${title}" from Neon Database & Website?`)) {
      const apiRes = await deleteBlogApi(id);
      if (!apiRes || apiRes.success === false) {
        showToast(apiRes?.message || 'Failed to delete article from Neon Database.', 'error');
        return;
      }
      const nextList = blogs.filter(b => b.id !== id);
      setBlogs(nextList);
      broadcastLiveUpdate('animex_live_blogs', nextList);
      showToast('Article deleted from Neon Database.', 'error');
    }
  };

  // Shared Export Dataset Builder for CSV & Microsoft Excel (.xlsx)
  const getExportDataset = (type: 'products' | 'dealers' | 'subscribers') => {
    if (type === 'products') {
      return {
        baseName: 'animex-products',
        sheetName: 'Products',
        headers: ['ID', 'Title', 'SKU', 'Category', 'Animals'],
        rows: products.map(p => [p.id, p.title, p.sku, p.category, p.targetAnimals.join('; ')]),
      };
    }
    if (type === 'dealers') {
      return {
        baseName: 'animex-dealers',
        sheetName: 'Dealers',
        headers: ['ID', 'Firm Name', 'Contact Person', 'Phone', 'District', 'State', 'Status'],
        rows: dealers.map(d => [d.id, d.firmName, d.contactName, d.phone, d.district, d.state, d.status]),
      };
    }
    return {
      baseName: 'animex-subscribers',
      sheetName: 'Email Leads',
      headers: ['ID', 'Email', 'Date', 'Status'],
      rows: subscribers.map(s => [s.id, s.email, s.date, s.status]),
    };
  };

  const csvCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const exportCSV = (type: 'products' | 'dealers' | 'subscribers') => {
    const { baseName, headers, rows } = getExportDataset(type);
    const fileName = `${baseName}.csv`;
    const csvContent = [headers.map(csvCell).join(','), ...rows.map(r => r.map(csvCell).join(','))].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`Downloaded ${fileName} successfully!`);
  };

  const handleRemoveSubscriber = async (sub: { id: string; email: string }) => {
    const nextList = subscribers.filter(x => x.id !== sub.id);
    setSubscribers(nextList);
    try {
      localStorage.setItem('animex_newsletter_subscribers', JSON.stringify(nextList));
    } catch {}
    if (!sub.id.startsWith('sub-')) {
      await deleteEnquiryApi(sub.id);
    }
    showToast('Subscriber removed.', 'error');
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase());
    const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchSearch && matchCat;
  });

  // Filtered Dealers (Pending applications always shown at top)
  const filteredDealers = dealers
    .filter(d => {
      return d.firmName.toLowerCase().includes(dealerSearch.toLowerCase()) ||
             d.district.toLowerCase().includes(dealerSearch.toLowerCase()) ||
             d.phone.includes(dealerSearch);
    })
    .sort((a, b) => {
      const rank: Record<string, number> = { PENDING: 0, APPROVED: 1, REJECTED: 2 };
      return (rank[a.status] ?? 3) - (rank[b.status] ?? 3);
    });

  // Filtered Enquiries
  const filteredEnquiries = enquiries.filter(e => {
    return e.name.toLowerCase().includes(enquirySearch.toLowerCase()) ||
           e.phone.includes(enquirySearch) ||
           e.message.toLowerCase().includes(enquirySearch.toLowerCase());
  });

  // ==========================================
  // 1. LOGIN SCREEN (IF NOT AUTHENTICATED)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans ${portalDarkMode ? 'portal-dark-theme bg-[#070D1E] text-slate-100' : 'portal-light-theme bg-slate-50 text-slate-900'}`}>
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-orange-500/15 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-500/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-slate-700/60 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/25 mb-4">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">ANIMEX HEALTHCARE</h1>
            <p className="text-[11px] font-bold text-orange-400 uppercase tracking-widest mt-1">
              Executive Management Portal
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Full control centre for products, stockists, inquiries, articles & database.
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center gap-3 text-rose-300 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Admin Email / Username / Mobile
              </label>
              <input
                type="text"
                name="username"
                autoComplete="username"
                required
                placeholder="Enter admin email or 10-digit mobile"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Secret Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm pr-11"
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
              className="w-full mt-2 py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{loginLoading ? 'Authenticating...' : 'Sign In To Control Portal'}</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Backend Connected: animex_animal_health</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. MAIN ADMIN PORTAL (PERMANENT FIXED SIDEBAR)
  // ==========================================
  return (
    <div id="portal-root-shell" className={`min-h-screen flex font-sans antialiased selection:bg-orange-500 selection:text-white overflow-x-clip ${portalDarkMode ? 'portal-dark-theme bg-[#070D1E] text-slate-100' : 'portal-light-theme bg-slate-50 text-slate-900'}`}>
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-4 left-4 right-4 sm:left-auto sm:top-5 sm:right-5 z-[60] px-4 sm:px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-semibold border max-w-md sm:ml-auto ${
          toast.type === 'success'
            ? 'bg-emerald-600 text-white border-emerald-400/30'
            : 'bg-rose-600 text-white border-rose-400/30'
        }`}>
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="break-words">{toast.message}</span>
        </div>
      )}

      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* --- PERMANENT FIXED SIDEBAR ON DESKTOP / SLIDE-OVER DRAWER ON MOBILE --- */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 h-screen bg-slate-900 border-r border-slate-800 flex flex-col justify-between flex-shrink-0 shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Brand Header */}
          <div className="p-3.5 sm:p-4 border-b border-slate-800/80 flex items-center justify-between gap-3 bg-slate-950/40 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-orange-500/25 flex-shrink-0">
                A
              </div>
              <div className="min-w-0">
                <h2 className="font-extrabold text-white text-sm sm:text-base tracking-tight leading-tight truncate">ANIMEX PORTAL</h2>
                <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {currentPortalSession.role}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Items (Ordered 1:1 with Public Website Flow & Filtered by Portal Access) */}
          <div className="p-2.5 sm:p-3 space-y-1">
            {([
              {
                title: 'Main Operations (Website Order)',
                topPad: false,
                items: [
                  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, chevron: true },
                  { id: 'about', label: 'About Us & Media', icon: Building, count: (companySettings.companyVideos?.length || 0) + (companySettings.aboutGallery?.length || 0), badgeClass: 'text-sky-400' },
                  { id: 'products', label: 'Products Catalog', icon: Package, count: products.length, badgeClass: 'text-orange-400' },
                  { id: 'diseases', label: 'Disease Solutions', icon: Stethoscope, count: diseases.length, badgeClass: 'text-emerald-400' },
                  { id: 'dealers', label: 'Stockists & Dealers', icon: Users, count: dealers.length, badgeClass: 'text-sky-400' },
                  { id: 'blogs', label: 'Veterinary Articles', icon: BookOpen, count: blogs.length, badgeClass: 'text-blue-400' },
                  { id: 'enquiries', label: 'Customer Inquiries', icon: MessageSquare, count: enquiries.length, badgeClass: 'text-amber-400' },
                  { id: 'quotations', label: 'Quotations & PDF', icon: FileText, count: quotations.length, badgeClass: 'text-emerald-400' },
                  { id: 'subscribers', label: 'Footer Leads & Accounts', icon: Mail, count: subscribers.length + customerUsers.length, badgeClass: 'text-purple-400' },
                ],
              },
              {
                title: 'System & Config',
                topPad: true,
                items: [
                  { id: 'settings', label: 'Hotline & Portal Access', icon: Settings, chevron: true },
                  { id: 'system', label: 'Neon Cloud Database', icon: Database, dot: true },
                ],
              },
            ] as {
              title: string;
              topPad: boolean;
              items: {
                id: NavTab;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
                count?: number;
                badgeClass?: string;
                chevron?: boolean;
                dot?: boolean;
              }[];
            }[]).map((group) => {
              const visibleItems = group.items.filter((item) => hasTabAccess(item.id));
              if (visibleItems.length === 0) return null;
              return (
                <React.Fragment key={group.title}>
                  <div className={`${group.topPad ? 'pt-2.5 ' : ''}px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest`}>
                    {group.title}
                  </div>
                  {visibleItems.map((item) => {
                    const IconComp = item.icon;
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => selectNav(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/25'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <IconComp className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {typeof item.count === 'number' && (
                          <span className={`text-[11px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 shrink-0 ${item.badgeClass}`}>
                            {item.count}
                          </span>
                        )}
                        {item.chevron && (
                          <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-600'}`} />
                        )}
                        {item.dot && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer with Live Connection & Logout */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 shrink-0">
          <div className="mb-2.5 px-1 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-[10px] shrink-0">
                KR
              </div>
              <div className="overflow-hidden">
                <p className="text-[11px] font-extrabold text-white truncate">Karan Vijay Rahane</p>
                <p className="text-[9px] text-orange-400 font-semibold">Director (Owner)</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1 border-t border-slate-800/80">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-[10px] shrink-0">
                PR
              </div>
              <div className="overflow-hidden">
                <p className="text-[11px] font-extrabold text-white truncate">Pratik Haridas Rahane</p>
                <p className="text-[9px] text-sky-400 font-semibold">Director (Owner)</p>
              </div>
            </div>

            <div className="pt-0.5 flex items-center justify-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Authorized Directors Active</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800/70 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700/60 text-xs font-bold transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* --- MAIN PORTAL CONTENT AREA --- */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 no-print">
        {/* Executive Topbar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shrink-0 transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden md:inline text-xs font-bold uppercase tracking-wider text-slate-400">Section:</span>
            <span className="text-xs sm:text-sm font-extrabold text-white capitalize bg-slate-800 px-2.5 sm:px-3 py-1 rounded-lg border border-slate-700 truncate">
              {activeNav === 'overview' ? 'Dashboard' : activeNav === 'about' ? 'About Us & Media' : activeNav}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
            {/* Live Public Website Views & Visitors Counter (Instagram-style top-corner pill) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !showViewsPopover;
                  setShowViewsPopover(next);
                  if (next) refreshSiteViews(true);
                }}
                title="Main Website Views & Visitors (Click for details)"
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500/15 via-rose-500/15 to-orange-500/15 border border-rose-500/35 hover:border-rose-400/60 text-rose-100 text-xs font-bold transition-all shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shrink-0"></span>
                <Eye className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <span className="font-black text-white tabular-nums">
                  {siteViews.totalViews.toLocaleString('en-IN')}
                </span>
                <span className="hidden sm:inline text-rose-200/90 font-semibold">Views</span>
                <span className="hidden md:inline text-slate-400">•</span>
                <span className="hidden md:inline font-black text-amber-300 tabular-nums">
                  {siteViews.uniqueVisitors.toLocaleString('en-IN')}
                </span>
                <span className="hidden md:inline text-amber-200/90 font-semibold">Visits</span>
              </button>

              {showViewsPopover && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-rose-400" />
                      <span className="text-xs font-black uppercase tracking-wider text-white">
                        Website Traffic & Views
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowViewsPopover(false)}
                      aria-label="Close website views breakdown"
                      className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                      <div className="text-lg font-black text-white tabular-nums">
                        {siteViews.totalViews.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] font-bold text-rose-300 uppercase">Total Views</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <div className="text-lg font-black text-white tabular-nums">
                        {siteViews.uniqueVisitors.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] font-bold text-amber-300 uppercase">Unique Visits</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <div className="text-lg font-black text-white tabular-nums">
                        {siteViews.todayViews.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300 uppercase">Today</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 space-y-1 bg-slate-950/60 rounded-xl p-2.5 border border-slate-800">
                    <div className="flex justify-between">
                      <span>Last Visit:</span>
                      <span className="text-slate-200 font-semibold">
                        {siteViews.lastVisitedAt
                          ? new Date(siteViews.lastVisitedAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Waiting for first visit'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tracking Scope:</span>
                      <span className="text-emerald-400 font-semibold">Vercel + Custom Domain</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => refreshSiteViews(true)}
                    disabled={isRefreshingViews}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center justify-center gap-1.5 border border-slate-700 transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingViews ? 'animate-spin text-rose-400' : ''}`} />
                    <span>{isRefreshingViews ? 'Updating...' : 'Refresh Live Count'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Direct Link to Live Customer Website */}
            <a
              href="https://animex-animal-health-care-private-limited.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300 hover:bg-blue-500/25 text-xs font-bold transition-all"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Site</span>
              <span className="hidden sm:inline">View Public Website</span>
              <ExternalLink className="w-3 h-3 text-blue-400 hidden sm:inline" />
            </a>

            {/* Live Database Sync Status Indicator */}
            <div className={`hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-medium ${
              backendHealth?.dbConnected
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
            }`}>
              <span className={`w-2 h-2 rounded-full animate-pulse ${
                backendHealth?.dbConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}></span>
              <span>
                {backendHealth
                  ? (backendHealth.dbConnected ? 'PostgreSQL: Connected' : 'Local Store Fallback Active')
                  : 'Checking Backend...'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPortalDarkMode(prev => !prev)}
              title={portalDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700 shrink-0 text-xs font-bold"
            >
              {portalDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              <span className="hidden xl:inline">{portalDarkMode ? 'Light' : 'Dark'}</span>
            </button>

            <button
              onClick={() => loadLiveData(true)}
              title="Refresh Data from Neon Cloud DB"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700 shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-orange-400' : ''}`} />
            </button>
          </div>
        </header>

        {/* Dynamic Section Render */}
        <main className="p-4 sm:p-6 md:p-8 space-y-6">

          {/* ========================================================= */}
          {/* TAB 1: OVERVIEW & KEY PERFORMANCE METRICS                 */}
          {/* ========================================================= */}
          {activeNav === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/60 shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>ANIMEX Enterprise Administration</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                    Welcome to ANIMEX Control Panel
                  </h1>
                  <p className="text-xs md:text-sm text-slate-400 max-w-2xl mt-1.5">
                    Live control for veterinary medicine formulations, distributor networks, customer callbacks, and medical research blogs.
                  </p>
                </div>
              </div>

              {/* Real Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <button
                  type="button"
                  onClick={() => selectNav('products')}
                  className="text-left w-full p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/40 cursor-pointer shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Formulations</span>
                    <Package className="w-5 h-5 text-orange-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{products.length}</div>
                  <p className="text-[11px] text-emerald-400 font-semibold mt-1">Live in Neon Database</p>
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('dealers')}
                  className="text-left w-full p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/40 cursor-pointer shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Authorized Stockists</span>
                    <Users className="w-5 h-5 text-sky-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{dealers.length}</div>
                  <p className="text-[11px] font-semibold mt-1">
                    <span className="text-slate-400">{dealers.filter(d => d.status === 'APPROVED').length} Approved</span>
                    {dealers.filter(d => d.status === 'PENDING').length > 0 && (
                      <span className="text-amber-400 ml-2 font-bold">
                        • {dealers.filter(d => d.status === 'PENDING').length} Pending Approval
                      </span>
                    )}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('enquiries')}
                  className="text-left w-full p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 cursor-pointer shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Product Enquiries</span>
                    <MessageSquare className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{enquiries.length}</div>
                  <p className="text-[11px] text-amber-400 font-semibold mt-1">
                    {enquiries.filter(e => e.status === 'PENDING').length} Pending Follow-ups
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('diseases')}
                  className="text-left w-full p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 cursor-pointer shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Healthcare Guides</span>
                    <Stethoscope className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{diseases.length}</div>
                  <p className="text-[11px] text-emerald-400 font-semibold mt-1">Veterinary Solutions Active</p>
                </button>
              </div>

              {/* Quick Action Hub */}
              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 mb-4">
                  Quick Management Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {hasTabAccess('quotations') && (
                    <button
                      onClick={() => selectNav('quotations')}
                      className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 hover:border-amber-500/50 text-left transition-all group"
                    >
                      <FileText className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-extrabold text-white">Create Quotation PDF</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Branded A4 estimate with logo</p>
                    </button>
                  )}

                  {hasTabAccess('products') && (
                    <button
                      onClick={() => openProductModal()}
                      className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 hover:border-orange-500/50 text-left transition-all group"
                    >
                      <Plus className="w-5 h-5 text-orange-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-extrabold text-white">Add New Product</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Publish new supplement formulation</p>
                    </button>
                  )}

                  {hasTabAccess('dealers') && (
                    <button
                      onClick={() => openDealerModal()}
                      className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 hover:border-sky-500/50 text-left transition-all group"
                    >
                      <Users className="w-5 h-5 text-sky-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-extrabold text-white">Add New Stockist</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Register approved medical store</p>
                    </button>
                  )}

                  {hasTabAccess('diseases') && (
                    <button
                      onClick={() => openDiseaseModal()}
                      className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/50 text-left transition-all group"
                    >
                      <Stethoscope className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-extrabold text-white">Add Disease Solution</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">New symptoms & cure guide</p>
                    </button>
                  )}

                  {hasTabAccess('blogs') && (
                    <button
                      onClick={() => openBlogModal()}
                      className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 hover:border-purple-500/50 text-left transition-all group"
                    >
                      <BookOpen className="w-5 h-5 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-extrabold text-white">Publish New Article</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Livestock research advice</p>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: PRODUCTS FORMULATION CATALOG (FULL CRUD)           */}
          {/* ========================================================= */}
          {activeNav === 'products' && (
            <div className="space-y-6">
              {/* Product Header & Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">Veterinary Formulations Catalog</h2>
                  <p className="text-xs text-slate-400">Total {products.length} registered products in Neon Database</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    onClick={() => exportCSV('products')}
                    className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-all flex-1 sm:flex-initial"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => openProductModal()}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs font-bold shadow-lg shadow-orange-500/25 transition-all flex-1 sm:flex-initial"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Product</span>
                  </button>
                </div>
              </div>

              {/* Search & Category Filter Bar */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by formulation name or SKU..."
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                  {['ALL', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                        selectedCategory === cat
                          ? 'bg-orange-500 text-white shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Products Cards */}
              <div className="md:hidden space-y-3">
                {filteredProducts.map(p => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={p.image || '/images/calcimex-gold.jpg'}
                        alt={p.title}
                        className="w-14 h-14 object-contain rounded-xl bg-white border border-slate-300 p-1 flex-shrink-0"
                        onError={(e) => { (e.target as any).src = '/images/calcimex-gold.jpg'; }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-white text-sm leading-snug">{p.title}</h3>
                          <span className="font-mono text-[10px] text-orange-400 font-semibold shrink-0 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-md">
                            {p.sku}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{p.summary}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-semibold">
                        {p.category}{p.subCategory ? ` › ${p.subCategory}` : ''}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-bold">
                        {p.images?.length || 1} Photos
                      </span>
                      {p.targetAnimals.map(a => (
                        <span key={a} className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                          {a}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-400 truncate flex-1">{p.dosage || 'Standard Dosage'}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => openProductModal(p)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-orange-500/20 text-slate-300 hover:text-orange-400 border border-slate-700 text-xs font-bold flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.title)}
                          title="Delete Product"
                          className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Products Table with Images & Actions */}
              <div className="hidden md:block bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="py-4 px-5">Product Info</th>
                        <th className="py-4 px-4">SKU Code</th>
                        <th className="py-4 px-4">Category</th>
                        <th className="py-4 px-4">Target Animals</th>
                        <th className="py-4 px-4">Dosage</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredProducts.map(p => (
                        <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3.5">
                              <img
                                src={p.image || '/images/calcimex-gold.jpg'}
                                alt={p.title}
                                className="w-12 h-12 object-contain rounded-xl bg-white border border-slate-300 p-1 flex-shrink-0"
                                onError={(e) => { (e.target as any).src = '/images/calcimex-gold.jpg'; }}
                              />
                              <div>
                                <span className="font-bold text-white text-xs block">{p.title}</span>
                                <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                                  {p.summary} {p.images && p.images.length > 1 ? `(${p.images.length} gallery views)` : ''}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-orange-400 font-semibold whitespace-nowrap">{p.sku}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold block w-fit whitespace-nowrap">
                              {p.category}
                            </span>
                            {p.subCategory && (
                              <span className="text-[10px] text-sky-400 font-semibold mt-1 block">{p.subCategory}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {p.targetAnimals.map(a => (
                                <span key={a} className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                                  {a}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 text-[11px] max-w-xs truncate">{p.dosage || 'Standard'}</td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openProductModal(p)}
                                title="Edit Product"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-orange-500/20 text-slate-400 hover:text-orange-400 border border-slate-700 transition-all"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.title)}
                                title="Delete Product"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all"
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
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: STOCKISTS & DEALERS NETWORK (FULL CRUD)            */}
          {/* ========================================================= */}
          {activeNav === 'dealers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">Stockists & Dealer Network</h2>
                  <p className="text-xs text-slate-400">Total {dealers.length} registered dealers & medical stores</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    onClick={() => exportCSV('dealers')}
                    className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-all flex-1 sm:flex-initial"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => openDealerModal()}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-bold shadow-lg shadow-sky-500/25 transition-all flex-1 sm:flex-initial"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Stockist</span>
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="relative w-full md:w-96">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by firm name, contact person or district..."
                    value={dealerSearch}
                    onChange={e => setDealerSearch(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* Mobile Dealers Cards */}
              <div className="md:hidden space-y-3">
                {filteredDealers.map(d => (
                  <div key={d.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-white text-sm leading-snug">{d.firmName}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">{d.contactName}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        d.status === 'APPROVED'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : d.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {d.status === 'PENDING' ? 'PENDING' : d.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a href={`tel:${d.phone}`} className="text-orange-400 hover:underline font-mono font-bold">
                          {d.phone}
                        </a>
                        {d.email && <span className="text-[11px] text-slate-400 break-all">{d.email}</span>}
                      </div>
                      <p className="text-[11px] text-slate-300">{d.district}, {d.state}</p>
                      {d.address && <p className="text-[11px] text-slate-400">{d.address}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                      {d.status !== 'APPROVED' && (
                        <button
                          onClick={() => handleSetDealerStatus(d.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30"
                        >
                          Approve
                        </button>
                      )}
                      {d.status !== 'REJECTED' && (
                        <button
                          onClick={() => handleSetDealerStatus(d.id, 'REJECTED')}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
                        >
                          {d.status === 'APPROVED' ? 'Revoke' : 'Reject'}
                        </button>
                      )}
                      <div className="flex items-center gap-2 ml-auto">
                        <button
                          onClick={() => openDealerModal(d)}
                          title="Edit Dealer"
                          className="p-2 rounded-xl bg-slate-800 hover:bg-sky-500/20 text-slate-400 hover:text-sky-400 border border-slate-700"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDealer(d.id, d.firmName)}
                          title="Delete Dealer"
                          className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Dealers Table */}
              <div className="hidden md:block bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="py-4 px-5">Firm / Store Name</th>
                        <th className="py-4 px-4">Contact Person</th>
                        <th className="py-4 px-4">Contact Details</th>
                        <th className="py-4 px-4">District & State</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-5 text-right">Approval Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredDealers.map(d => (
                        <tr key={d.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-5">
                            <span className="font-extrabold text-white text-xs block">{d.firmName}</span>
                            <span className="text-[10px] text-slate-400">{d.address || 'Address on record'}</span>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-300">{d.contactName}</td>
                          <td className="py-4 px-4">
                            <div className="space-y-0.5">
                              <a href={`tel:${d.phone}`} className="text-orange-400 hover:underline block font-mono text-[11px]">
                                {d.phone}
                              </a>
                              {d.email && <span className="text-[10px] text-slate-400">{d.email}</span>}
                            </div>
                          </td>
                          <td className="py-4 px-4 font-medium text-slate-300">{d.district}, {d.state}</td>
                          <td className="py-4 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              d.status === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : d.status === 'PENDING'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                              {d.status === 'PENDING' ? 'PENDING APPROVAL' : d.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {d.status !== 'APPROVED' && (
                                <button
                                  onClick={() => handleSetDealerStatus(d.id, 'APPROVED')}
                                  className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30"
                                >
                                  Approve Dealer
                                </button>
                              )}
                              {d.status !== 'REJECTED' && (
                                <button
                                  onClick={() => handleSetDealerStatus(d.id, 'REJECTED')}
                                  className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
                                >
                                  {d.status === 'APPROVED' ? 'Revoke' : 'Reject'}
                                </button>
                              )}

                              <button
                                onClick={() => openDealerModal(d)}
                                title="Edit Dealer"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-sky-500/20 text-slate-400 hover:text-sky-400 border border-slate-700 transition-all"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDeleteDealer(d.id, d.firmName)}
                                title="Delete Dealer"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all"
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
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: CUSTOMER INQUIRIES & CALLBACKS (FULL CRUD)         */}
          {/* ========================================================= */}
          {activeNav === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">Customer Product Inquiries & Callbacks</h2>
                  <p className="text-xs text-slate-400">Total {enquiries.length} customer messages submitted on website</p>
                </div>
              </div>

              {/* Mobile Enquiries Cards */}
              <div className="md:hidden space-y-3">
                {filteredEnquiries.map(e => (
                  <div key={e.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-white text-sm">{e.name}</h3>
                        {e.email && <p className="text-[11px] text-slate-400 break-all">{e.email}</p>}
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">{e.createdAt}</span>
                    </div>

                    <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 text-orange-400 font-mono text-xs font-bold hover:underline">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{e.phone}</span>
                    </a>

                    <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 break-words">
                      {e.message}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <select
                        value={e.status}
                        onChange={(ev) => handleUpdateEnquiryStatus(e.id, ev.target.value as any)}
                        className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      >
                        <option value="PENDING">Pending Callback</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Resolved / Done</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => openQuotationFromEnquiry(e)}
                        title="Create Branded Quotation PDF"
                        className="px-2.5 py-2.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-500/30 transition-all shrink-0 text-[11px] font-bold flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Quote PDF</span>
                      </button>
                      <a
                        href={buildEnquiryWhatsAppUrl(e)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Reply via WhatsApp"
                        className="p-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all shrink-0"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDeleteEnquiry(e.id)}
                        title="Delete Inquiry"
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Enquiries Table */}
              <div className="hidden md:block bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="py-4 px-5">Customer Name</th>
                        <th className="py-4 px-4">Contact Phone</th>
                        <th className="py-4 px-6">Message / Requirement</th>
                        <th className="py-4 px-4">Submission Date</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredEnquiries.map(e => (
                        <tr key={e.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-5">
                            <span className="font-bold text-white text-xs block">{e.name}</span>
                            {e.email && <span className="text-[10px] text-slate-400">{e.email}</span>}
                          </td>
                          <td className="py-4 px-4">
                            <a href={`tel:${e.phone}`} className="text-orange-400 font-mono text-[11px] font-bold hover:underline flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5" />
                              {e.phone}
                            </a>
                          </td>
                          <td className="py-4 px-6 text-slate-300 text-xs max-w-sm">{e.message}</td>
                          <td className="py-4 px-4 text-slate-400 text-[11px]">{e.createdAt}</td>
                          <td className="py-4 px-4">
                            <select
                              value={e.status}
                              onChange={(ev) => handleUpdateEnquiryStatus(e.id, ev.target.value as any)}
                              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                            >
                              <option value="PENDING">Pending Callback</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="COMPLETED">Resolved / Done</option>
                            </select>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openQuotationFromEnquiry(e)}
                                title="Create Branded Quotation PDF"
                                className="px-2.5 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-500/30 transition-all text-[11px] font-bold flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Quote PDF</span>
                              </button>
                              <a
                                href={buildEnquiryWhatsAppUrl(e)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Reply via WhatsApp"
                                className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </a>
                              <button
                                onClick={() => handleDeleteEnquiry(e.id)}
                                title="Delete Inquiry"
                                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all"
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
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4B: QUOTATIONS & PRICE ESTIMATE PDF BUILDER           */}
          {/* ========================================================= */}
          {activeNav === 'quotations' && (
            <QuotationManager
              quotations={quotations}
              products={products}
              dealers={dealers}
              enquiries={enquiries}
              prefillSeed={quotationPrefillSeed}
              defaultCompanyGstin={companySettings.gstin}
              defaultSignatoryName={companySettings.signatoryName}
              defaultSignatoryDesignation={companySettings.signatoryDesignation}
              onSaveQuotation={handleSaveQuotation}
              onUpdateQuotationStatus={handleUpdateQuotationStatus}
              onDeleteQuotation={handleDeleteQuotation}
              onSelectQuotation={(q) => setSelectedPreviewQuotation(q)}
            />
          )}

          {/* ========================================================= */}
          {/* TAB 5: DISEASE SOLUTIONS & HEALTHCARE GUIDES (FULL CRUD)  */}
          {/* ========================================================= */}
          {activeNav === 'diseases' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Veterinary Disease Solutions & Care Library</h2>
                  <p className="text-xs text-slate-400">Total {diseases.length} veterinary disease solutions available on website</p>
                </div>

                <button
                  onClick={() => openDiseaseModal()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Disease Solution</span>
                </button>
              </div>

              {/* Disease Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {diseases.map(dis => (
                  <div key={dis.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {dis.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openDiseaseModal(dis)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:text-emerald-400 text-slate-400"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteDisease(dis.id, dis.name)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-extrabold text-white text-sm">{dis.name}</h4>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2">{dis.summary}</p>
                      
                      <div className="mt-3 pt-3 border-t border-slate-800/80">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Symptoms:</span>
                        <p className="text-[11px] text-amber-300/90 mt-0.5 line-clamp-2">{dis.symptoms}</p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex flex-wrap gap-1">
                        {dis.targetAnimals.map(a => (
                          <span key={a} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {a}
                          </span>
                        ))}
                      </div>
                      {(() => {
                        const linkedProds = products.filter(p => Array.isArray(p.diseases) && p.diseases.includes(dis.slug));
                        return (
                          <div className="pt-2 border-t border-slate-800/80">
                            <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                              Recommended Medicines ({linkedProds.length}):
                            </span>
                            {linkedProds.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {linkedProds.map(lp => (
                                  <span key={lp.id} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                                    {lp.title.split('(')[0].trim()}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">No medicine linked yet — click Edit to link</span>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6: VETERINARY ARTICLES & BLOGS (FULL CRUD)            */}
          {/* ========================================================= */}
          {activeNav === 'blogs' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Veterinary Knowledge Articles & Blogs</h2>
                  <p className="text-xs text-slate-400">Total {blogs.length} published articles on livestock care</p>
                </div>

                <button
                  onClick={() => openBlogModal()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-purple-500/25 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Publish New Article</span>
                </button>
              </div>

              {/* Blogs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {blogs.map(b => (
                  <div key={b.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                        <span className="text-purple-400 font-bold">{b.category}</span>
                        <span>{b.date}</span>
                      </div>
                      <h4 className="font-extrabold text-white text-sm line-clamp-2">{b.title}</h4>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-3">{b.excerpt}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 font-mono">ID: {b.id}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openBlogModal(b)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:text-purple-400 text-slate-400"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(b.id, b.title)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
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

          {/* ========================================================= */}
          {/* TAB: COMPLETE ABOUT US PAGE CMS (ALL 8 SECTIONS)          */}
          {/* ========================================================= */}
          {activeNav === 'about' && (
            <div className="max-w-5xl space-y-6">
              {/* Top Action Header */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Building className="w-5 h-5 text-sky-400" />
                    <span>Complete About Us Page Manager</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Full access to Hero, Story, Vision &amp; Mission, Board of Directors, Quality Pillars, Videos, Photo Gallery, Certificates, Social Links &amp; CTA.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href="https://animex-animal-health-care-private-limited.vercel.app/#/about"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-sky-300 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Live About Us</span>
                  </a>
                  <button
                    type="button"
                    onClick={saveFullAboutUs}
                    disabled={isSavingAbout}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold shadow-lg shadow-emerald-600/25 transition-all"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSavingAbout ? 'Saving...' : 'Save & Publish Full About Us'}</span>
                  </button>
                </div>
              </div>

              {/* Section Filter Strip */}
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'all', label: 'All Sections' },
                  { id: 'hero', label: '1. Hero & Company' },
                  { id: 'story', label: '2. Story, Vision & Mission' },
                  { id: 'directors', label: `3. Directors (${companySettings.directors.length})` },
                  { id: 'quality', label: '4. Quality & Process' },
                  { id: 'media', label: `5. Videos (${companySettings.companyVideos.length}) & Photos (${companySettings.aboutGallery.length})` },
                  { id: 'certificates', label: `6. Certificates (${certificates.length})` },
                  { id: 'social', label: '7. Social, Maps & CTA' },
                ] as { id: typeof aboutSubTab; label: string }[]).map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAboutSubTab(tab.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      aboutSubTab === tab.id
                        ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* 1. HERO BANNER & CORPORATE IDENTITY */}
              {(aboutSubTab === 'all' || aboutSubTab === 'hero') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-extrabold text-white">1. Hero Banner &amp; Corporate Identity</h3>
                    <p className="text-xs text-slate-400">Top About Us banner title, description, CIN/ROC details &amp; 4 highlight boxes</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Company Legal Name</label>
                      <input
                        type="text"
                        value={companySettings.name}
                        onChange={e => setCompanySettings({ ...companySettings, name: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Hero Top Badge</label>
                      <input
                        type="text"
                        value={companySettings.aboutHeroBadge}
                        onChange={e => setCompanySettings({ ...companySettings, aboutHeroBadge: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Hero Intro Description</label>
                    <textarea
                      rows={3}
                      value={companySettings.aboutHeroDescription}
                      onChange={e => setCompanySettings({ ...companySettings, aboutHeroDescription: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">CIN</label>
                      <input
                        type="text"
                        value={companySettings.cin}
                        onChange={e => setCompanySettings({ ...companySettings, cin: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Incorporation Date</label>
                      <input
                        type="text"
                        value={companySettings.incorporationDate}
                        onChange={e => setCompanySettings({ ...companySettings, incorporationDate: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ROC Office</label>
                      <input
                        type="text"
                        value={companySettings.roc}
                        onChange={e => setCompanySettings({ ...companySettings, roc: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Company Class</label>
                      <input
                        type="text"
                        value={companySettings.classOfCompany}
                        onChange={e => setCompanySettings({ ...companySettings, classOfCompany: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Primary Business Activity</label>
                      <input
                        type="text"
                        value={companySettings.activity}
                        onChange={e => setCompanySettings({ ...companySettings, activity: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Registered Office &amp; Depot Address</label>
                    <input
                      type="text"
                      value={companySettings.address}
                      onChange={e => setCompanySettings({ ...companySettings, address: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-extrabold text-sky-300 uppercase">4 Hero Highlight Cards (Right Side)</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {companySettings.aboutHighlights.map((hl, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                          <input
                            type="text"
                            value={hl.label}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                aboutHighlights: prev.aboutHighlights.map((h, i) => (i === idx ? { ...h, label: e.target.value } : h)),
                              }))
                            }
                            placeholder="Label (e.g. Incorporation Year)"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={hl.value}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  aboutHighlights: prev.aboutHighlights.map((h, i) => (i === idx ? { ...h, value: e.target.value } : h)),
                                }))
                              }
                              placeholder="Main Value"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                            />
                            <input
                              type="text"
                              value={hl.sub}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  aboutHighlights: prev.aboutHighlights.map((h, i) => (i === idx ? { ...h, sub: e.target.value } : h)),
                                }))
                              }
                              placeholder="Subtext"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-300"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. PURPOSE, STORY, VISION & MISSION */}
              {(aboutSubTab === 'all' || aboutSubTab === 'story') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-extrabold text-white">2. Purpose, Story, Vision &amp; Mission</h3>
                    <p className="text-xs text-slate-400">Edit About Us company story paragraphs, Vision statement &amp; Mission points</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Story Badge</label>
                      <input
                        type="text"
                        value={companySettings.aboutStoryBadge}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryBadge: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Story Heading</label>
                      <input
                        type="text"
                        value={companySettings.aboutStoryHeading}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryHeading: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Story Paragraph 1</label>
                      <textarea
                        rows={3}
                        value={companySettings.aboutStoryPara1}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryPara1: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Story Paragraph 2</label>
                      <textarea
                        rows={3}
                        value={companySettings.aboutStoryPara2}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryPara2: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Highlight Pill 1</label>
                      <input
                        type="text"
                        value={companySettings.aboutStoryPill1}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryPill1: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Highlight Pill 2</label>
                      <input
                        type="text"
                        value={companySettings.aboutStoryPill2}
                        onChange={e => setCompanySettings({ ...companySettings, aboutStoryPill2: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-sky-300 uppercase mb-1">Our Vision</label>
                    <textarea
                      rows={2}
                      value={companySettings.aboutVision}
                      onChange={e => setCompanySettings({ ...companySettings, aboutVision: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-emerald-300 uppercase">Our Mission Points</label>
                      <button
                        type="button"
                        onClick={() =>
                          setCompanySettings(prev => ({
                            ...prev,
                            aboutMissionPoints: [...prev.aboutMissionPoints, 'New company mission commitment'],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-emerald-300 border border-slate-700"
                      >
                        <Plus className="w-3 h-3" /> Add Point
                      </button>
                    </div>
                    {companySettings.aboutMissionPoints.map((pt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={pt}
                          onChange={e =>
                            setCompanySettings(prev => ({
                              ...prev,
                              aboutMissionPoints: prev.aboutMissionPoints.map((m, i) => (i === idx ? e.target.value : m)),
                            }))
                          }
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                        {companySettings.aboutMissionPoints.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCompanySettings(prev => ({
                                ...prev,
                                aboutMissionPoints: prev.aboutMissionPoints.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. BOARD OF DIRECTORS */}
              {(aboutSubTab === 'all' || aboutSubTab === 'directors') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-white">3. Board of Directors</h3>
                      <p className="text-xs text-slate-400">Add, reorder, or edit Directors, DIN numbers &amp; appointment dates</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCompanySettings(prev => ({
                          ...prev,
                          directors: [
                            ...prev.directors,
                            { name: 'New Director', din: '00000000', designation: 'Director', dateOfAppointment: '2026' },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-sky-300"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Director
                    </button>
                  </div>

                  <div className="space-y-3">
                    {companySettings.directors.map((dir, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Director Full Name</label>
                          <input
                            type="text"
                            value={dir.name}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                directors: prev.directors.map((d, i) => (i === idx ? { ...d, name: e.target.value } : d)),
                              }))
                            }
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">DIN</label>
                          <input
                            type="text"
                            value={dir.din}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                directors: prev.directors.map((d, i) => (i === idx ? { ...d, din: e.target.value } : d)),
                              }))
                            }
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Designation</label>
                          <input
                            type="text"
                            value={dir.designation}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                directors: prev.directors.map((d, i) => (i === idx ? { ...d, designation: e.target.value } : d)),
                              }))
                            }
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Appointed</label>
                          <input
                            type="text"
                            value={dir.dateOfAppointment}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                directors: prev.directors.map((d, i) => (i === idx ? { ...d, dateOfAppointment: e.target.value } : d)),
                              }))
                            }
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          {companySettings.directors.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  directors: prev.directors.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400"
                              title="Remove Director"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. QUALITY PILLARS & 3-STEP ASSURANCE */}
              {(aboutSubTab === 'all' || aboutSubTab === 'quality') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-extrabold text-white">4. Quality Standards &amp; 3-Step Assurance</h3>
                    <p className="text-xs text-slate-400">Edit the 4 Quality Pillar cards and 3 Manufacturing/Assurance steps</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section Badge</label>
                      <input
                        type="text"
                        value={companySettings.aboutQualityBadge}
                        onChange={e => setCompanySettings({ ...companySettings, aboutQualityBadge: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section Heading</label>
                      <input
                        type="text"
                        value={companySettings.aboutQualityTitle}
                        onChange={e => setCompanySettings({ ...companySettings, aboutQualityTitle: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section Subtitle</label>
                    <input
                      type="text"
                      value={companySettings.aboutQualitySubtitle}
                      onChange={e => setCompanySettings({ ...companySettings, aboutQualitySubtitle: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {companySettings.aboutQualityPillars.map((pil, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase">Quality Pillar #{idx + 1}</span>
                        <input
                          type="text"
                          value={pil.title}
                          onChange={e =>
                            setCompanySettings(prev => ({
                              ...prev,
                              aboutQualityPillars: prev.aboutQualityPillars.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p)),
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                        />
                        <textarea
                          rows={2}
                          value={pil.desc}
                          onChange={e =>
                            setCompanySettings(prev => ({
                              ...prev,
                              aboutQualityPillars: prev.aboutQualityPillars.map((p, i) => (i === idx ? { ...p, desc: e.target.value } : p)),
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {companySettings.aboutQualitySteps.map((st, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-orange-400 uppercase">STEP</span>
                          <input
                            type="text"
                            value={st.step}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                aboutQualitySteps: prev.aboutQualitySteps.map((s, i) => (i === idx ? { ...s, step: e.target.value } : s)),
                              }))
                            }
                            className="w-14 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono text-white"
                          />
                        </div>
                        <input
                          type="text"
                          value={st.title}
                          onChange={e =>
                            setCompanySettings(prev => ({
                              ...prev,
                              aboutQualitySteps: prev.aboutQualitySteps.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                        />
                        <textarea
                          rows={3}
                          value={st.desc}
                          onChange={e =>
                            setCompanySettings(prev => ({
                              ...prev,
                              aboutQualitySteps: prev.aboutQualitySteps.map((s, i) => (i === idx ? { ...s, desc: e.target.value } : s)),
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. VIDEOS & PHOTO GALLERY */}
              {(aboutSubTab === 'all' || aboutSubTab === 'media') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        <Video className="w-5 h-5 text-sky-400" />
                        <span>5. Video Showcase &amp; Facility Photo Gallery</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Edit video titles, YouTube/MP4 URLs, video poster photos &amp; facility photo gallery cards.
                      </p>
                    </div>
                  </div>

                  {/* Company Videos Showcase Gallery */}
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-sky-300 uppercase tracking-wider">
                          About Us Video Showcase ({companySettings.companyVideos?.length || 0} Videos)
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Paste any YouTube watch/shorts/live link or MP4 video URL + upload poster thumbnail.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCompanySettings(prev => ({
                            ...prev,
                            companyVideos: [
                              ...(prev.companyVideos || []),
                              {
                                id: `vid-${Date.now()}`,
                                title: 'New Product / Dairy Farm Video',
                                caption: 'ANIMEX Veterinary Nutrition Demo',
                                badge: 'Demo',
                                url: '/videos/animex-company-showcase.mp4',
                                poster: '/images/calcimex-gold.jpg',
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-white shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5 text-sky-400" />
                        <span>Add Video Card</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                        Video Section Heading
                      </label>
                      <input
                        type="text"
                        value={companySettings.companyVideoTitle || ''}
                        onChange={e => setCompanySettings({ ...companySettings, companyVideoTitle: e.target.value })}
                        placeholder="Inside ANIMEX: Quality Labs, Formulations & Farm Walkthroughs"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(companySettings.companyVideos || []).map((vid, idx) => (
                        <div key={vid.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold text-sky-400 uppercase">Video #{idx + 1}</span>
                            {(companySettings.companyVideos?.length || 0) > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCompanySettings(prev => ({
                                    ...prev,
                                    companyVideos: prev.companyVideos.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="p-1 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
                                title="Remove Video"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <img
                              src={vid.poster || '/images/calcimex-gold.jpg'}
                              alt={vid.title}
                              className="w-16 h-12 rounded-lg object-cover bg-slate-800 border border-slate-700 shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[10px] font-bold text-sky-300 cursor-pointer">
                                <Upload className="w-3 h-3" />
                                <span>Upload Poster</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={e => handleVideoPosterFile(idx, e)}
                                  className="hidden"
                                />
                              </label>
                              <a
                                href={resolvePublicMediaUrl(vid.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-emerald-300"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Test Video</span>
                              </a>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={vid.badge}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  companyVideos: prev.companyVideos.map((v, i) => (i === idx ? { ...v, badge: e.target.value } : v)),
                                }))
                              }
                              placeholder="Badge (e.g. Quality Lab)"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                            />
                            <input
                              type="text"
                              value={vid.title}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  companyVideos: prev.companyVideos.map((v, i) => (i === idx ? { ...v, title: e.target.value } : v)),
                                }))
                              }
                              placeholder="Video Title"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                            />
                          </div>
                          <input
                            type="text"
                            value={vid.caption}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                companyVideos: prev.companyVideos.map((v, i) => (i === idx ? { ...v, caption: e.target.value } : v)),
                              }))
                            }
                            placeholder="Short description"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                          />
                          <input
                            type="text"
                            value={vid.url}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                companyVideos: prev.companyVideos.map((v, i) => (i === idx ? { ...v, url: e.target.value } : v)),
                              }))
                            }
                            placeholder="YouTube URL or MP4 path (/videos/...)"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-slate-300"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* About Us Facility & Field Photo Gallery */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Gallery Badge</label>
                        <input
                          type="text"
                          value={companySettings.aboutGalleryBadge}
                          onChange={e => setCompanySettings({ ...companySettings, aboutGalleryBadge: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Gallery Title</label>
                        <input
                          type="text"
                          value={companySettings.aboutGalleryTitle}
                          onChange={e => setCompanySettings({ ...companySettings, aboutGalleryTitle: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Gallery Subtitle</label>
                        <input
                          type="text"
                          value={companySettings.aboutGallerySubtitle}
                          onChange={e => setCompanySettings({ ...companySettings, aboutGallerySubtitle: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                          About Us Photo Gallery ({companySettings.aboutGallery?.length || 0} Cards)
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Upload real office, plant, lab &amp; farm visit photos directly from your PC or paste image URLs.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCompanySettings(prev => ({
                            ...prev,
                            aboutGallery: [
                              ...prev.aboutGallery,
                              {
                                id: `gal-${Date.now()}`,
                                title: 'New Facility / Field Photo',
                                caption: 'ANIMEX Animal Health Care Operations',
                                badge: 'Facility',
                                image: '/images/calcimex-gold.jpg',
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-white shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Add Photo Card</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(companySettings.aboutGallery || []).map((item, idx) => (
                        <div key={item.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                          <div className="flex items-start gap-3">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-20 h-16 rounded-lg object-cover bg-slate-800 border border-slate-700 shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-extrabold text-slate-400 uppercase">
                                  Photo Card #{idx + 1}
                                </span>
                                {(companySettings.aboutGallery?.length || 0) > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCompanySettings(prev => ({
                                        ...prev,
                                        aboutGallery: prev.aboutGallery.filter((_, i) => i !== idx),
                                      }))
                                    }
                                    className="p-1 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
                                    title="Remove Photo Card"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[10px] font-bold text-sky-300 cursor-pointer">
                                <Upload className="w-3 h-3" />
                                <span>Upload Photo</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={e => handleAboutGalleryFile(idx, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={item.badge}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  aboutGallery: prev.aboutGallery.map((g, i) => (i === idx ? { ...g, badge: e.target.value } : g)),
                                }))
                              }
                              placeholder="Badge (e.g. Head Office)"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                            />
                            <input
                              type="text"
                              value={item.title}
                              onChange={e =>
                                setCompanySettings(prev => ({
                                  ...prev,
                                  aboutGallery: prev.aboutGallery.map((g, i) => (i === idx ? { ...g, title: e.target.value } : g)),
                                }))
                              }
                              placeholder="Card Title"
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                            />
                          </div>

                          <input
                            type="text"
                            value={item.caption}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                aboutGallery: prev.aboutGallery.map((g, i) => (i === idx ? { ...g, caption: e.target.value } : g)),
                              }))
                            }
                            placeholder="Short caption"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                          />

                          <input
                            type="text"
                            value={item.image}
                            onChange={e =>
                              setCompanySettings(prev => ({
                                ...prev,
                                aboutGallery: prev.aboutGallery.map((g, i) => (i === idx ? { ...g, image: e.target.value } : g)),
                              }))
                            }
                            placeholder="Or paste image URL (https://... or /images/...)"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-slate-300"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 6. REGISTRATIONS & QUALITY CERTIFICATIONS CRUD */}
              {(aboutSubTab === 'all' || aboutSubTab === 'certificates') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <Award className="w-5 h-5 text-emerald-400" />
                      <span>6. Registrations &amp; Quality Certifications ({certificates.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">Add, edit, or remove ISO, GMP, ROC, or FSSAI certificates shown on About Us</p>
                  </div>

                  <form onSubmit={handleSaveCertificate} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                      {certForm.id ? 'Edit Selected Certificate' : '+ Add New Certificate / Registration'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={certForm.title}
                        onChange={e => setCertForm({ ...certForm, title: e.target.value })}
                        placeholder="Certificate Title (e.g. ISO 9001:2015 Certified)"
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={certForm.issuedBy}
                        onChange={e => setCertForm({ ...certForm, issuedBy: e.target.value })}
                        placeholder="Issuing Authority / Details"
                        className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-xs font-bold text-sky-300 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Certificate Photo</span>
                        <input type="file" accept="image/*" onChange={handleCertificateImageFile} className="hidden" />
                      </label>
                      <input
                        type="text"
                        value={certForm.imageUrl}
                        onChange={e => setCertForm({ ...certForm, imageUrl: e.target.value })}
                        placeholder="Or paste certificate image URL (https://...)"
                        className="flex-1 min-w-[200px] bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-300"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
                      >
                        {certForm.id ? 'Update Certificate' : 'Add Certificate'}
                      </button>
                      {certForm.id && (
                        <button
                          type="button"
                          onClick={() => setCertForm({ title: '', issuedBy: '', imageUrl: '' })}
                          className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {certificates.map(cert => (
                      <div key={cert.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <img
                            src={cert.imageUrl}
                            alt={cert.title}
                            className="w-full h-28 rounded-lg object-cover bg-slate-800 border border-slate-700"
                          />
                          <h4 className="text-xs font-extrabold text-white">{cert.title}</h4>
                          <p className="text-[11px] text-slate-400">{cert.issuedBy}</p>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                          <button
                            type="button"
                            onClick={() => setCertForm({ id: cert.id, title: cert.title, issuedBy: cert.issuedBy, imageUrl: cert.imageUrl })}
                            className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-sky-300 flex items-center justify-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCertificate(cert.id, cert.title)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
                            title="Delete Certificate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. SOCIAL LINKS, GOOGLE MAPS & BOTTOM PARTNER CTA */}
              {(aboutSubTab === 'all' || aboutSubTab === 'social') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-extrabold text-white">7. Social Media, Google Maps &amp; Partner CTA Banner</h3>
                    <p className="text-xs text-slate-400">Links for Footer &amp; About Us Google Maps + bottom dealership banner copy</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Instagram Profile URL</label>
                      <input
                        type="url"
                        value={companySettings.socialLinks?.instagram || ''}
                        onChange={e =>
                          setCompanySettings({
                            ...companySettings,
                            socialLinks: { ...companySettings.socialLinks, instagram: e.target.value },
                          })
                        }
                        placeholder="https://www.instagram.com/yourpage"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Facebook Page URL</label>
                      <input
                        type="url"
                        value={companySettings.socialLinks?.facebook || ''}
                        onChange={e =>
                          setCompanySettings({
                            ...companySettings,
                            socialLinks: { ...companySettings.socialLinks, facebook: e.target.value },
                          })
                        }
                        placeholder="https://www.facebook.com/yourpage"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">YouTube Channel URL</label>
                      <input
                        type="url"
                        value={companySettings.socialLinks?.youtube || ''}
                        onChange={e =>
                          setCompanySettings({
                            ...companySettings,
                            socialLinks: { ...companySettings.socialLinks, youtube: e.target.value },
                          })
                        }
                        placeholder="https://www.youtube.com/@yourchannel"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Google Maps Location URL</label>
                      <input
                        type="url"
                        value={companySettings.socialLinks?.googleMapsUrl || ''}
                        onChange={e =>
                          setCompanySettings({
                            ...companySettings,
                            socialLinks: { ...companySettings.socialLinks, googleMapsUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.google.com/maps/..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-800">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bottom Partner CTA Heading</label>
                      <input
                        type="text"
                        value={companySettings.aboutCtaTitle}
                        onChange={e => setCompanySettings({ ...companySettings, aboutCtaTitle: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bottom Partner CTA Description</label>
                      <input
                        type="text"
                        value={companySettings.aboutCtaSubtitle}
                        onChange={e => setCompanySettings({ ...companySettings, aboutCtaSubtitle: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Save CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 shadow-xl">
                <span className="text-xs text-slate-300">
                  Changes made across all About Us sections above save together and update the public website immediately.
                </span>
                <button
                  type="button"
                  onClick={saveFullAboutUs}
                  disabled={isSavingAbout}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold shadow-lg shadow-emerald-600/25 transition-all"
                >
                  {isSavingAbout ? 'Publishing...' : 'Save & Publish Full About Us'}
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 7: COMPANY PROFILE & HOTLINE SETTINGS                 */}
          {/* ========================================================= */}
          {activeNav === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">Company Hotline & Public Settings</h2>
                <p className="text-xs text-slate-400">Update company phone numbers, address, and live announcement banner without modifying code</p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                    Toll-Free Customer Number
                  </label>
                  <input
                    type="text"
                    value={companySettings.tollFree}
                    onChange={e => setCompanySettings({ ...companySettings, tollFree: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                    WhatsApp Order Hotline Number
                  </label>
                  <input
                    type="text"
                    value={companySettings.phone}
                    onChange={e => setCompanySettings({ ...companySettings, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                    Official Corporate Email
                  </label>
                  <input
                    type="email"
                    value={companySettings.email}
                    onChange={e => setCompanySettings({ ...companySettings, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                      Company GSTIN (If GST Registered)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 27ABCDE1234F1Z5"
                      value={companySettings.gstin || ''}
                      onChange={e => setCompanySettings({ ...companySettings, gstin: e.target.value.toUpperCase() })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                      Default Authorized Signatory
                    </label>
                    <input
                      type="text"
                      value={companySettings.signatoryName || ''}
                      onChange={e => setCompanySettings({ ...companySettings, signatoryName: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                      Signatory Designation
                    </label>
                    <input
                      type="text"
                      value={companySettings.signatoryDesignation || ''}
                      onChange={e => setCompanySettings({ ...companySettings, signatoryDesignation: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                    Registered Factory / Office Address
                  </label>
                  <textarea
                    rows={2}
                    value={companySettings.address}
                    onChange={e => setCompanySettings({ ...companySettings, address: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                    Top Announcement Notice Banner
                  </label>
                  <input
                    type="text"
                    value={companySettings.announcement}
                    onChange={e => setCompanySettings({ ...companySettings, announcement: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={async () => {
                      localStorage.setItem('animex_company_info', JSON.stringify(companySettings));
                      broadcastLiveUpdate('animex_company_info', companySettings);
                      const res = await updateCompanySettingsApi(companySettings);
                      if (res && res.success !== false) {
                        showToast('Company hotline & public settings synced live!');
                      } else {
                        showToast(res?.message || 'Saved locally, but backend sync failed.', 'error');
                      }
                    }}
                    className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-all shadow-lg shadow-orange-500/25"
                  >
                    Save Changes &amp; Sync to Website
                  </button>
                </div>
              </div>

              {/* Portal Access & Staff Permissions Manager */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <Lock className="w-5 h-5 text-orange-400" />
                      <span>Portal Access &amp; Team Permissions</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Add staff or partner portal logins (saved in backend DB) and control exact access to Quotations, Dealers, Inquiries &amp; Products.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 self-start">
                    Logged in: {currentPortalSession.name}
                  </span>
                </div>

                <form onSubmit={handleAddPortalUser} className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
                    + Grant New Portal Login Access
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Staff / Partner Full Name *"
                      value={newAccessForm.name}
                      onChange={e => setNewAccessForm({ ...newAccessForm, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Login Email or Username *"
                      value={newAccessForm.email}
                      onChange={e => setNewAccessForm({ ...newAccessForm, email: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                    <input
                      type="tel"
                      placeholder="10-Digit Mobile (Optional, also works for login)"
                      value={newAccessForm.phone}
                      onChange={e => setNewAccessForm({ ...newAccessForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                    <input
                      type="password"
                      placeholder="Login Password (min 4 chars) *"
                      value={newAccessForm.password}
                      onChange={e => setNewAccessForm({ ...newAccessForm, password: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Role Title (e.g. Sales & Quotation Desk)"
                      value={newAccessForm.role}
                      onChange={e => setNewAccessForm({ ...newAccessForm, role: e.target.value })}
                      className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-slate-400">
                        Allowed Portal Sections
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewAccessForm({
                            ...newAccessForm,
                            allowedTabs:
                              newAccessForm.allowedTabs.length === PORTAL_TAB_OPTIONS.length
                                ? ['overview', 'quotations']
                                : PORTAL_TAB_OPTIONS.map(t => t.id),
                          })
                        }
                        className="text-[11px] font-bold text-sky-400 hover:underline"
                      >
                        {newAccessForm.allowedTabs.length === PORTAL_TAB_OPTIONS.length ? 'Limit to Quotations' : 'Select All Access'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {PORTAL_TAB_OPTIONS.map(tabOpt => {
                        const checked = newAccessForm.allowedTabs.includes(tabOpt.id);
                        return (
                          <button
                            type="button"
                            key={tabOpt.id}
                            onClick={() =>
                              setNewAccessForm(prev => ({
                                ...prev,
                                allowedTabs: checked
                                  ? prev.allowedTabs.filter(t => t !== tabOpt.id)
                                  : [...prev.allowedTabs, tabOpt.id],
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                              checked
                                ? 'bg-orange-500 text-white border-orange-400'
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                            }`}
                          >
                            {checked ? '✓ ' : '+ '}
                            {tabOpt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 text-white text-xs font-extrabold shadow-md"
                  >
                    + Add Portal Access User
                  </button>
                </form>

                {/* Active Portal Access Users List */}
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Authorized Portal Logins ({portalUsers.length + 1})
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-extrabold text-white">Owner Enterprise (admin@animexhealth.com)</div>
                      <div className="text-[11px] text-slate-400">All Sections • Permanent Full Access</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold text-[10px] self-start sm:self-center">
                      MASTER OWNER
                    </span>
                  </div>

                  {portalUsers.filter(u => !u.isOwner).map(u => (
                    <div key={u.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-white flex items-center gap-2">
                            <span>{u.name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700">
                              {u.role}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            Login: {u.email}{u.phone ? ` | Mobile: ${u.phone}` : ''} • Password Encrypted
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await updatePortalUserApi(u.id, { active: !u.active });
                              if (res?.success === false) {
                                showToast(res?.message || 'Could not update status.', 'error');
                                return;
                              }
                              setPortalUsers(prev => prev.map(x => (x.id === u.id ? { ...x, active: !u.active } : x)));
                              showToast(u.active ? `${u.name} access paused.` : `${u.name} access activated!`);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${
                              u.active
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {u.active ? 'Active' : 'Disabled'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Remove portal access for "${u.name}"?`)) return;
                              const res = await deletePortalUserApi(u.id);
                              if (res?.success === false) {
                                showToast(res?.message || 'Failed to delete user.', 'error');
                                return;
                              }
                              setPortalUsers(prev => prev.filter(x => x.id !== u.id));
                              showToast('Portal access user removed.', 'error');
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800">
                        {PORTAL_TAB_OPTIONS.map(tabOpt => {
                          const has = u.allowedTabs.includes(tabOpt.id);
                          return (
                            <button
                              type="button"
                              key={tabOpt.id}
                              onClick={() => togglePortalUserTab(u.id, tabOpt.id)}
                              className={`px-2 py-1 rounded text-[10px] font-bold border ${
                                has
                                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                                  : 'bg-slate-800 text-slate-500 border-slate-700'
                              }`}
                            >
                              {has ? '✓ ' : ''}
                              {tabOpt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 8: FOOTER NEWSLETTER LEADS                            */}
          {/* ========================================================= */}
          {activeNav === 'subscribers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Footer Email Newsletter Leads</h2>
                  <p className="text-xs text-slate-400">Total {subscribers.length} customer emails collected from website footer</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {subscribers.length > 0 && (
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(companySettings.email || 'animexanimalhealthcare@gmail.com')}&bcc=${encodeURIComponent(Array.from(new Set(subscribers.map(s => s.email.trim().toLowerCase()).filter(Boolean))).join(','))}&su=${encodeURIComponent('ANIMEX Animal Health Care — New Products & Offers')}&body=${encodeURIComponent('Namaskar,\n\nCheck out our latest veterinary formulations & offers from ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED:\nhttps://animex-animal-health-care-private-limited.vercel.app/\n\nHelpline / WhatsApp: +91 8999323908\n')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-purple-500/25 transition-all"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send Bulk Update via Gmail</span>
                    </a>
                  )}

                  <button
                    onClick={() => exportCSV('subscribers')}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Mobile Subscribers Cards */}
              <div className="md:hidden space-y-3">
                {subscribers.map(s => (
                  <div key={s.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                        <span className="font-bold text-white text-xs break-all">{s.email}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold shrink-0">
                        {s.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-400">Joined: {s.date}</span>
                      <div className="flex items-center gap-2">
                        <a
                          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(s.email)}&su=${encodeURIComponent('ANIMEX Animal Health Care Updates')}&body=${encodeURIComponent('Namaskar,\n\nThank you for subscribing to ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED.\n\nVisit our product catalog: https://animex-animal-health-care-private-limited.vercel.app/\n\nRegards,\nANIMEX Team (+91 8999323908)')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </a>
                        <button
                          onClick={() => handleRemoveSubscriber(s)}
                          title="Remove Subscriber"
                          className="p-2 rounded-xl bg-slate-800 hover:text-rose-400 text-slate-400 border border-slate-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Subscribers Table */}
              <div className="hidden md:block bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-800 text-[11px]">
                    <tr>
                      <th className="py-4 px-5">Subscriber Email</th>
                      <th className="py-4 px-4">Registration Date</th>
                      <th className="py-4 px-4">Subscription Status</th>
                      <th className="py-4 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {subscribers.map(s => (
                      <tr key={s.id} className="hover:bg-slate-800/40">
                        <td className="py-4 px-5 font-bold text-white flex items-center gap-2">
                          <Mail className="w-4 h-4 text-purple-400" />
                          <span>{s.email}</span>
                        </td>
                        <td className="py-4 px-4 text-slate-400">{s.date}</td>
                        <td className="py-4 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold">
                            {s.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(s.email)}&su=${encodeURIComponent('ANIMEX Animal Health Care Updates')}&body=${encodeURIComponent('Namaskar,\n\nThank you for subscribing to ANIMEX ANIMAL HEALTH CARE PRIVATE LIMITED.\n\nVisit our product catalog: https://animex-animal-health-care-private-limited.vercel.app/\n\nRegards,\nANIMEX Team (+91 8999323908)')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Send Email via Gmail"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-500/20 hover:text-purple-400 text-slate-400 transition-all"
                            >
                              <Mail className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => handleRemoveSubscriber(s)}
                              title="Remove Subscriber"
                              className="p-1.5 rounded-lg bg-slate-800 hover:text-rose-400 text-slate-400"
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
              </div>

              {/* Registered Website Customer / Farmer Accounts (Read-Only from customer_users table) */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-sky-400" />
                      <span>Registered Website Customer Accounts ({customerUsers.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Farmers, dairy owners, and buyers signed up via the public website Sign In / Sign Up portal
                    </p>
                  </div>
                </div>

                {customerUsers.length === 0 ? (
                  <p className="text-xs text-slate-500">No registered customer website accounts yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {customerUsers.map(cu => {
                      const digits = String(cu.phone || '').replace(/\D/g, '');
                      const waNum = digits.length === 10 ? `91${digits}` : digits;
                      return (
                        <div key={cu.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-extrabold text-white truncate">{cu.fullName}</div>
                              <div className="text-[10px] font-bold text-sky-400">{cu.role}</div>
                            </div>
                            {cu.createdAt && (
                              <span className="text-[10px] text-slate-400 shrink-0">{cu.createdAt}</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-300 space-y-0.5 font-mono">
                            {cu.phone && <div>+91 {digits.slice(-10)}</div>}
                            {cu.email && <div className="truncate font-sans text-slate-400">{cu.email}</div>}
                            {cu.district && <div className="font-sans text-slate-400">District: {cu.district}</div>}
                          </div>
                          {waNum && (
                            <div className="pt-2 border-t border-slate-800 flex justify-end">
                              <a
                                href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Namaskar ${cu.fullName}, thank you for registering on ANIMEX Animal Health Care!`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold"
                              >
                                <Send className="w-3 h-3" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 9: BACKEND & DATABASE DIAGNOSTICS                     */}
          {/* ========================================================= */}
          {activeNav === 'system' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">Neon PostgreSQL Database Status</h2>
                <p className="text-xs text-slate-400">Live cloud connection architecture for ANIMEX Animal Health Care</p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                  backendHealth?.dbConnected
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                }`}>
                  <Server className={`w-6 h-6 shrink-0 ${backendHealth?.dbConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <div>
                    <h4 className="font-extrabold text-white text-sm">
                      {backendHealth?.dbConnected
                        ? 'PostgreSQL Cloud Database Connected'
                        : 'Backend Storage Status'}
                    </h4>
                    <p className="text-xs opacity-90">
                      {backendHealth
                        ? backendHealth.database
                        : 'Unable to reach backend /health endpoint right now. Verify API server is running.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Products Catalog</span>
                    <p className="text-2xl font-black text-white mt-1">{products.length} Records</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Dealers Network</span>
                    <p className="text-2xl font-black text-white mt-1">{dealers.length} Records</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Enquiries &amp; Articles</span>
                    <p className="text-2xl font-black text-white mt-1">{enquiries.length} / {blogs.length}</p>
                  </div>
                </div>

                <div className="pt-2 text-xs text-slate-400 font-mono bg-slate-950 p-4 rounded-xl border border-slate-800 break-all space-y-1">
                  <div>Backend API Host: {API_BASE_URL}</div>
                  <div>Database Mode: {backendHealth ? (backendHealth.dbConnected ? 'PostgreSQL (Connected)' : 'Local Persistent JSON Store') : 'Offline / Unreachable'}</div>
                  <div>Storage Detail: {backendHealth?.database || 'Check VITE_API_URL in .env.local'}</div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT PRODUCT                                 */}
      {/* ========================================================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl max-h-[94vh] flex flex-col relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4 shrink-0">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  {editingProduct ? `Edit Formulation: ${editingProduct.title}` : 'Create New Formulation'}
                </h3>
                <p className="text-xs text-slate-400">All fields sync immediately with Neon DB and the website product details popup</p>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto pr-1 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Formulation Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CALCIMEX-GOLD (Liquid Calcium)"
                    value={productForm.title}
                    onChange={e => setProductForm({ ...productForm, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-orange-500"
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
                    value={productForm.sku}
                    onChange={e => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs font-mono focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Product Category * (Type Custom or Pick Below)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Type category name or click a suggestion below..."
                    value={productForm.category}
                    onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Sub-Category (Amazon Sub-Filter)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Liquid Calcium / Herbal Bolus / Mastitis Care"
                    value={productForm.subCategory}
                    onChange={e => setProductForm({ ...productForm, subCategory: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([
                    ...CATEGORIES.map(c => c.name),
                    ...products.map(p => p.category).filter(Boolean)
                  ])).map(cat => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setProductForm({ ...productForm, category: cat })}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                        productForm.category === cat
                          ? 'bg-orange-500 text-white border-orange-400 shadow-sm'
                          : 'bg-slate-800/80 text-slate-400 hover:text-white border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {(() => {
                  const matchedCat = CATEGORIES.find(c => c.name === productForm.category);
                  const subOpts = Array.from(new Set([
                    ...(matchedCat?.subCategories || []),
                    ...products.filter(p => p.category === productForm.category).map(p => p.subCategory).filter(Boolean) as string[],
                  ]));
                  if (subOpts.length === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] font-bold text-slate-400">Sub-Categories:</span>
                      {subOpts.map(sub => (
                        <button
                          type="button"
                          key={sub}
                          onClick={() => setProductForm({ ...productForm, subCategory: sub })}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all border ${
                            productForm.subCategory === sub
                              ? 'bg-sky-600 text-white border-sky-500'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* DEDICATED IMAGE UPLOADER COMPONENT */}
              <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-orange-400" />
                    <span>Product Formulation Photo / Image *</span>
                  </label>
                  
                  {/* Selector Tabs */}
                  <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setProductImageMode('upload')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                        productImageMode === 'upload' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload File</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductImageMode('preset')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                        productImageMode === 'preset' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Preset Bottles</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductImageMode('url')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                        productImageMode === 'url' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Globe className="w-3 h-3" />
                      <span>Web URL</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  {/* Visual Image Preview Box */}
                  <div className="relative w-28 h-28 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 group shadow-inner">
                    {productForm.image ? (
                      <>
                        <img
                          src={productForm.image}
                          alt="Product Preview"
                          className="w-full h-full object-contain p-1.5"
                        />
                        <button
                          type="button"
                          onClick={() => setProductForm(prev => ({ ...prev, image: '' }))}
                          title="Remove Photo"
                          className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-rose-400 transition-opacity text-[10px] font-bold"
                        >
                          <Trash2 className="w-5 h-5 mb-1" />
                          <span>Remove</span>
                        </button>
                      </>
                    ) : (
                      <div className="text-center p-2 text-slate-500">
                        <ImageIcon className="w-8 h-8 mx-auto mb-1 text-slate-600" />
                        <span className="text-[10px] block">No Photo</span>
                      </div>
                    )}
                  </div>

                  {/* Dynamic Mode Controller */}
                  <div className="flex-1 w-full space-y-2">
                    {productImageMode === 'upload' && (
                      <div>
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-orange-500/40 hover:border-orange-500 bg-orange-500/5 hover:bg-orange-500/10 rounded-2xl p-4 cursor-pointer transition-all">
                          <Upload className="w-6 h-6 text-orange-400 mb-1.5 animate-bounce" />
                          <span className="text-xs font-bold text-white text-center">
                            Click to Select / Upload Photo from Computer or Mobile
                          </span>
                          <span className="text-[10px] text-slate-400 mt-1">
                            PNG, JPG, WEBP supported (Auto-compressed to ~50-80 KB)
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProductImageFile}
                            className="hidden"
                          />
                        </label>
                        {productForm.image && productForm.image.startsWith('data:image') && (
                          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold mt-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Photo uploaded successfully from your device!</span>
                          </div>
                        )}
                      </div>
                    )}

                    {productImageMode === 'preset' && (
                      <div>
                        <select
                          value={productForm.image.startsWith('/images/') ? productForm.image : ''}
                          onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                        >
                          <option value="">-- Select a Preset Bottle --</option>
                          <option value="/images/calcimex-gold.jpg">Calcimex Gold (Liquid Calcium Bottle)</option>
                          <option value="/images/calcimex-gel.jpg">Calcimex Gel Advance (Calcium Gel Tube)</option>
                          <option value="/images/rumen-mex.jpg">Rumen Mex (Gut & Rumen Health Bottle)</option>
                          <option value="/images/animex-liv.jpg">Animex Liv (Herbal Liver Tonic Bottle)</option>
                          <option value="/images/utrimex.jpg">Utrimex Liquid (Uterine Cleanser Bottle)</option>
                          <option value="/images/milkymex-ds.jpg">Milkymex DS (Chelated Mineral Powder Jar)</option>
                          <option value="/images/animex-cal-bolus.jpg">Calcimex-Bolus (Calcium Sustained Release)</option>
                          <option value="/images/animex-udder-care.jpg">Udder-Care E+ (Udder & Mastitis Immunity)</option>
                          <option value="/images/animex-fertimex.jpg">Fertimex-Heat (Fertility & Conception)</option>
                          <option value="/images/animex-probio-rumen.jpg">Probio-Rumen Bolus (Probiotic Rumen)</option>
                          <option value="/images/animex-worm-nil.jpg">Worm-Nil (Broad Spectrum Dewormer)</option>
                          <option value="/images/animex-flukemex.jpg">Flukemex Plus (Fluke & Tapeworm Oral)</option>
                          <option value="/images/animex-ecto-guard.jpg">Ecto-Guard Spray (Tick & Mite Control)</option>
                          <option value="/images/animex-heal-spray.jpg">Heal-Spray (Herbal Wound & Maggot Spray)</option>
                          <option value="/images/animex-coolmex.jpg">Coolmex-C (Heat Stress Electrolyte)</option>
                          <option value="/images/animex-energex.jpg">Energex-PG (Ketosis & Post-Calving Energy)</option>
                          <option value="/images/animex-calf-grow.jpg">Calf-Grow Pro (Calf Starter Tonic)</option>
                          <option value="/images/animex-goat-fat.jpg">Goat-Fat Gold (Goat Weight & Meat Booster)</option>
                          <option value="/images/animex-poultry-broil.jpg">Poultry-Broil Vita (Broiler Growth Booster)</option>
                          <option value="/images/animex-egg-max.jpg">Egg-Max Layer Mineral (Layer Calcium & Shell)</option>
                          <option value="/images/animex-immuno-herb.jpg">Immuno-Herb (Herbal Stress & Immunity)</option>
                          <option value="/images/animex-hoof-biotin.jpg">Hoof & Coat Biotin+ (Hoof & Skin Care)</option>
                          <option value="/images/animex-masti-shield.jpg">Masti-Shield Bolus (Udder & Mastitis Bolus)</option>
                          <option value="/images/animex-milk-let.jpg">Milk-Let Gold (Herbal Galactagogue)</option>
                          <option value="/images/animex-phos-tone.jpg">Phos-Tone Oral (Phosphorus + B12 Tonic)</option>
                          <option value="/images/animex-yeast-plus.jpg">Yeast-Plus Rumen (Live Yeast & Buffers)</option>
                          <option value="/images/animex-toxin-bind.jpg">Toxin-Bind Ultra (Mycotoxin Shield)</option>
                          <option value="/images/animex-hemo-boost.jpg">Hemo-Boost Iron+ (Chelated Iron Tonic)</option>
                          <option value="/images/animex-rop-clear.jpg">Rop-Clear Bolus (Placenta Expulsion Bolus)</option>
                          <option value="/images/animex-prolapse-care.jpg">Prolapse-Care Plus (Uterine Tone Granules)</option>
                          <option value="/images/animex-bypass-fat.jpg">Animex Bypass Fat-Pro (99% Bypass Fat)</option>
                        </select>
                        <p className="text-[10px] text-slate-400 mt-1">Select from standard Animex studio catalog</p>
                      </div>
                    )}

                    {productImageMode === 'url' && (
                      <div>
                        <input
                          type="url"
                          placeholder="https://example.com/product-image.jpg"
                          value={productForm.image.startsWith('data:image') || productForm.image.startsWith('/images/') ? '' : productForm.image}
                          onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs focus:ring-2 focus:ring-orange-500"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">Paste online image link directly</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* MULTI-ANGLE STUDIO GALLERY (Front, Back/Composition, Top Cap & Seal) */}
                <div className="pt-3 border-t border-slate-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold text-slate-300 uppercase tracking-wider">
                      Additional Product Angle Photos ({productForm.images.length} Views)
                    </span>
                    <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-[10px] font-bold flex items-center gap-1">
                      <Upload className="w-3 h-3" />
                      <span>+ Upload Side / Top Angle</span>
                      <input type="file" accept="image/*" onChange={handleExtraAngleImageFile} className="hidden" />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Paste angle URL (e.g. /images/angles/calcimex-gold-side.jpg)"
                      value={newAngleUrlInput}
                      onChange={e => setNewAngleUrlInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = newAngleUrlInput.trim();
                        if (!url) return;
                        setProductForm(prev => ({
                          ...prev,
                          images: prev.images.includes(url) ? prev.images : [...prev.images, url],
                        }));
                        setNewAngleUrlInput('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold"
                    >
                      + Add URL
                    </button>
                  </div>

                  {productForm.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {productForm.images.map((imgUrl, idx) => (
                        <div key={`${imgUrl}-${idx}`} className="relative w-16 h-16 rounded-xl bg-white border border-slate-300 p-1 group">
                          <img src={imgUrl} alt={`Angle ${idx + 1}`} className="w-full h-full object-contain" />
                          <button
                            type="button"
                            onClick={() => setProductForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow"
                            title="Remove angle"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                  Target Animals
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['COW', 'BUFFALO', 'GOAT', 'SHEEP', 'POULTRY', 'HORSE', 'CAMEL', 'PIG', 'PET'] as AnimalType[]).map(animal => (
                    <button
                      type="button"
                      key={animal}
                      onClick={() => toggleAnimal(animal)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        productForm.targetAnimals.includes(animal)
                          ? 'bg-orange-500 text-white shadow-md'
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
                  1-Line Summary Benefit (Card Preview)
                </label>
                <input
                  type="text"
                  placeholder="e.g. High potency double strength calcium with Vitamin D3, B12 & Biotin."
                  value={productForm.summary}
                  onChange={e => setProductForm({ ...productForm, summary: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Full Detailed Description (Shown at top of Details Popup)
                </label>
                <textarea
                  rows={3}
                  placeholder="Write complete formulation details, how it works, and clinical benefits for livestock..."
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              {/* AVAILABLE PACK SIZES (VARIANTS) */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                  Available Pack Sizes (Variants)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 1 Litre Bottle or 500 ml"
                    value={newVariantInput}
                    onChange={e => setNewVariantInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addVariantChip(newVariantInput);
                        setNewVariantInput('');
                      }
                    }}
                    className="flex-1 px-3.5 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addVariantChip(newVariantInput);
                      setNewVariantInput('');
                    }}
                    className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {productForm.variants.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-400 block">Pack Sizes &amp; Per-Pack Price (Syncs Dynamically on Product Page):</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {productForm.variants.map((v, idx) => (
                        <div
                          key={`${v}-${idx}`}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs"
                        >
                          <span className="font-bold text-sky-300 truncate flex-1">{v}</span>
                          <input
                            type="text"
                            placeholder="Price e.g. ₹195"
                            value={productForm.variantMrps[v] || ''}
                            onChange={e => setProductForm(prev => ({
                              ...prev,
                              variantMrps: { ...prev.variantMrps, [v]: e.target.value },
                            }))}
                            className="w-24 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-mono text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setProductForm(prev => ({ ...prev, variants: prev.variants.filter((_, i) => i !== idx) }))}
                            className="text-sky-400 hover:text-rose-400"
                            title="Remove Pack"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-500 self-center mr-1">Quick Add:</span>
                  {['300 ml Tube', '500 ml Bottle', '1 Litre Bottle', '2 Litre Can', '5 Litre Can', '10 Litre Can', '1 kg Pack', '5 kg Bucket', '25 kg Pack'].map(preset => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => addVariantChip(preset)}
                      className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 text-[10px] font-semibold"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* KEY CLINICAL BENEFITS */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-orange-400 uppercase tracking-wider">
                    Key Clinical Benefits (Bullet Points)
                  </label>
                  <button
                    type="button"
                    onClick={() => setProductForm(prev => ({ ...prev, benefits: [...prev.benefits, ''] }))}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/30 text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Benefit</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {productForm.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-400 w-4 text-center">{idx + 1}.</span>
                      <input
                        type="text"
                        placeholder={`e.g. Optimizes milk production in dairy cattle & buffaloes`}
                        value={benefit}
                        onChange={e => {
                          const next = [...productForm.benefits];
                          next[idx] = e.target.value;
                          setProductForm(prev => ({ ...prev, benefits: next }));
                        }}
                        className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = productForm.benefits.filter((_, i) => i !== idx);
                          setProductForm(prev => ({ ...prev, benefits: next.length > 0 ? next : [''] }));
                        }}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACTIVE COMPOSITION (INGREDIENTS) */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                    Active Composition (Per Serving)
                  </label>
                  <button
                    type="button"
                    onClick={() => setProductForm(prev => ({ ...prev, ingredients: [...prev.ingredients, { name: '', quantity: '' }] }))}
                    className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Ingredient</span>
                  </button>
                </div>
                <div className="space-y-2.5 sm:space-y-2">
                  {productForm.ingredients.map((ing, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-900/50 sm:bg-transparent p-2.5 sm:p-0 rounded-xl sm:rounded-none border border-slate-800/70 sm:border-0">
                      <input
                        type="text"
                        placeholder="Ingredient Name (e.g. Calcium Bio-available)"
                        value={ing.name}
                        onChange={e => {
                          const next = [...productForm.ingredients];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setProductForm(prev => ({ ...prev, ingredients: next }));
                        }}
                        className="sm:col-span-6 px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                      />
                      <div className="sm:col-span-6 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Quantity (e.g. 35,000 mg)"
                          value={ing.quantity}
                          onChange={e => {
                            const next = [...productForm.ingredients];
                            next[idx] = { ...next[idx], quantity: e.target.value };
                            setProductForm(prev => ({ ...prev, ingredients: next }));
                          }}
                          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 text-orange-300 font-bold rounded-xl text-xs min-w-0"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = productForm.ingredients.filter((_, i) => i !== idx);
                            setProductForm(prev => ({ ...prev, ingredients: next.length > 0 ? next : [{ name: '', quantity: '' }] }));
                          }}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Recommended Dosage & Directions
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Cow & Buffalo: 50 to 100 ml daily | Sheep & Goat: 10 to 20 ml daily | Poultry per 100 birds: 50-100 ml daily."
                  value={productForm.dosage}
                  onChange={e => setProductForm({ ...productForm, dosage: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Indicative Price / Pack Rate
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ₹295 (1 L) | ₹1,350 (5 L)"
                    value={productForm.mrp}
                    onChange={e => setProductForm({ ...productForm, mrp: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Storage &amp; Shelf Life
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Store in cool, dry place below 25°C. 24 months shelf life."
                    value={productForm.storageInfo}
                    onChange={e => setProductForm({ ...productForm, storageInfo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* RELATED DISEASES / HEALTH CONDITIONS */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                  Related Health Conditions / Disease Solutions (Optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {diseases.map(dis => (
                    <button
                      type="button"
                      key={dis.slug}
                      onClick={() => toggleProductDisease(dis.slug)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                        productForm.diseases.includes(dis.slug)
                          ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm'
                          : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
                      }`}
                    >
                      {dis.name.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 sticky bottom-0 bg-slate-900 pb-1">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 text-white text-xs font-bold shadow-lg shadow-orange-500/25"
                >
                  {editingProduct ? 'Save Formulation Changes' : 'Publish Product to Neon DB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT DEALER                                  */}
      {/* ========================================================= */}
      {isDealerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl my-4 sm:my-8 max-h-[92vh] overflow-y-auto relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  {editingDealer ? `Edit Stockist: ${editingDealer.firmName}` : 'Register New Verified Stockist'}
                </h3>
                <p className="text-xs text-slate-400">Saves directly to distributor directory</p>
              </div>
              <button
                onClick={() => setIsDealerModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDealer} noValidate className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Medical Store / Firm Name *
                </label>
                <input
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Sai Krupa Veterinary Agro Agency"
                  value={dealerForm.firmName}
                  onChange={e => {
                    setDealerForm({ ...dealerForm, firmName: e.target.value });
                    if (dealerErrors.firmName) setDealerErrors(prev => ({ ...prev, firmName: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                    dealerErrors.firmName ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
                {dealerErrors.firmName && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.firmName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Contact Person Name * (Letters Only)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    placeholder="e.g. Ramesh Patil"
                    value={dealerForm.contactName}
                    onChange={e => {
                      setDealerForm({ ...dealerForm, contactName: e.target.value.replace(/[0-9!@#$%^&*()_+=[\]{};:"\\|<>/?~`]/g, '') });
                      if (dealerErrors.contactName) setDealerErrors(prev => ({ ...prev, contactName: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                      dealerErrors.contactName ? 'border-rose-500' : 'border-slate-700'
                    }`}
                  />
                  {dealerErrors.contactName && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.contactName}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Contact Phone * (10 Digits)
                  </label>
                  <div className={`flex items-center bg-slate-800 border rounded-xl overflow-hidden ${
                    dealerErrors.phone ? 'border-rose-500' : 'border-slate-700'
                  }`}>
                    <span className="px-2.5 py-2.5 bg-slate-700/70 text-slate-300 text-xs font-bold border-r border-slate-700">+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={dealerForm.phone}
                      onChange={e => {
                        setDealerForm({ ...dealerForm, phone: extractPhoneDigits(e.target.value) });
                        if (dealerErrors.phone) setDealerErrors(prev => ({ ...prev, phone: '' }));
                      }}
                      className="w-full px-3 py-2.5 bg-transparent text-white text-xs font-mono outline-none"
                    />
                  </div>
                  {dealerErrors.phone && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  maxLength={80}
                  placeholder="e.g. dealer@gmail.com"
                  value={dealerForm.email}
                  onChange={e => {
                    setDealerForm({ ...dealerForm, email: e.target.value.replace(/\s+/g, '').toLowerCase() });
                    if (dealerErrors.email) setDealerErrors(prev => ({ ...prev, email: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                    dealerErrors.email ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
                {dealerErrors.email && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    District * (Letters Only)
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    placeholder="e.g. Ahmednagar / Pune"
                    value={dealerForm.district}
                    onChange={e => {
                      setDealerForm({ ...dealerForm, district: e.target.value.replace(/[0-9!@#$%^&*()_+=[\]{};:"\\|<>/?~`]/g, '') });
                      if (dealerErrors.district) setDealerErrors(prev => ({ ...prev, district: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                      dealerErrors.district ? 'border-rose-500' : 'border-slate-700'
                    }`}
                  />
                  {dealerErrors.district && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.district}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    State *
                  </label>
                  <select
                    value={dealerForm.state}
                    onChange={e => {
                      setDealerForm({ ...dealerForm, state: e.target.value });
                      if (dealerErrors.state) setDealerErrors(prev => ({ ...prev, state: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                      dealerErrors.state ? 'border-rose-500' : 'border-slate-700'
                    }`}
                  >
                    <option value="">-- Select State --</option>
                    {INDIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  {dealerErrors.state && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.state}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Full Shop / Warehouse Address *
                </label>
                <textarea
                  rows={2}
                  maxLength={250}
                  placeholder="e.g. Main Market, Near APMC Market Yard..."
                  value={dealerForm.address}
                  onChange={e => {
                    setDealerForm({ ...dealerForm, address: e.target.value });
                    if (dealerErrors.address) setDealerErrors(prev => ({ ...prev, address: '' }));
                  }}
                  className={`w-full px-3.5 py-2.5 bg-slate-800 border text-white rounded-xl text-xs ${
                    dealerErrors.address ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
                {dealerErrors.address && <p className="text-[10px] text-rose-400 mt-1">{dealerErrors.address}</p>}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDealerModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 text-white text-xs font-bold shadow-lg shadow-sky-500/25"
                >
                  {editingDealer ? 'Save Stockist Details' : 'Register Stockist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT DISEASE SOLUTION                        */}
      {/* ========================================================= */}
      {isDiseaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl my-4 sm:my-8 max-h-[92vh] overflow-y-auto relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  {editingDisease ? 'Edit Disease Solution & Linked Medicines' : 'Add New Disease Solution'}
                </h3>
                <p className="text-xs text-slate-400">Add symptoms, target animals & auto-link recommended ANIMEX medicines</p>
              </div>
              <button
                type="button"
                onClick={() => setIsDiseaseModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDisease} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Disease Name &amp; Common Local Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Milk Fever & Post-Calving Hypocalcemia"
                  value={diseaseForm.name}
                  onChange={e => setDiseaseForm({ ...diseaseForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Health Category
                </label>
                <input
                  type="text"
                  placeholder="e.g. Metabolic & Parturition"
                  value={diseaseForm.category}
                  onChange={e => setDiseaseForm({ ...diseaseForm, category: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Metabolic & Parturition',
                    'Digestive & Rumen System',
                    'Hepatic & Immunity',
                    'Nutritional Deficiency',
                    'Uterine & Fertility',
                    'Udder & Mastitis Care',
                    'Poultry Care',
                  ].map(cat => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setDiseaseForm({ ...diseaseForm, category: cat })}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                        diseaseForm.category === cat
                          ? 'bg-emerald-500 text-white border-emerald-400'
                          : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1.5">
                  Target Animals
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['COW', 'BUFFALO', 'GOAT', 'SHEEP', 'POULTRY', 'HORSE', 'CAMEL', 'PIG', 'PET'] as AnimalType[]).map(animal => (
                    <button
                      type="button"
                      key={animal}
                      onClick={() => toggleDiseaseAnimal(animal)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        diseaseForm.targetAnimals.includes(animal)
                          ? 'bg-orange-500 text-white shadow-md'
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
                  Clinical Summary &amp; Cause
                </label>
                <textarea
                  rows={2}
                  placeholder="Sudden drop in blood calcium level post-calving..."
                  value={diseaseForm.summary}
                  onChange={e => setDiseaseForm({ ...diseaseForm, summary: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Key Diagnostic Symptoms
                </label>
                <textarea
                  rows={2}
                  placeholder="Inability to stand, cold ears, dull eyes, severe milk yield reduction..."
                  value={diseaseForm.symptoms}
                  onChange={e => setDiseaseForm({ ...diseaseForm, symptoms: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              {/* RECOMMENDED ANIMEX MEDICINES AUTO-LINK */}
              <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                    Recommended ANIMEX Medicines (Auto-Show on Website)
                  </label>
                  <span className="text-[10px] font-bold text-slate-400">
                    {diseaseForm.linkedProductIds.length} Selected
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Select which medicines cure/support this disease — they will automatically appear under this disease on the live website!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                  {products.map(prod => {
                    const isLinked = diseaseForm.linkedProductIds.includes(prod.id);
                    return (
                      <button
                        type="button"
                        key={prod.id}
                        onClick={() => toggleDiseaseProduct(prod.id)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                          isLinked
                            ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                            : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isLinked ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-slate-500'
                        }`}>
                          {isLinked && <Check className="w-3 h-3" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{prod.title}</p>
                          <p className="text-[10px] text-slate-400 truncate">{prod.category}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 sticky bottom-0 bg-slate-900 pb-1">
                <button
                  type="button"
                  onClick={() => setIsDiseaseModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-lg shadow-emerald-500/25"
                >
                  {editingDisease ? 'Save Disease & Linked Medicines' : 'Publish Disease Solution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT BLOG                                    */}
      {/* ========================================================= */}
      {isBlogModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl my-4 sm:my-8 max-h-[92vh] overflow-y-auto relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  {editingBlog ? 'Edit Veterinary Article' : 'Publish New Veterinary Article'}
                </h3>
                <p className="text-xs text-slate-400">Farmers' education and animal healthcare guide</p>
              </div>
              <button
                onClick={() => setIsBlogModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 Critical Nutrition Rules to Prevent Milk Fever in Dairy Cattle"
                  value={blogForm.title}
                  onChange={e => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Article Category
                </label>
                <input
                  type="text"
                  placeholder="e.g. Calcium & Lactation"
                  value={blogForm.category}
                  onChange={e => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Calcium & Lactation',
                    'Nutrition & Milk Fat',
                    'Gut & Rumen Health',
                    'Udder Health & Immunity',
                    'Heat Stress & Summer Care',
                    'Liver & Metabolism',
                    'Livestock Nutrition',
                  ].map(cat => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setBlogForm({ ...blogForm, category: cat })}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                        blogForm.category === cat
                          ? 'bg-purple-500 text-white border-purple-400'
                          : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Short Excerpt (Summary)
                </label>
                <textarea
                  rows={2}
                  placeholder="Short 1-2 line overview visible on the article card..."
                  value={blogForm.excerpt}
                  onChange={e => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Full Article Content (Scientific Guidelines &amp; Recommendations)
                </label>
                <textarea
                  rows={4}
                  placeholder="Write detailed veterinary care guidance, product usage & recommendations for farmers..."
                  value={blogForm.content}
                  onChange={e => setBlogForm({ ...blogForm, content: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs"
                />
              </div>

              {/* Blog Cover Image Uploader (Optional — No Default Image) */}
              <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-purple-400" />
                    <span>Article Cover Photo / Infographic (Optional)</span>
                  </label>
                  {blogForm.coverImage && (
                    <button
                      type="button"
                      onClick={() => setBlogForm(prev => ({ ...prev, coverImage: '' }))}
                      className="text-[11px] font-bold text-rose-400 hover:underline"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    {blogForm.coverImage ? (
                      <img
                        src={blogForm.coverImage}
                        alt="Blog Cover"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-600" />
                    )}
                  </div>
                  <label className="flex-1 flex flex-col items-center justify-center border border-dashed border-purple-500/40 hover:border-purple-500 bg-purple-500/5 hover:bg-purple-500/10 rounded-xl p-3 cursor-pointer transition-all">
                    <Upload className="w-4 h-4 text-purple-400 mb-1" />
                    <span className="text-xs font-bold text-white">
                      {blogForm.coverImage ? 'Change Article Cover Image' : 'Upload Article Cover Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBlogImageFile}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <select
                    value={blogForm.coverImage.startsWith('/images/') ? blogForm.coverImage : ''}
                    onChange={e => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-[11px]"
                  >
                    <option value="">-- Preset Farm / Formulation Cover --</option>
                    <option value="/images/animals/cow-dairy-herd.jpg">Sunlit Dairy Cow Herd (Mastitis/Udder)</option>
                    <option value="/images/animals/buffalo-pasture.jpg">Green Pasture Holstein Dairy Cows</option>
                    <option value="/images/animals/goat-farm.jpg">Indian Goat &amp; Sheep Farm</option>
                    <option value="/images/calcimex-gel.jpg">CALCIMEX GEL ADVANCE</option>
                    <option value="/images/milkymex-ds.jpg">MILKYMEX-DS Chelated Minerals</option>
                    <option value="/images/rumen-mex.jpg">RUMEN MEX Digestive Tonic</option>
                    <option value="/images/animex-liv.jpg">ANIMEX LIV Liver Tonic</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Or paste /images/... or https://..."
                    value={blogForm.coverImage.startsWith('data:image') ? '' : blogForm.coverImage}
                    onChange={e => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-[11px]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBlogModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold shadow-lg shadow-purple-500/25"
                >
                  {editingBlog ? 'Save Article Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Quotation PDF Modal */}
      {selectedPreviewQuotation && (
        <QuotationPreviewModal
          quotation={selectedPreviewQuotation}
          companyInfo={companySettings}
          onClose={() => setSelectedPreviewQuotation(null)}
        />
      )}

    </div>
  );
};
export default App;
