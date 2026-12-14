import React, { useState, useEffect, useMemo } from 'react';
import {
  Quotation,
  QuotationItem,
  QuotationStatus,
  QuotationBankDetails,
  Product,
  Dealer,
  Enquiry,
} from '../types';
import { COMPANY_DETAILS } from '../data/seedData';
import { convertNumberToWords } from '../utils/numberToWords';
import {
  Plus,
  Trash2,
  FileText,
  Search,
  Printer,
  Copy,
  CheckCircle2,
  Users,
  MessageSquare,
  UserPlus,
  Edit3,
  RotateCcw,
} from 'lucide-react';

export interface QuotationPrefillSeed {
  firmName: string;
  contactName?: string;
  phone: string;
  email?: string;
  district?: string;
  rawMessage?: string;
  productId?: string;
  productTitle?: string;
  packSize?: string;
  key: number;
}

interface QuotationManagerProps {
  quotations: Quotation[];
  products: Product[];
  dealers: Dealer[];
  enquiries: Enquiry[];
  prefillSeed?: QuotationPrefillSeed | null;
  defaultCompanyGstin?: string;
  defaultSignatoryName?: string;
  defaultSignatoryDesignation?: string;
  onSaveQuotation: (quote: Quotation, isEdit?: boolean) => void;
  onUpdateQuotationStatus: (id: string, status: QuotationStatus) => void;
  onDeleteQuotation: (id: string) => void;
  onSelectQuotation: (quote: Quotation) => void;
}

const UNIT_OPTIONS = ['Can', 'Bottle', 'Litre', 'Pack', 'Bucket', 'Kg', 'Tube', 'Box', 'Nos'];
const GST_OPTIONS = [0, 5, 12, 18];

const DEFAULT_BANK_DETAILS: QuotationBankDetails = {
  bankName: 'Indian Overseas Bank',
  accountName: COMPANY_DETAILS.name,
  accountNo: '083602000001131',
  ifsc: 'IOBA0000836',
  branch: 'Kopargaon, Maharashtra',
  upiId: 'animex@sbi',
};

const getDefaultValidUntil = (fromDate: string): string => {
  const base = fromDate ? new Date(fromDate) : new Date();
  if (isNaN(base.getTime())) return '';
  base.setDate(base.getDate() + 15);
  return base.toISOString().split('T')[0];
};

