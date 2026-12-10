import React from 'react';
import { Quotation } from '../types';
import { COMPANY_DETAILS } from '../data/seedData';
import { Printer, X, CheckCircle2, MessageSquare } from 'lucide-react';

interface QuotationPreviewModalProps {
  quotation: Quotation;
  companyInfo?: {
    phone?: string;
    email?: string;
    address?: string;
    tollFree?: string;
  };
  onClose: () => void;
}

const STATUS_BADGES: Record<string, string> = {
  SENT: 'bg-white text-sky-700 border-sky-400',
  ACCEPTED: 'bg-white text-emerald-700 border-emerald-500',
  CONVERTED: 'bg-white text-indigo-700 border-indigo-500',
  REJECTED: 'bg-white text-rose-700 border-rose-500',
};

/** Official Pure-White Background Corporate Price Quotation PDF Modal. */
export const QuotationPreviewModal: React.FC<QuotationPreviewModalProps> = ({
  quotation,
  companyInfo,
  onClose,
}) => {
  const handlePrintPdf = () => {
    window.print();
  };

  const displayPhone = (companyInfo?.phone || COMPANY_DETAILS.phone || '8999323908').replace(/^\+?91\s*/, '');
  const displayEmail = companyInfo?.email || COMPANY_DETAILS.email;
  const displayAddress = companyInfo?.address || COMPANY_DETAILS.address;
  const displayTollFree = companyInfo?.tollFree || COMPANY_DETAILS.tollFree;

  const bank = quotation.bankDetails || {
    bankName: 'Indian Overseas Bank',
    accountName: COMPANY_DETAILS.name,
    accountNo: '083602000001131',
    ifsc: 'IOBA0000836',
    branch: 'Kopargaon, Maharashtra',
    upiId: 'animex@sbi',
  };

  const gstTotal = Number(quotation.gstTotal) || 0;
  const freightCharges = Number(quotation.freightCharges) || 0;
  const roundOff = Number(quotation.roundOff) || 0;
  const taxableValue = Math.max(0, (Number(quotation.subTotal) || 0) - (Number(quotation.discount) || 0));

  const buildWhatsAppQuoteUrl = () => {
    const digits = (quotation.party?.phone || '').replace(/[^0-9]/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;

    const itemLines = quotation.items
      .map((it, idx) => {
        const rateStr = it.isFree ? 'FREE / Scheme' : `Rs.${it.pricePerUnit.toFixed(2)} = *Rs.${it.amount.toFixed(2)}*`;
        return `${idx + 1}. *${it.itemName}* (${it.packSize || it.unit}) - Qty: ${it.quantity} ${it.unit} @ ${rateStr}`;
      })
      .join('\n');

    const msg =
      `*OFFICIAL QUOTATION*\n` +
      `*${COMPANY_DETAILS.name}*\n` +
      `CIN: ${COMPANY_DETAILS.cin} | Ph: +91 ${displayPhone}\n\n` +
      `*Quotation No:* ${quotation.quotationNo}\n` +
      `*Date:* ${quotation.date} | *Valid Until:* ${quotation.validUntil}\n` +
      (quotation.referenceNo ? `*Ref No:* ${quotation.referenceNo}\n` : '') +
      `*To:* ${quotation.party?.firmName || 'Valued Partner'}\n\n` +
      `*Product Rate Schedule:*\n${itemLines}\n\n` +
      (quotation.discount > 0 ? `*Discount:* - Rs.${quotation.discount.toFixed(2)}\n` : '') +
      (gstTotal > 0 ? `*GST / Tax:* + Rs.${gstTotal.toFixed(2)}\n` : '') +
      (freightCharges > 0 ? `*Freight / Packing:* + Rs.${freightCharges.toFixed(2)}\n` : '') +
      `*Grand Quoted Total: Rs.${quotation.totalAmount.toFixed(2)}*\n` +
      `_(${quotation.amountInWords})_\n\n` +
      `*Payment Terms:* ${quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI'}\n` +
      `*Delivery Schedule:* ${quotation.deliveryTime}\n` +
      `*Freight / Transport:* ${quotation.transportTerms}\n\n` +
      `Please find our detailed official white-paper Quotation PDF attached. Looking forward to your purchase order!`;

    const base = waPhone ? `https://wa.me/${waPhone}` : `https://wa.me/91${displayPhone}`;
    return `${base}?text=${encodeURIComponent(msg)}`;
  };

  const badgeClass = STATUS_BADGES[quotation.status] || STATUS_BADGES.SENT;
  const partyPhone = quotation.party?.phone?.replace(/^\+?91\s*/, '');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto quotation-print-overlay">
      <div className="bg-white border border-slate-300 rounded-2xl shadow-2xl max-w-4xl w-full p-3 sm:p-6 space-y-4 my-auto max-h-[95vh] overflow-y-auto quotation-print-overlay">
        {/* Top Modal Controls (Light White Bar) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 text-slate-900 no-print">
          <div className="flex items-center justify-between w-full sm:w-auto gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                Official White Quotation Preview
              </h3>
              <span className="bg-slate-100 text-slate-900 border border-slate-300 text-xs font-black px-2.5 py-0.5 rounded-full font-mono">
                {quotation.quotationNo}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <a
              href={buildWhatsAppQuoteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Download PDF / Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="hidden sm:block p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-xl px-3 py-2 no-print">
          Click <strong className="text-slate-900">Download PDF / Print</strong> &rarr; select{' '}
          <strong className="text-slate-900">Save as PDF</strong> to save this crisp pure-white corporate Quotation PDF, then share directly on WhatsApp.
        </p>

        {/* PURE WHITE A4 CORPORATE QUOTATION DOCUMENT */}
        <div className="overflow-x-auto bg-white">
          <div
            id="printable-portal-quotation"
            className="bg-white text-slate-900 px-6 py-6 sm:px-9 sm:py-8 max-w-[820px] w-full mx-auto text-xs min-w-[680px] space-y-4 border border-slate-300"
          >
            {/* 1. Corporate White Letterhead Header */}
            <div className="flex items-start justify-between gap-4 pb-3.5 border-b-2 border-slate-900 bg-white">
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 rounded-lg bg-white border border-slate-300 p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/images/logo.png"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/logo image.jpg';
                    }}
                    alt="ANIMEX Official Logo"
                    className="max-h-14 max-w-full object-contain"
                  />
                </div>
                <div className="space-y-0.5">
                  <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-950 uppercase leading-tight">
                    {COMPANY_DETAILS.name}
                  </h1>
                  <p className="text-[10.5px] font-bold text-slate-700">
                    {COMPANY_DETAILS.tagline} &bull; ISO 9001:2015 &amp; GMP Certified Veterinary Manufacturer
                  </p>
                  <p className="text-[10px] text-slate-600 max-w-md leading-snug">
                    <strong>Regd. Office &amp; Depot:</strong> {displayAddress}
                  </p>
                  <p className="text-[10px] text-slate-700">
                    <strong>Helpline:</strong> +91 {displayPhone}
                    {displayTollFree ? ` | Toll-Free: ${displayTollFree}` : ''} | <strong>Email:</strong> {displayEmail}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <div className="inline-block bg-white text-slate-950 border-2 border-slate-900 text-xs font-black uppercase tracking-widest px-3.5 py-1">
                  Quotation
                </div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                  Commercial Price Offer
                </div>
                <div className="text-[10px] text-slate-700">
                  <span className="font-semibold text-slate-500">CIN:</span>{' '}
                  <strong className="font-mono text-slate-900">{COMPANY_DETAILS.cin}</strong>
                </div>
                {quotation.companyGstin && (
                  <div className="text-[10px] text-slate-700">
                    <span className="font-semibold text-slate-500">GSTIN:</span>{' '}
                    <strong className="font-mono text-slate-900">{quotation.companyGstin}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Two-Column Party Address & Quotation Particulars (Pure White Boxes) */}
            <div className="grid grid-cols-12 gap-3 bg-white">
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-3 space-y-1">
                <div className="text-[9.5px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
                  Quotation To (Customer / Medical Store / Dealer)
                </div>
                <p className="text-sm font-black text-slate-950 pt-0.5">
                  {quotation.party?.firmName || 'Valued Business Partner'}
                </p>
                {quotation.party?.contactName && quotation.party.contactName !== quotation.party.firmName && (
                  <p className="text-[10.5px] text-slate-700">
                    <strong>Attn / Contact Person:</strong> {quotation.party.contactName}
                  </p>
                )}
                {(quotation.party?.address || quotation.party?.district || quotation.party?.state) && (
                  <p className="text-[10.5px] text-slate-700 leading-snug">
                    <strong>Address:</strong>{' '}
                    {[quotation.party.address, quotation.party.district, quotation.party.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[10.5px] text-slate-800 pt-0.5">
                  {partyPhone && (
                    <span>
                      <strong>Mobile / WhatsApp:</strong> +91 {partyPhone}
                    </span>
                  )}
                  {quotation.party?.email && (
                    <span>
                      <strong>Email:</strong> {quotation.party.email}
                    </span>
                  )}
                </div>
                {quotation.party?.gstin && (
                  <p className="text-[10.5px] text-slate-800">
                    <strong>Party GSTIN / DL No:</strong>{' '}
                    <span className="font-mono font-bold">{quotation.party.gstin}</span>
                  </p>
                )}
              </div>

              <div className="col-span-5 bg-white border border-slate-300 rounded-md p-3 space-y-1 text-[10.5px]">
                <div className="text-[9.5px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
                  Quotation Reference Details
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-slate-600 font-semibold">Quotation No:</span>
                  <strong className="text-slate-950 font-mono font-black">{quotation.quotationNo}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Quotation Date:</span>
                  <strong className="text-slate-900">{quotation.date}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Offer Valid Until:</span>
                  <strong className="text-slate-900">{quotation.validUntil}</strong>
                </div>
                {quotation.referenceNo && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-semibold">Inquiry / Ref No:</span>
                    <strong className="text-slate-900">{quotation.referenceNo}</strong>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Prepared By:</span>
                  <strong className="text-slate-900">{quotation.preparedBy || 'Sales Desk'}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Dispatch From:</span>
                  <strong className="text-slate-900">{quotation.dispatchFrom || 'Kopargaon, MH'}</strong>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-600 font-semibold">Quote Status:</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${badgeClass}`}>
                    {quotation.status}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Formal Subject & Salutation (Pure White Bordered Bar) */}
            <div className="bg-white border border-slate-300 rounded-md px-3.5 py-2 space-y-1">
              <p className="text-[11px] font-extrabold text-slate-950">
                Subject: {quotation.subject || 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations'}
              </p>
              <p className="text-[10.5px] text-slate-700 leading-snug">
                Dear Sir / Madam, thanking you for your valued inquiry, we are pleased to offer our best commercial rates and supply terms as detailed below:
              </p>
            </div>

            {/* 4. Complete Itemized Rate Schedule Table (Pure White Background) */}
            <div className="overflow-hidden border border-slate-400 rounded-md bg-white">
              <table className="w-full text-left border-collapse text-[10.5px] bg-white">
                <thead>
                  <tr className="bg-white text-slate-950 border-b-2 border-slate-900 uppercase tracking-wide text-[9.5px] font-black">
                    <th className="py-2 px-2 w-8 text-center border-r border-slate-300">Sr.</th>
                    <th className="py-2 px-2.5 border-r border-slate-300">Product Description &amp; Pack</th>
                    <th className="py-2 px-2 w-16 text-center border-r border-slate-300">HSN</th>
                    <th className="py-2 px-2 w-16 text-right border-r border-slate-300">MRP (₹)</th>
                    <th className="py-2 px-2 w-20 text-center border-r border-slate-300">Qty / Unit</th>
                    <th className="py-2 px-2 w-20 text-right border-r border-slate-300">Rate (₹)</th>
                    <th className="py-2 px-1.5 w-12 text-right border-r border-slate-300">Disc%</th>
                    <th className="py-2 px-1.5 w-12 text-right border-r border-slate-300">GST%</th>
                    <th className="py-2 px-2.5 w-24 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {quotation.items.map((item, idx) => {
                    const discPct = Number(item.discountPercent) || 0;
                    const gstPct = Number(item.gstPercent) || 0;
                    return (
                      <tr key={item.id} className="bg-white">
                        <td className="py-2 px-2 text-center font-bold text-slate-600 border-r border-slate-200">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-2.5 border-r border-slate-200">
                          <div className="font-extrabold text-slate-950 leading-snug">
                            {item.itemName}
                            {item.isFree && (
                              <span className="ml-1.5 text-[8.5px] bg-white text-emerald-700 font-black px-1.5 py-0.5 rounded border border-emerald-500 uppercase">
                                Free / Scheme
                              </span>
                            )}
                          </div>
                          <div className="text-[9.5px] text-slate-600 mt-0.5">
                            Pack: <strong className="text-slate-800">{item.packSize || '-'}</strong>
                            {item.sku ? ` | SKU: ${item.sku}` : ''}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-center font-mono text-slate-700 border-r border-slate-200">
                          {item.hsn || '2309'}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-700 border-r border-slate-200">
                          {item.mrp && Number(item.mrp) > 0 ? Number(item.mrp).toFixed(2) : '-'}
                        </td>
                        <td className="py-2 px-2 text-center font-bold text-slate-900 border-r border-slate-200">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900 border-r border-slate-200">
                          {item.isFree ? '0.00' : Number(item.pricePerUnit || 0).toFixed(2)}
                        </td>
                        <td className="py-2 px-1.5 text-right text-slate-700 border-r border-slate-200">
                          {item.isFree || discPct === 0 ? '-' : `${discPct}%`}
                        </td>
                        <td className="py-2 px-1.5 text-right text-slate-700 border-r border-slate-200">
                          {item.isFree ? '-' : `${gstPct}%`}
                        </td>
                        <td className="py-2 px-2.5 text-right font-black text-slate-950">
                          {item.isFree ? '0.00' : Number(item.amount || 0).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 5. Totals Breakup & Amount in Words (Pure White) */}
            <div className="grid grid-cols-12 gap-3 items-stretch bg-white">
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-3 flex flex-col justify-between space-y-2 text-[10.5px]">
                <div>
                  <p className="text-[9.5px] font-black uppercase tracking-wider text-slate-500">
                    Total Quoted Amount in Words
                  </p>
                  <p className="font-bold text-slate-950 italic mt-0.5">
                    INR {quotation.amountInWords}
                  </p>
                </div>
                {quotation.notes && (
                  <div className="pt-1.5 border-t border-slate-200 text-slate-700">
                    <strong className="text-slate-900">Special Remarks / Scheme Note:</strong> {quotation.notes}
                  </div>
                )}
                <p className="text-[9.5px] text-slate-500 pt-1 border-t border-slate-200">
                  Quality Assurance: All formulations are manufactured under strict GMP &amp; ISO 9001:2015 quality standards.
                </p>
              </div>

              <div className="col-span-5 bg-white border border-slate-400 rounded-md overflow-hidden text-[10.5px]">
                <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                  <span className="font-semibold text-slate-600">Gross / Taxable Sub Total</span>
                  <strong className="text-slate-900">₹ {Number(quotation.subTotal || 0).toFixed(2)}</strong>
                </div>
                {quotation.discount > 0 && (
                  <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200 text-rose-700">
                    <span className="font-semibold">Additional Trade Discount</span>
                    <strong>- ₹ {Number(quotation.discount).toFixed(2)}</strong>
                  </div>
                )}
                {(quotation.discount > 0 || gstTotal > 0) && (
                  <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Net Taxable Value</span>
                    <strong className="text-slate-900">₹ {taxableValue.toFixed(2)}</strong>
                  </div>
                )}
                <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                  <span className="font-semibold text-slate-600">Total GST / Tax</span>
                  <strong className="text-slate-900">
                    {gstTotal > 0 ? `+ ₹ ${gstTotal.toFixed(2)}` : '₹ 0.00 (NIL)'}
                  </strong>
                </div>
                {freightCharges > 0 && (
                  <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Freight &amp; Packing Charges</span>
                    <strong className="text-slate-900">+ ₹ {freightCharges.toFixed(2)}</strong>
                  </div>
                )}
                {roundOff !== 0 && (
                  <div className="flex justify-between px-3 py-1.5 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Round Off</span>
                    <strong className="text-slate-900">
                      {roundOff > 0 ? `+ ₹ ${roundOff.toFixed(2)}` : `- ₹ ${Math.abs(roundOff).toFixed(2)}`}
                    </strong>
                  </div>
                )}
                <div className="flex justify-between items-center px-3 py-2 bg-white border-t-2 border-slate-900 text-slate-950">
                  <span className="font-black uppercase tracking-wide text-[10px]">Grand Quoted Total</span>
                  <span className="text-sm font-black">₹ {Number(quotation.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 6. Commercial Terms & Official Bank Details (Pure White Grid) */}
            <div className="grid grid-cols-12 gap-3 bg-white">
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-3 space-y-1 text-[10px] text-slate-700">
                <p className="text-[9.5px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                  Commercial Terms &amp; Conditions
                </p>
                <ul className="space-y-0.5 list-disc list-inside leading-snug pt-0.5">
                  <li>
                    <strong className="text-slate-900">Payment Terms:</strong>{' '}
                    {quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI against Order Confirmation'}
                  </li>
                  <li>
                    <strong className="text-slate-900">Delivery Schedule:</strong> {quotation.deliveryTime}
                  </li>
                  <li>
                    <strong className="text-slate-900">Transport / Freight:</strong> {quotation.transportTerms}
                  </li>
                  <li>
                    <strong className="text-slate-900">Validity &amp; Supply:</strong> {quotation.termsAndConditions}
                  </li>
                  <li>
                    <strong className="text-slate-900">Jurisdiction:</strong> Subject to Kopargaon / Ahmednagar Jurisdiction only.
                  </li>
                </ul>
              </div>

              <div className="col-span-5 bg-white border border-slate-300 rounded-md p-3 text-[10px] space-y-0.5 text-slate-700">
                <p className="text-[9.5px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                  Bank Details for Order Payment
                </p>
                <p className="pt-0.5">
                  A/C Name: <strong className="text-slate-950">{bank.accountName}</strong>
                </p>
                <p>
                  Bank: <strong className="text-slate-900">{bank.bankName}</strong>
                </p>
                <p>
                  A/C No: <strong className="font-mono text-slate-950">{bank.accountNo}</strong>
                </p>
                <p>
                  IFSC: <strong className="font-mono text-slate-950">{bank.ifsc}</strong>
                </p>
                <p>
                  Branch: <strong className="text-slate-900">{bank.branch}</strong>
                </p>
                <p>
                  UPI ID: <strong className="font-mono text-slate-950">{bank.upiId}</strong>
                </p>
              </div>
            </div>

            {/* 7. Dual Signatory & Acceptance Footer (Pure White) */}
            <div className="pt-3 border-t border-slate-300 grid grid-cols-12 gap-4 items-end bg-white">
              <div className="col-span-6 space-y-1">
                <p className="text-[9.5px] text-slate-500">
                  * This is an official commercial Quotation / Proforma Offer and not a GST Tax Invoice. Final invoice will be generated upon dispatch.
                </p>
                <div className="pt-7">
                  <div className="w-44 border-t border-slate-400 pt-1">
                    <p className="text-[10px] font-bold text-slate-800">Customer Acceptance &amp; Seal</p>
                    <p className="text-[9px] text-slate-500">Authorized Receiver Signature</p>
                  </div>
                </div>
              </div>

              <div className="col-span-6 text-right">
                <p className="text-[10px] font-black uppercase text-slate-950">
                  For {COMPANY_DETAILS.name}
                </p>
                <div className="h-10"></div>
                <div className="w-48 border-t border-slate-900 pt-1 ml-auto text-center">
                  <p className="text-[10px] font-black text-slate-950">Authorized Signatory</p>
                  <p className="text-[9px] text-slate-600">Sales &amp; Institutional Supply Desk</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
