export type AnimalType = 'COW' | 'BUFFALO' | 'GOAT' | 'SHEEP' | 'POULTRY' | 'HORSE' | 'CAMEL' | 'PIG' | 'PET';

export interface ProductIngredient {
  name: string;
  quantity: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  sku: string;
  category: string;
  subCategory?: string;
  summary: string;
  description: string;
  targetAnimals: AnimalType[];
  isFeatured: boolean;
  isBestSeller: boolean;
  image: string;
  images?: string[];
  videoUrl?: string;
  variants: string[];
  variantMrps?: Record<string, string>;
  benefits: string[];
  ingredients: ProductIngredient[];
  dosage: string;
  diseases: string[];
  mrp?: string;
  storageInfo?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  subCategories?: string[];
}

export interface Disease {
  id: string;
  name: string;
  slug: string;
  summary: string;
  symptoms: string;
  category: string;
  targetAnimals: AnimalType[];
}

export interface Dealer {
  id: string;
  firmName: string;
  contactName: string;
  phone: string;
  email: string;
  district: string;
  state: string;
  address: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  date: string;
}

export interface Testimonial {
  id: string;
  farmerName: string;
  location: string;
  animalType: string;
  comment: string;
  rating: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  district?: string;
  message: string;
  productId?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string;
}

export interface AdminStats {
  totalProducts: number;
  totalDealers: number;
  pendingDealers: number;
  totalEnquiries: number;
  pendingEnquiries: number;
  totalFarmersServed: string;
  monthlyGrowthRate: string;
}

export type QuotationStatus = 'SENT' | 'ACCEPTED' | 'CONVERTED' | 'REJECTED';

export interface QuotationItem {
  id: string;
  productId?: string;
  sku?: string;
  itemName: string;
  packSize: string;
  hsn?: string;
  mrp?: number;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  discountPercent?: number;
  gstPercent?: number;
  taxAmount?: number;
  amount: number;
  isFree?: boolean;
}

export interface QuotationParty {
  firmName: string;
  contactName?: string;
  phone: string;
  email?: string;
  gstin?: string;
  district?: string;
  state?: string;
  address?: string;
}

export interface QuotationBankDetails {
  bankName: string;
  accountName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
  upiId: string;
}

export interface Quotation {
  id: string;
  quotationNo: string;
  date: string;
  validUntil: string;
  referenceNo?: string;
  subject?: string;
  preparedBy?: string;
  dispatchFrom?: string;
  paymentTerms?: string;
  companyGstin?: string;
  party: QuotationParty;
  items: QuotationItem[];
  subTotal: number;
  discount: number;
  discountLabel?: string;
  gstTotal?: number;
  freightCharges?: number;
  roundOff?: number;
  totalAmount: number;
  amountInWords: string;
  deliveryTime: string;
  transportTerms: string;
  notes?: string;
  termsAndConditions: string;
  bankDetails?: QuotationBankDetails;
  signatoryName?: string;
  signatoryDesignation?: string;
  signatoryImage?: string;
  status: QuotationStatus;
  createdAt: string;
}

export interface PortalAccessUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: string;
  allowedTabs: string[];
  isOwner?: boolean;
  active: boolean;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  reviewerName: string;
  location: string;
  animalType: string;
  rating: number;
  comment: string;
  verified: boolean;
  status: 'APPROVED' | 'PENDING' | 'HIDDEN';
  createdAt: string;
}