const generateNextQuotationNo = (quotations: Quotation[]): string => {
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const q of quotations) {
    const m = (q.quotationNo || '').match(/(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `QTN-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
};

const computeItemAmounts = (item: QuotationItem): QuotationItem => {
  if (item.isFree) {
    return { ...item, taxAmount: 0, amount: 0 };
  }
  const qty = Number(item.quantity) || 0;
  const rate = Number(item.pricePerUnit) || 0;
  const discPct = Math.min(100, Math.max(0, Number(item.discountPercent) || 0));
  const gstPct = Math.max(0, Number(item.gstPercent) || 0);
  const taxable = qty * rate * (1 - discPct / 100);
  const tax = taxable * (gstPct / 100);
  return {
    ...item,
    taxAmount: Math.round((tax + Number.EPSILON) * 100) / 100,
    amount: Math.round((taxable + Number.EPSILON) * 100) / 100,
  };
};

const findMatchingProductForInquiry = (
  products: Product[],
  productId?: string,
  productTitle?: string,
  rawMessage?: string
): Product | undefined => {
  if (productId) {
    const byId = products.find((p) => p.id === productId);
    if (byId) return byId;
  }
  const haystack = `${productTitle || ''} ${rawMessage || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');
  if (!haystack.trim()) return undefined;

  return (
    products.find(
      (p) => productTitle && p.title.toLowerCase().includes(productTitle.toLowerCase())
    ) ||
    products.find((p) => {
      const cleanTitle = p.title.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
      const firstToken = cleanTitle.split(/\s+/)[0] || '';
      const cleanSku = (p.sku || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return (
        haystack.includes(cleanTitle) ||
        (firstToken.length >= 4 && haystack.includes(firstToken)) ||
        (cleanSku.length >= 4 && haystack.replace(/\s+/g, '').includes(cleanSku))
      );
    })
  );
};

/** Full-Access White Corporate Quotation Builder & Editor inside ANIMEX Admin Portal. */
export const QuotationManager: React.FC<QuotationManagerProps> = ({
  quotations,
  products,
  dealers,
  enquiries,
  prefillSeed,
  defaultCompanyGstin = '',
  defaultSignatoryName = 'Karan Vijay Rahane',
  defaultSignatoryDesignation = 'Director — Sales & Supply',
  onSaveQuotation,
  onUpdateQuotationStatus,
  onDeleteQuotation,
  onSelectQuotation,
}) => {
  const [subView, setSubView] = useState<'create' | 'list'>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [partyMode, setPartyMode] = useState<'enquiry' | 'dealer' | 'custom'>('custom');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>('');
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');

  const [partyForm, setPartyForm] = useState({
    firmName: '',
    contactName: '',
    phone: '',
    email: '',
    gstin: '',
    district: '',
    state: 'Maharashtra',
    address: '',
  });

  const today = new Date().toISOString().split('T')[0];
  const [quotationNo, setQuotationNo] = useState<string>(() => generateNextQuotationNo(quotations));
  const [date, setDate] = useState<string>(today);
  const [validUntil, setValidUntil] = useState<string>(() => getDefaultValidUntil(today));
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [subject, setSubject] = useState<string>('Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations');
  const [preparedBy, setPreparedBy] = useState<string>('Sales & Institutional Desk');
  const [dispatchFrom, setDispatchFrom] = useState<string>('Kopargaon Depot, Maharashtra');
  const [paymentTerms, setPaymentTerms] = useState<string>('100% Advance via NEFT / RTGS / UPI');
  const [companyGstin, setCompanyGstin] = useState<string>(defaultCompanyGstin);
  const [deliveryTime, setDeliveryTime] = useState<string>('Within 2-4 Working Days');
  const [transportTerms, setTransportTerms] = useState<string>('As Actual / Free on Bulk Orders');
  const [discount, setDiscount] = useState<number>(0);
  const [discountLabel, setDiscountLabel] = useState<string>('Special Trade Discount (Flat)');
  const [freightCharges, setFreightCharges] = useState<number>(0);
  const [applyRoundOff, setApplyRoundOff] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('');
  const [termsAndConditions, setTermsAndConditions] = useState<string>(
    '1. Quoted dealer rates are valid until the validity date mentioned. 2. Dispatch starts upon order confirmation & advance UPI/NEFT. 3. Goods once sold will not be taken back unless damaged in transit.'
  );
  const [bankDetails, setBankDetails] = useState<QuotationBankDetails>(DEFAULT_BANK_DETAILS);
  const [showBankEditor, setShowBankEditor] = useState<boolean>(false);
  const [signatoryName, setSignatoryName] = useState<string>(defaultSignatoryName);
  const [signatoryDesignation, setSignatoryDesignation] = useState<string>(defaultSignatoryDesignation);
  const [signatoryImage, setSignatoryImage] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const makeBlankItem = (prod?: Product, packOverride?: string): QuotationItem => {
    const chosen = prod || products[0];
    const pack = packOverride || chosen?.variants?.[0] || '1 Litre Bottle';
    return {
      id: `qi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: chosen?.id || '',
      sku: chosen?.sku || '',
      itemName: chosen?.title || '',
      packSize: pack,
      hsn: '2309',
      mrp: 0,
      quantity: 1,
      unit: pack.toLowerCase().includes('can') || pack.toLowerCase().includes('ltr') ? 'Can' : 'Bottle',
      pricePerUnit: 0,
      discountPercent: 0,
      gstPercent: 0,
      taxAmount: 0,
      amount: 0,
    };
  };

  const [items, setItems] = useState<QuotationItem[]>(() => [makeBlankItem()]);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const resetBuilder = () => {
    setEditingId(null);
    setPartyMode('custom');
    setSelectedEnquiryId('');
    setSelectedDealerId('');
    setPartyForm({
      firmName: '',
      contactName: '',
      phone: '',
      email: '',
      gstin: '',
      district: '',
      state: 'Maharashtra',
      address: '',
    });
    const nowDate = new Date().toISOString().split('T')[0];
    setQuotationNo(generateNextQuotationNo(quotations));
    setDate(nowDate);
    setValidUntil(getDefaultValidUntil(nowDate));
    setReferenceNo('');
    setSubject('Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations');
    setPreparedBy('Sales & Institutional Desk');
    setDispatchFrom('Kopargaon Depot, Maharashtra');
    setPaymentTerms('100% Advance via NEFT / RTGS / UPI');
    setDeliveryTime('Within 2-4 Working Days');
    setTransportTerms('As Actual / Free on Bulk Orders');
    setDiscount(0);
    setFreightCharges(0);
    setNotes('');
    setItems([makeBlankItem()]);
    setFormError('');
  };

  // Auto-populate whenever user clicks "Quote PDF" from Customer Inquiries
  useEffect(() => {
    if (!prefillSeed) return;
    setEditingId(null);
    setSubView('create');
    setPartyMode('custom');
    setPartyForm({
      firmName: prefillSeed.firmName || '',
      contactName: prefillSeed.contactName || '',
      phone: prefillSeed.phone || '',
      email: prefillSeed.email || '',
      gstin: '',
      district: prefillSeed.district || '',
      state: 'Maharashtra',
      address: '',
    });
    setReferenceNo('Website Customer Inquiry');

    const matchedProd = findMatchingProductForInquiry(
      products,
      prefillSeed.productId,
      prefillSeed.productTitle,
      prefillSeed.rawMessage
    );
    if (matchedProd) {
      setItems([makeBlankItem(matchedProd, prefillSeed.packSize)]);
    } else if (prefillSeed.productTitle) {
      setItems([
        {
          id: `qi-${Date.now()}`,
          productId: '',
          sku: '',
          itemName: prefillSeed.productTitle,
          packSize: prefillSeed.packSize || 'Standard Pack',
          hsn: '2309',
          mrp: 0,
          quantity: 1,
          unit: 'Can',
          pricePerUnit: 0,
          discountPercent: 0,
          gstPercent: 0,
          taxAmount: 0,
          amount: 0,
        },
      ]);
    }
  }, [prefillSeed?.key]);

  const applyEnquirySelection = (enqId: string) => {
    setSelectedEnquiryId(enqId);
    const enq = enquiries.find((x) => x.id === enqId);
    if (!enq) return;

    setPartyForm({
      firmName: enq.name,
      contactName: enq.name,
      phone: enq.phone,
      email: enq.email || '',
      gstin: '',
      district: enq.district || '',
      state: 'Maharashtra',
      address: '',
    });
    setReferenceNo(`INQ-${enq.id}`);

    const packMatch = enq.message?.match(/Pack Size:\s*([^|(]+)/i);
    const matchedProd = findMatchingProductForInquiry(
      products,
      enq.productId,
      undefined,
      enq.message
    );
    if (matchedProd) {
      setItems([makeBlankItem(matchedProd, packMatch ? packMatch[1].trim() : undefined)]);
    }
  };

  const applyDealerSelection = (dealerId: string) => {
    setSelectedDealerId(dealerId);
    const d = dealers.find((x) => x.id === dealerId);
    if (!d) return;
    setPartyForm({
      firmName: d.firmName,
      contactName: d.contactName,
      phone: d.phone,
      email: d.email || '',
      gstin: '',
      district: d.district,
      state: d.state || 'Maharashtra',
      address: d.address,
    });
    setReferenceNo(`DLR-${d.id}`);
  };

  const updateItem = (idx: number, patch: Partial<QuotationItem>) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        return computeItemAmounts({ ...item, ...patch });
      })
    );
  };

  const handleSelectProduct = (idx: number, prodId: string) => {
    if (!prodId) {
      updateItem(idx, { productId: '', sku: '', itemName: '' });
      return;
    }
    const prod = products.find((p) => p.id === prodId);
    if (!prod) return;
    updateItem(idx, {
      productId: prod.id,
      sku: prod.sku || '',
      itemName: prod.title,
      packSize: prod.variants?.[0] || '1 Litre Bottle',
    });
  };

  const subTotal = useMemo(
    () => items.reduce((sum, it) => sum + (it.isFree ? 0 : Number(it.amount) || 0), 0),
    [items]
  );

  const gstTotal = useMemo(() => {
    const rawTax = items.reduce((sum, it) => sum + (it.isFree ? 0 : Number(it.taxAmount) || 0), 0);
    if (subTotal <= 0 || Number(discount) <= 0) return Math.round((rawTax + Number.EPSILON) * 100) / 100;
    const discountFactor = Math.max(0, subTotal - (Number(discount) || 0)) / subTotal;
    return Math.round((rawTax * discountFactor + Number.EPSILON) * 100) / 100;
  }, [items, subTotal, discount]);

  const rawTotal = Math.max(
    0,
    subTotal - (Number(discount) || 0) + gstTotal + (Number(freightCharges) || 0)
  );
  const roundedTotal = applyRoundOff ? Math.round(rawTotal) : Math.round((rawTotal + Number.EPSILON) * 100) / 100;
  const roundOff = Math.round(((roundedTotal - rawTotal) + Number.EPSILON) * 100) / 100;
  const totalAmount = roundedTotal;

  const handleCreateQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!partyForm.firmName.trim()) {
      setFormError('Please enter Party / Customer / Medical Store Name.');
      return;
    }
    const validItems = items
      .filter((it) => it.itemName.trim() && Number(it.quantity) > 0)
      .map(computeItemAmounts);
    if (validItems.length === 0) {
      setFormError('Please add at least one Product with valid quantity.');
      return;
    }

    const existing = editingId ? quotations.find((q) => q.id === editingId) : undefined;
    const newQuote: Quotation = {
      id: existing ? existing.id : `qtn-${Date.now()}`,
      quotationNo: quotationNo.trim() || generateNextQuotationNo(quotations),
      date,
      validUntil,
      referenceNo: referenceNo.trim(),
      subject: subject.trim() || 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations',
      preparedBy: preparedBy.trim() || 'Sales & Institutional Desk',
      dispatchFrom: dispatchFrom.trim() || 'Kopargaon Depot, Maharashtra',
      paymentTerms: paymentTerms.trim() || '100% Advance via NEFT / RTGS / UPI',
      companyGstin: companyGstin.trim(),
      party: {
        firmName: partyForm.firmName.trim(),
        contactName: partyForm.contactName.trim(),
        phone: partyForm.phone.trim(),
        email: partyForm.email.trim(),
        gstin: partyForm.gstin.trim(),
        district: partyForm.district.trim(),
        state: partyForm.state.trim() || 'Maharashtra',
        address: partyForm.address.trim(),
      },
      items: validItems,
      subTotal,
      discount: Number(discount) || 0,
      discountLabel: discountLabel.trim() || 'Special Trade Discount (Flat)',
      gstTotal,
      freightCharges: Number(freightCharges) || 0,
      roundOff,
      totalAmount,
      amountInWords: convertNumberToWords(totalAmount),
      deliveryTime: deliveryTime.trim() || 'Within 2-4 Working Days',
      transportTerms: transportTerms.trim() || 'As Actual',
      notes: notes.trim(),
      termsAndConditions: termsAndConditions.trim(),
      bankDetails: { ...bankDetails },
      signatoryName: signatoryName.trim() || defaultSignatoryName,
      signatoryDesignation: signatoryDesignation.trim() || defaultSignatoryDesignation,
      signatoryImage: signatoryImage || undefined,
      status: existing ? existing.status : 'SENT',
      createdAt: existing ? existing.createdAt : new Date().toISOString().split('T')[0],
    };

    const wasEdit = Boolean(editingId);
    onSaveQuotation(newQuote, wasEdit);
    onSelectQuotation(newQuote);
    setEditingId(null);
    if (!wasEdit) {
      setQuotationNo(generateNextQuotationNo([newQuote, ...quotations]));
      setNotes('');
    }
  };

  const loadQuotationIntoForm = (q: Quotation, asEdit: boolean) => {
    setEditingId(asEdit ? q.id : null);
    setPartyMode('custom');
    setPartyForm({
      firmName: q.party.firmName || '',
      contactName: q.party.contactName || '',
      phone: q.party.phone || '',
      email: q.party.email || '',
      gstin: q.party.gstin || '',
      district: q.party.district || '',
      state: q.party.state || 'Maharashtra',
      address: q.party.address || '',
    });
    setQuotationNo(asEdit ? q.quotationNo : generateNextQuotationNo(quotations));
    setDate(asEdit ? q.date : new Date().toISOString().split('T')[0]);
    setValidUntil(asEdit ? q.validUntil : getDefaultValidUntil(new Date().toISOString().split('T')[0]));
    setReferenceNo(q.referenceNo || '');
    setSubject(q.subject || 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations');
    setPreparedBy(q.preparedBy || 'Sales & Institutional Desk');
    setDispatchFrom(q.dispatchFrom || 'Kopargaon Depot, Maharashtra');
    setPaymentTerms(q.paymentTerms || '100% Advance via NEFT / RTGS / UPI');
    setCompanyGstin(q.companyGstin || defaultCompanyGstin);
    setItems(
      q.items.map((it) =>
        computeItemAmounts({
          ...it,
          id: asEdit ? it.id : `qi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          hsn: it.hsn || '2309',
          mrp: it.mrp || 0,
          discountPercent: it.discountPercent || 0,
          gstPercent: it.gstPercent || 0,
        })
      )
    );
    setDiscount(q.discount || 0);
    setDiscountLabel(q.discountLabel || 'Special Trade Discount (Flat)');
    setFreightCharges(q.freightCharges || 0);
    setDeliveryTime(q.deliveryTime);
    setTransportTerms(q.transportTerms);
    setNotes(q.notes || '');
    if (q.termsAndConditions) setTermsAndConditions(q.termsAndConditions);
    if (q.bankDetails) setBankDetails(q.bankDetails);
    setSignatoryName(q.signatoryName || defaultSignatoryName);
    setSignatoryDesignation(q.signatoryDesignation || defaultSignatoryDesignation);
    setSignatoryImage(q.signatoryImage || '');
    setSubView('create');
  };

  const filteredQuotes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return quotations;
    return quotations.filter(
      (qt) =>
        qt.quotationNo.toLowerCase().includes(q) ||
        qt.party?.firmName?.toLowerCase().includes(q) ||
        qt.party?.phone?.includes(q) ||
        qt.party?.district?.toLowerCase().includes(q)
    );
  }, [quotations, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-orange-950/30 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-400" />
            <span>Official White Corporate Quotation &amp; Estimate PDF</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Complete B2B quotation builder (HSN, MRP, Discount, GST, Freight, Bank Details &amp; Pure White A4 Print PDF).
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSubView('create')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              subView === 'create'
                ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Edit Quotation' : 'Create Quotation'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('list')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              subView === 'list'
                ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Saved Quotes ({quotations.length})</span>
          </button>
        </div>
      </div>

      {subView === 'create' ? (
        <form
          onSubmit={handleCreateQuotation}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6 shadow-xl"
        >
          {editingId && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-200 text-xs font-bold">
              <span>Editing saved Quotation ({quotationNo})</span>
              <button
                type="button"
                onClick={resetBuilder}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Start New Quote</span>
              </button>
            </div>
          )}

          {formError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold">
              {formError}
            </div>
          )}

          {/* Top Grid: Party Details & Quote Metadata */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
                  1. Party / Customer / Medical Store Details
                </span>
                <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPartyMode('enquiry')}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 ${
                      partyMode === 'enquiry' ? 'bg-amber-500 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>From Inquiry</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPartyMode('dealer')}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 ${
                      partyMode === 'dealer' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Users className="w-3 h-3" />
                    <span>Saved Dealer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPartyMode('custom')}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 ${
                      partyMode === 'custom' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>Manual Entry</span>
                  </button>
                </div>
              </div>

              {partyMode === 'enquiry' && (
                <select
                  value={selectedEnquiryId}
                  onChange={(e) => applyEnquirySelection(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                >
                  <option value="">-- Pick Customer Inquiry to Auto-Fill --</option>
                  {enquiries.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name} ({eq.phone}) — {eq.message.slice(0, 60)}
                    </option>
                  ))}
                </select>
              )}

              {partyMode === 'dealer' && (
                <select
                  value={selectedDealerId}
                  onChange={(e) => applyDealerSelection(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                >
                  <option value="">-- Pick Registered Stockist / Dealer --</option>
                  {dealers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.firmName} ({d.district}, {d.state})
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Firm / Medical Store Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shri Krushna Vet & Agro"
                    value={partyForm.firmName}
                    onChange={(e) => setPartyForm({ ...partyForm, firmName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Contact Person (Attn)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Nilesh Rahane"
                    value={partyForm.contactName}
                    onChange={(e) => setPartyForm({ ...partyForm, contactName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    WhatsApp / Mobile Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 9021590368"
                    value={partyForm.phone}
                    onChange={(e) => setPartyForm({ ...partyForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Customer Email (Opt.)
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. customer@gmail.com"
                    value={partyForm.email}
                    onChange={(e) => setPartyForm({ ...partyForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    City / District
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kopargaon, Ahmednagar"
                    value={partyForm.district}
                    onChange={(e) => setPartyForm({ ...partyForm, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Maharashtra"
                    value={partyForm.state}
                    onChange={(e) => setPartyForm({ ...partyForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Full Shop / Delivery Address
                  </label>
                  <input
                    type="text"
                    placeholder="Shop No, Road, Taluka, Pincode"
                    value={partyForm.address}
                    onChange={(e) => setPartyForm({ ...partyForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Party GSTIN / Drug Lic No. (Opt.)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 27ABCDE1234F1Z5"
                    value={partyForm.gstin}
                    onChange={(e) => setPartyForm({ ...partyForm, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400 block">
                2. Quotation Particulars &amp; Supply Terms
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Quote No</label>
                  <input
                    type="text"
                    value={quotationNo}
                    onChange={(e) => setQuotationNo(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-orange-400 font-mono text-xs font-black"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Quote Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setValidUntil(getDefaultValidUntil(e.target.value));
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Valid Until</label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Reference / Inquiry No</label>
                  <input
                    type="text"
                    placeholder="e.g. Phone Call / WhatsApp / Direct"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Prepared By</label>
                  <input
                    type="text"
                    value={preparedBy}
                    onChange={(e) => setPreparedBy(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Payment Terms</label>
                  <input
                    type="text"
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Dispatch From</label>
                  <input
                    type="text"
                    value={dispatchFrom}
                    onChange={(e) => setDispatchFrom(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Delivery Time</label>
                  <input
                    type="text"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Transport / Freight</label>
                  <input
                    type="text"
                    value={transportTerms}
                    onChange={(e) => setTransportTerms(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Quotation Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">ANIMEX GSTIN (Opt.)</label>
                  <input
                    type="text"
                    placeholder="e.g. 27ABCDE1234F1Z5 (Leave blank if GST Nil)"
                    value={companyGstin}
                    onChange={(e) => setCompanyGstin(e.target.value.toUpperCase())}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Quoted Products Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                3. Products, HSN, MRP, Rates, Discount &amp; GST
              </span>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, makeBlankItem()])}
                className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/30 text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const selectedProd = products.find((p) => p.id === item.productId);
                const variantOptions = selectedProd?.variants || [];
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-slate-950/60 p-3 rounded-xl border border-slate-800"
                  >
                    <div className="sm:col-span-3">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                        Formulation / Product
                      </label>
                      <select
                        value={item.productId}
                        onChange={(e) => handleSelectProduct(idx, e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                      >
                        <option value="">-- Custom Product Name --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                      {!item.productId && (
                        <input
                          type="text"
                          placeholder="Type Product Name"
                          value={item.itemName}
                          onChange={(e) => updateItem(idx, { itemName: e.target.value })}
                          className="mt-1.5 w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Pack Size</label>
                      {variantOptions.length > 0 ? (
                        <select
                          value={variantOptions.includes(item.packSize) ? item.packSize : '__custom__'}
                          onChange={(e) =>
                            updateItem(idx, {
                              packSize: e.target.value === '__custom__' ? '' : e.target.value,
                            })
                          }
                          className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sky-300 text-xs font-bold"
                        >
                          {variantOptions.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                          <option value="__custom__">Custom Pack</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          placeholder="e.g. 1 Litre"
                          value={item.packSize}
                          onChange={(e) => updateItem(idx, { packSize: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sky-300 text-xs font-bold"
                        />
                      )}
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">HSN</label>
                      <input
                        type="text"
                        value={item.hsn || '2309'}
                        onChange={(e) => updateItem(idx, { hsn: e.target.value })}
                        className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">MRP (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.mrp || 0}
                        onChange={(e) => updateItem(idx, { mrp: Number(e.target.value) })}
                        className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                        className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-black"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Unit</label>
                      <select
                        value={item.unit}
                        onChange={(e) => updateItem(idx, { unit: e.target.value })}
                        className="w-full px-1.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Rate (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        disabled={!!item.isFree}
                        value={item.isFree ? 0 : item.pricePerUnit}
                        onChange={(e) => updateItem(idx, { pricePerUnit: Number(e.target.value) })}
                        className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-orange-300 text-xs font-black"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Disc%</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        disabled={!!item.isFree}
                        value={item.isFree ? 0 : item.discountPercent || 0}
                        onChange={(e) => updateItem(idx, { discountPercent: Number(e.target.value) })}
                        className="w-full px-2 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">GST%</label>
                      <select
                        disabled={!!item.isFree}
                        value={item.isFree ? 0 : item.gstPercent || 0}
                        onChange={(e) => updateItem(idx, { gstPercent: Number(e.target.value) })}
                        className="w-full px-1.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                      >
                        {GST_OPTIONS.map((g) => (
                          <option key={g} value={g}>
                            {g}%
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-12 flex items-center justify-between gap-2 pt-1 border-t border-slate-800/70">
                      <div className="text-[11px] text-slate-400">
                        Line Taxable Amount: <strong className="text-white">₹ {item.amount.toFixed(2)}</strong>
                        {(item.taxAmount || 0) > 0 && (
                          <span className="ml-2 text-emerald-400">(+ GST ₹ {Number(item.taxAmount).toFixed(2)})</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateItem(idx, { isFree: !item.isFree })}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black border ${
                            item.isFree
                              ? 'bg-emerald-500 text-white border-emerald-400'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                          title="Free Scheme"
                        >
                          FREE SCHEME
                        </button>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                            title="Remove Product Row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Terms, Bank Details & Commercial Totals */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-3 border-t border-slate-800">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Terms &amp; Conditions
                </label>
                <textarea
                  rows={2}
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Special Remarks / Scheme Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Buy 10 Cans get 1 Can Free — valid for this week only"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                />
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300">
                    Bank Details on PDF ({bankDetails.bankName} — {bankDetails.accountNo})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBankEditor(!showBankEditor)}
                    className="text-[11px] font-bold text-orange-400 hover:underline"
                  >
                    {showBankEditor ? 'Hide Bank Editor' : 'Edit Bank / UPI Details'}
                  </button>
                </div>
                {showBankEditor && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Bank Name"
                      value={bankDetails.bankName}
                      onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Account Holder Name"
                      value={bankDetails.accountName}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountName: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Account Number"
                      value={bankDetails.accountNo}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountNo: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                    />
                    <input
                      type="text"
                      placeholder="IFSC Code"
                      value={bankDetails.ifsc}
                      onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value.toUpperCase() })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Branch"
                      value={bankDetails.branch}
                      onChange={(e) => setBankDetails({ ...bankDetails, branch: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="UPI ID"
                      value={bankDetails.upiId}
                      onChange={(e) => setBankDetails({ ...bankDetails, upiId: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2.5">
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>Sub Total</span>
                <span className="text-white">₹ {subTotal.toFixed(2)}</span>
              </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-400">Flat Trade Discount (₹)</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-28 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-white text-right font-bold"
                    />
                  </div>
                  {discount > 0 && (
                    <input
                      type="text"
                      placeholder="Discount reason (e.g. Special Introductory Discount (Flat))"
                      value={discountLabel}
                      onChange={(e) => setDiscountLabel(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-200 text-[11px]"
                    />
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
                  <input
                    type="text"
                    placeholder="Signatory Name (e.g. Karan Vijay Rahane)"
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-[11px]"
                  />
                  <input
                    type="text"
                    placeholder="Designation (e.g. Director — Sales & Supply)"
                    value={signatoryDesignation}
                    onChange={(e) => setSignatoryDesignation(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-[11px]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <label className="cursor-pointer hover:text-orange-400 font-bold">
                    <span>{signatoryImage ? '✓ Digital Signature Loaded (Change)' : '+ Upload Scanned Signature Image (Opt.)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onloadend = () => setSignatoryImage(String(reader.result || ''));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {signatoryImage && (
                    <button
                      type="button"
                      onClick={() => setSignatoryImage('')}
                      className="text-rose-400 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>Total GST / Tax</span>
                <span className="text-emerald-400">+ ₹ {gstTotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Freight &amp; Packing (₹)</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={freightCharges}
                  onChange={(e) => setFreightCharges(Number(e.target.value))}
                  className="w-28 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-white text-right font-bold"
                />
              </div>
              <label className="flex items-center justify-between text-xs font-bold text-slate-400 cursor-pointer">
                <span className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={applyRoundOff}
                    onChange={(e) => setApplyRoundOff(e.target.checked)}
                    className="rounded border-slate-600"
                  />
                  <span>Auto Round Off</span>
                </span>
                <span className="text-slate-300">
                  {roundOff >= 0 ? `+ ₹ ${roundOff.toFixed(2)}` : `- ₹ ${Math.abs(roundOff).toFixed(2)}`}
                </span>
              </label>

              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <span className="text-sm font-black text-white">Grand Quoted Total</span>
                <span className="text-xl font-black text-orange-400">₹ {totalAmount.toFixed(2)}</span>
              </div>
              <p className="text-[11px] italic text-slate-400">
                "{convertNumberToWords(totalAmount)}"
              </p>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{editingId ? 'Update & Open White Quotation PDF' : 'Save & Generate White Quotation PDF'}</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        /* SAVED QUOTATIONS LIST */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Quote No, Party Name, Mobile, or City..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
            />
          </div>

          {filteredQuotes.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-sm font-bold">No quotations created yet. Click "Create Quotation" above to make one!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 text-slate-400 uppercase text-[10px] font-extrabold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">Quote No</th>
                    <th className="py-3 px-3">Party / Customer</th>
                    <th className="py-3 px-3">Products</th>
                    <th className="py-3 px-3">Estimated Total</th>
                    <th className="py-3 px-3">Valid Until</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredQuotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-black text-orange-400 font-mono">{q.quotationNo}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-white">{q.party?.firmName}</div>
                        <div className="text-[10px] text-slate-400">
                          {[q.party?.phone, q.party?.district].filter(Boolean).join(' • ')}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {q.items.map((i) => `${i.itemName.split('(')[0].trim()} (${i.quantity})`).join(', ')}
                      </td>
                      <td className="py-3 px-3 font-black text-emerald-400">
                        ₹ {q.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3 text-slate-400">{q.validUntil}</td>
                      <td className="py-3 px-3">
                        <select
                          value={q.status}
                          onChange={(e) => onUpdateQuotationStatus(q.id, e.target.value as QuotationStatus)}
                          className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold"
                        >
                          <option value="SENT">SENT</option>
                          <option value="ACCEPTED">ACCEPTED</option>
                          <option value="CONVERTED">CONVERTED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectQuotation(q)}
                            className="px-2.5 py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/30 font-bold text-[11px] flex items-center gap-1"
                            title="Open White Quotation PDF & WhatsApp Share"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PDF / Share</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => loadQuotationIntoForm(q, true)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300 border border-slate-700"
                            title="Edit Quotation"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => loadQuotationIntoForm(q, false)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                            title="Duplicate Quote"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteQuotation(q.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
