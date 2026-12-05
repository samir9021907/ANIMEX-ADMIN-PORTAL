import React from 'react';
import { Quotation } from '../types';
import { COMPANY_DETAILS } from '../data/seedData';
import { Printer, X, CheckCircle2, MessageSquare } from 'lucide-react';

interface QuotationPreviewModalProps {
  quotation: Quotation;
  onClose: () => void;
}

const STATUS_BADGES: Record<string, string> = {
  SENT: 'bg-sky-50 text-sky-700 border-sky-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CONVERTED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

/** Official Corporate Letterhead Price Quotation PDF Modal (distinct from Tax Invoice). */
export const QuotationPreviewModal: React.FC<QuotationPreviewModalProps> = ({
  quotation,
  onClose,
}) => {
  const handlePrintPdf = () => {
    window.print();
  };

  const buildWhatsAppQuoteUrl = () => {
    const digits = (quotation.party?.phone || '').replace(/[^0-9]/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;

    const itemLines = quotation.items
      .map(
        (it, idx) =>
          `${idx + 1}. *${it.itemName}* (${it.packSize || it.unit}) - Qty: ${it.quantity} x Rs.${it.pricePerUnit.toFixed(2)} = *Rs.${it.amount.toFixed(2)}*`
      )
      .join('\n');

    const msg =
      `*OFFICIAL PRICE QUOTATION*\n` +
      `*${COMPANY_DETAILS.name}*\n` +
      `CIN: ${COMPANY_DETAILS.cin} | Ph: +91 ${COMPANY_DETAILS.phone}\n\n` +
      `*Quotation Ref:* ${quotation.quotationNo}\n` +
      `*Date:* ${quotation.date} | *Valid Until:* ${quotation.validUntil}\n` +
      `*Prepared For:* ${quotation.party?.firmName || 'Valued Partner'}\n\n` +
      `*Quoted Formulations:*\n${itemLines}\n\n` +
      (quotation.discount > 0 ? `*Special Trade Discount:* - Rs.${quotation.discount.toFixed(2)}\n` : '') +
      `*Total Quoted Value: Rs.${quotation.totalAmount.toFixed(2)}*\n` +
      `_(${quotation.amountInWords})_\n\n` +
      `*Delivery Schedule:* ${quotation.deliveryTime}\n` +
      `*Freight / Transport:* ${quotation.transportTerms}\n\n` +
      `Please find our detailed official Quotation PDF attached. Looking forward to your valued purchase order!`;

    const base = waPhone ? `https://wa.me/${waPhone}` : `https://wa.me/91${COMPANY_DETAILS.phone}`;
    return `${base}?text=${encodeURIComponent(msg)}`;
  };

  const badgeClass = STATUS_BADGES[quotation.status] || STATUS_BADGES.SENT;
  const partyPhone = quotation.party?.phone?.replace(/^\+?91\s*/, '');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto quotation-print-overlay">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-w-4xl w-full p-3 sm:p-6 space-y-4 my-auto max-h-[95vh] overflow-y-auto quotation-print-overlay">
        {/* Top Modal Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3 text-white no-print">
          <div className="flex items-center justify-between w-full sm:w-auto gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-extrabold text-sm sm:text-base">
                Corporate Quotation PDF Preview
              </h3>
              <span className="bg-orange-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full">
                {quotation.quotationNo}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden p-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <a
              href={buildWhatsAppQuoteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Download PDF / Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="hidden sm:block p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-300 bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2 no-print">
          Click <strong className="text-orange-400">Download PDF / Print</strong> &rarr; choose{' '}
          <strong className="text-white">Save as PDF</strong> to download this official letterhead Quotation PDF, then send directly on WhatsApp!
        </p>

        {/* EXECUTIVE CORPORATE LETTERHEAD QUOTATION DOCUMENT */}
        <div className="overflow-x-auto">
          <div
            id="printable-portal-quotation"
            className="bg-white text-slate-800 px-6 py-7 sm:px-10 sm:py-9 max-w-[820px] w-full mx-auto rounded-lg shadow-2xl text-xs min-w-[660px] space-y-5 border border-slate-200"
          >
            {/* 1. Corporate Letterhead Header */}
            <div className="flex items-start justify-between gap-5 pb-4 border-b-[3px] border-[#0F4C81]">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src="/images/logo.png"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/logo image.jpg';
                    }}
                    alt="ANIMEX Official Logo"
                    className="max-h-16 max-w-full object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight text-[#0F4C81] uppercase leading-snug">
                    {COMPANY_DETAILS.name}
                  </h1>
                  <p className="text-[11px] font-bold text-[#F97316] tracking-wide mt-0.5">
                    {COMPANY_DETAILS.tagline} &bull; ISO 9001:2015 &amp; GMP Certified
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1 max-w-md leading-relaxed">
                    {COMPANY_DETAILS.address}
                  </p>
                </div>
              </div>

              <div className="text-right text-[10px] text-slate-600 space-y-0.5 shrink-0">
                <div className="inline-block bg-[#0F4C81] text-white text-[11px] font-black uppercase tracking-widest px-3.5 py-1 rounded-md mb-1.5">
                  Price Quotation
                </div>
                <div>
                  <span className="font-semibold text-slate-500">CIN:</span>{' '}
                  <strong className="text-slate-800">{COMPANY_DETAILS.cin}</strong>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Helpline:</span>{' '}
                  <strong className="text-[#0F4C81]">+91 {COMPANY_DETAILS.phone}</strong>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Email:</span>{' '}
                  <strong className="text-slate-800">{COMPANY_DETAILS.email}</strong>
                </div>
              </div>
            </div>

            {/* Dual Accent Strip */}
            <div className="h-1 w-full bg-gradient-to-r from-[#0F4C81] via-[#F97316] to-emerald-600 rounded-full -mt-3"></div>

            {/* 2. Party Address Block & Quotation Reference Metadata */}
            <div className="grid grid-cols-12 gap-6 pt-1">
              <div className="col-span-7 space-y-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  To / Prepared For:
                </p>
                <p className="text-sm font-black text-[#0F4C81]">
                  {quotation.party?.firmName || 'Valued Business Partner'}
                </p>
                {quotation.party?.contactName && quotation.party.contactName !== quotation.party.firmName && (
                  <p className="text-[11px] font-semibold text-slate-700">
                    Attn: {quotation.party.contactName}
                  </p>
                )}
                {(quotation.party?.address || quotation.party?.district) && (
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {[quotation.party.address, quotation.party.district, quotation.party.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                {partyPhone && (
                  <p className="text-[11px] font-bold text-slate-700">
                    Mobile / WhatsApp: +91 {partyPhone}
                  </p>
                )}
              </div>

              <div className="col-span-5 bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-semibold">Quotation Ref No:</span>
                  <strong className="text-[#0F4C81] font-mono font-black">{quotation.quotationNo}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-semibold">Quotation Date:</span>
                  <strong className="text-slate-800">{quotation.date}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-semibold">Offer Valid Until:</span>
                  <strong className="text-[#F97316]">{quotation.validUntil}</strong>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500 font-semibold">Status:</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${badgeClass}`}>
                    {quotation.status}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Formal Subject & Proposal Salutation */}
            <div className="space-y-1.5 pt-1">
              <div className="bg-slate-50 border-l-4 border-[#F97316] px-3.5 py-2 rounded-r-lg">
                <p className="text-xs font-extrabold text-[#0F4C81]">
                  Subject: Commercial Price Quotation for ANIMEX Veterinary Formulations
                </p>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed pt-1">
                Dear Sir / Madam, with reference to your inquiry, we are pleased to submit our competitive commercial quotation for the following veterinary healthcare products:
              </p>
            </div>

            {/* 4. Clean Corporate Rate Schedule Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-[#0F4C81] text-white uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-2.5 px-3 w-10 text-center">Sr.</th>
                    <th className="py-2.5 px-3">Product / Formulation Name</th>
                    <th className="py-2.5 px-3 w-28">Pack Size</th>
                    <th className="py-2.5 px-3 w-16 text-right">Qty</th>
                    <th className="py-2.5 px-3 w-16 text-center">Unit</th>
                    <th className="py-2.5 px-3 w-24 text-right">Unit Rate (₹)</th>
                    <th className="py-2.5 px-3 w-28 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {quotation.items.map((item, idx) => (
                    <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-900">
                        <span>{item.itemName}</span>
                        {item.isFree && (
                          <span className="ml-2 text-[9px] bg-emerald-50 text-emerald-700 font-black px-1.5 py-0.5 rounded border border-emerald-200 uppercase">
                            Complimentary / Scheme
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-700">{item.packSize || '-'}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-800">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-center text-slate-600">{item.unit}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-800">
                        {item.isFree ? '0.00' : item.pricePerUnit.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">
                        {item.isFree ? '0.00' : item.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 5. Totals Block (Clean Right-Aligned Commercial Summary) */}
            <div className="grid grid-cols-12 gap-5 items-start">
              <div className="col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-[11px]">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F4C81]">
                  Total Quoted Value in Words:
                </p>
                <p className="font-bold text-slate-800 italic">
                  "INR {quotation.amountInWords}"
                </p>
                {quotation.notes && (
                  <p className="text-[10px] text-slate-600 pt-1 border-t border-slate-200">
                    <strong className="text-slate-700">Special Remarks:</strong> {quotation.notes}
                  </p>
                )}
              </div>

              <div className="col-span-5 rounded-xl border border-slate-200 overflow-hidden text-[11px]">
                <div className="flex justify-between px-3.5 py-2 bg-white border-b border-slate-200">
                  <span className="font-semibold text-slate-600">Sub Total</span>
                  <strong className="text-slate-900">₹ {quotation.subTotal.toFixed(2)}</strong>
                </div>
                {quotation.discount > 0 && (
                  <div className="flex justify-between px-3.5 py-2 bg-white border-b border-slate-200 text-rose-600">
                    <span className="font-semibold">Special Trade Discount</span>
                    <strong>- ₹ {quotation.discount.toFixed(2)}</strong>
                  </div>
                )}
                <div className="flex justify-between items-center px-3.5 py-2.5 bg-[#0F4C81] text-white">
                  <span className="font-extrabold uppercase tracking-wide text-[10px]">Net Quoted Value</span>
                  <span className="text-sm font-black">₹ {quotation.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 6. Commercial Terms & Order Payment Details */}
            <div className="grid grid-cols-12 gap-5 pt-2 border-t border-slate-200">
              <div className="col-span-7 space-y-1.5 text-[10.5px] text-slate-600">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F4C81]">
                  Commercial Terms &amp; Conditions:
                </p>
                <ul className="space-y-1 list-disc list-inside leading-relaxed">
                  <li>
                    <strong className="text-slate-800">Dispatch &amp; Delivery:</strong> {quotation.deliveryTime}
                  </li>
                  <li>
                    <strong className="text-slate-800">Transport / Freight:</strong> {quotation.transportTerms}
                  </li>
                  <li>
                    <strong className="text-slate-800">Validity &amp; Supply Terms:</strong> {quotation.termsAndConditions}
                  </li>
                </ul>
              </div>

              <div className="col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3 text-[10px] space-y-1 text-slate-600">
                <p className="font-extrabold uppercase tracking-wider text-[#0F4C81]">
                  Bank Details (Order Confirmation):
                </p>
                <p>
                  Bank: <strong className="text-slate-800">Indian Overseas Bank</strong>
                </p>
                <p>
                  A/C No: <strong className="font-mono text-slate-800">083602000001131</strong>
                </p>
                <p>
                  IFSC: <strong className="font-mono text-slate-800">IOBA0000836</strong> &bull; UPI:{' '}
                  <strong className="font-mono text-[#0F4C81]">animex@sbi</strong>
                </p>
              </div>
            </div>

            {/* 7. Corporate Signatory Closing */}
            <div className="pt-4 border-t border-slate-200 flex items-end justify-between gap-6">
              <div className="text-[10.5px] text-slate-600 max-w-md space-y-1">
                <p className="font-bold text-slate-700">
                  We look forward to your valued order and a long-term partnership.
                </p>
                <p className="text-[9.5px] text-slate-400">
                  * This is a commercial Price Quotation / Proposal and not a Tax Invoice. Final billing shall be issued upon order confirmation.
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[10px] font-black uppercase text-[#0F4C81]">
                  For {COMPANY_DETAILS.name}
                </p>
                <div className="h-11"></div>
                <div className="w-44 border-t border-slate-400 pt-1 ml-auto text-center">
                  <p className="text-[10.5px] font-extrabold text-slate-800">Authorized Signatory</p>
                  <p className="text-[9px] text-slate-500">Sales &amp; Institutional Supply Desk</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
