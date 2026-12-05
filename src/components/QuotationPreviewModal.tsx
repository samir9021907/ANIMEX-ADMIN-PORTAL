import React from 'react';
import { Quotation } from '../types';
import { COMPANY_DETAILS } from '../data/seedData';
import { Printer, X, CheckCircle2, MessageSquare } from 'lucide-react';

interface QuotationPreviewModalProps {
  quotation: Quotation;
  onClose: () => void;
}

const STATUS_BADGES: Record<string, string> = {
  SENT: 'bg-sky-50 text-sky-700 border-sky-300',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  CONVERTED: 'bg-indigo-50 text-indigo-700 border-indigo-300',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-300',
};

/** Official A4 branded Quotation PDF preview modal with WhatsApp rate summary & print-to-PDF. */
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
      `*QUOTATION / PRICE ESTIMATE*\n` +
      `*${COMPANY_DETAILS.name}*\n` +
      `CIN: ${COMPANY_DETAILS.cin} | Ph: +91 ${COMPANY_DETAILS.phone}\n\n` +
      `*Quotation No:* ${quotation.quotationNo}\n` +
      `*Date:* ${quotation.date} | *Valid Until:* ${quotation.validUntil}\n` +
      `*To:* ${quotation.party?.firmName || 'Valued Customer'}\n\n` +
      `*Quoted Items:*\n${itemLines}\n\n` +
      (quotation.discount > 0 ? `*Trade Discount:* - Rs.${quotation.discount.toFixed(2)}\n` : '') +
      `*Net Estimated Total: Rs.${quotation.totalAmount.toFixed(2)}*\n` +
      `_(${quotation.amountInWords})_\n\n` +
      `*Delivery:* ${quotation.deliveryTime}\n` +
      `*Transport:* ${quotation.transportTerms}\n\n` +
      `Please confirm your order. Detailed PDF Quotation is attached / ready!`;

    const base = waPhone ? `https://wa.me/${waPhone}` : `https://wa.me/91${COMPANY_DETAILS.phone}`;
    return `${base}?text=${encodeURIComponent(msg)}`;
  };

  const badgeClass = STATUS_BADGES[quotation.status] || STATUS_BADGES.SENT;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto quotation-print-overlay">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-w-4xl w-full p-3 sm:p-6 space-y-4 my-auto max-h-[95vh] overflow-y-auto quotation-print-overlay">
        {/* Top Modal Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3 text-white no-print">
          <div className="flex items-center justify-between w-full sm:w-auto gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-extrabold text-sm sm:text-base">
                Official Branded Quotation PDF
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
              <span>Send Quote on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Save PDF / Print A4</span>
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

        {/* Helpful 1-line hint */}
        <p className="text-[11px] text-slate-300 bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2 no-print">
          Tip: Click <strong className="text-orange-400">Save PDF / Print A4</strong> and choose{' '}
          <strong className="text-white">"Save as PDF"</strong> as destination to download a crisp PDF with ANIMEX Logo — then attach & send on WhatsApp!
        </p>

        {/* PRINTABLE A4 QUOTATION SHEET */}
        <div className="overflow-x-auto">
          <div
            id="printable-portal-quotation"
            className="bg-white text-slate-900 p-4 sm:p-8 max-w-[850px] w-full mx-auto border-2 border-slate-800 rounded-lg shadow-2xl text-xs relative overflow-hidden min-w-[680px]"
          >
            {/* Top Brand Accent Bar */}
            <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-[#0F4C81] via-[#F97316] to-[#166534]"></div>

            {/* Top Title Banner */}
            <div className="border-b-2 border-[#0F4C81] pb-2 mb-3 pt-1 flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                CIN: {COMPANY_DETAILS.cin}
              </span>
              <h1 className="text-xl sm:text-2xl font-black tracking-wider text-[#0F4C81] uppercase text-center">
                Quotation / Price Estimate
              </h1>
              <span className="text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-orange-50 text-[#F97316] border border-orange-200">
                Official Proposal
              </span>
            </div>

            {/* Inner Bordered Sheet */}
            <div className="border-2 border-slate-800 rounded-lg overflow-hidden bg-white">
              {/* 1. Company Header with Official Logo */}
              <div className="border-b-2 border-slate-800 p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-4 bg-gradient-to-r from-slate-50 to-white text-center sm:text-left">
                <div className="w-28 sm:w-32 h-16 sm:h-20 flex items-center justify-center shrink-0 bg-white p-1.5 border border-slate-200 rounded-xl shadow-sm">
                  <img
                    src="/images/logo.png"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/logo image.jpg';
                    }}
                    alt="ANIMEX Official Logo"
                    className="max-h-14 sm:max-h-18 max-w-full object-contain"
                  />
                </div>

                <div className="flex-grow">
                  <h2 className="text-base sm:text-xl font-black tracking-tight text-[#0F4C81] uppercase leading-tight">
                    {COMPANY_DETAILS.name}
                  </h2>
                  <p className="text-[10px] sm:text-xs font-bold text-slate-700 mt-0.5">
                    {COMPANY_DETAILS.address}
                  </p>
                  <div className="text-[10px] sm:text-xs font-extrabold text-[#0F4C81] mt-1.5 flex flex-wrap justify-center sm:justify-start gap-x-5 gap-y-0.5">
                    <span>
                      Helpline / WhatsApp: <strong className="text-[#F97316]">+91 {COMPANY_DETAILS.phone}</strong>
                    </span>
                    <span>
                      Email: <strong>{COMPANY_DETAILS.email}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Quoted To & Quotation Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x-2 divide-slate-800 border-b-2 border-slate-800 bg-slate-50 text-xs">
                <div className="p-3">
                  <span className="font-extrabold text-slate-500 uppercase tracking-wider text-[9px] block">
                    Quotation Prepared For (Party / Medical Store):
                  </span>
                  <div className="font-black text-sm text-[#0F4C81] mt-0.5">
                    {quotation.party?.firmName || 'Valued Customer'}
                  </div>
                  {quotation.party?.contactName && (
                    <div className="text-xs font-bold text-slate-700 mt-0.5">
                      Contact Person: {quotation.party.contactName}
                    </div>
                  )}
                  {(quotation.party?.address || quotation.party?.district) && (
                    <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                      {[quotation.party.address, quotation.party.district, quotation.party.state]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  )}
                  {quotation.party?.phone && (
                    <div className="text-[11px] font-bold text-[#F97316] mt-0.5">
                      Phone: +91 {quotation.party.phone.replace(/^\+?91\s*/, '')}
                    </div>
                  )}
                </div>

                <div className="p-3 flex flex-col justify-between">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-slate-500 uppercase tracking-wider text-[9px] block">
                      Quotation Specifications:
                    </span>
                    <div className="font-bold text-xs">
                      Quotation No: <strong className="font-black text-sm text-[#0F4C81] ml-1">{quotation.quotationNo}</strong>
                    </div>
                    <div className="font-bold text-xs">
                      Date: <strong className="text-slate-800">{quotation.date}</strong>
                    </div>
                    <div className="font-bold text-xs">
                      Valid Until: <strong className="text-[#F97316]">{quotation.validUntil}</strong>
                    </div>
                    <div className="font-bold text-xs">
                      Estimated Delivery: <strong className="text-[#0F4C81]">{quotation.deliveryTime}</strong>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border ${badgeClass}`}>
                      STATUS: {quotation.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Itemized Rate Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-[#0F4C81] font-black uppercase text-[10px] border-b-2 border-[#0F4C81]">
                      <th className="p-2 border-r border-slate-300 w-8 text-center">#</th>
                      <th className="p-2 border-r border-slate-300">Product / Formulation</th>
                      <th className="p-2 border-r border-slate-300 text-center w-28">Pack Size</th>
                      <th className="p-2 border-r border-slate-300 text-right w-16">Qty</th>
                      <th className="p-2 border-r border-slate-300 text-center w-16">Unit</th>
                      <th className="p-2 border-r border-slate-300 text-right w-24">Rate / Unit (₹)</th>
                      <th className="p-2 text-right w-28">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {quotation.items.map((item, idx) => (
                      <tr key={item.id} className="even:bg-slate-50/70 font-bold">
                        <td className="p-2 border-r border-slate-300 text-center">{idx + 1}</td>
                        <td className="p-2 border-r border-slate-300 font-black text-[#0F4C81]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{item.itemName}</span>
                            {item.isFree && (
                              <span className="text-[9px] bg-emerald-50 text-emerald-800 font-black px-1.5 py-0.5 rounded border border-emerald-300 uppercase">
                                FREE SCHEME
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-2 border-r border-slate-300 text-center text-slate-700">
                          {item.packSize || '-'}
                        </td>
                        <td className="p-2 border-r border-slate-300 text-right font-black">{item.quantity}</td>
                        <td className="p-2 border-r border-slate-300 text-center">{item.unit}</td>
                        <td className="p-2 border-r border-slate-300 text-right">
                          {item.isFree ? '₹ 0.00' : `₹ ${item.pricePerUnit.toFixed(2)}`}
                        </td>
                        <td className="p-2 text-right font-black text-slate-950">
                          {item.isFree ? '₹ 0.00' : `₹ ${item.amount.toFixed(2)}`}
                        </td>
                      </tr>
                    ))}

                    <tr className="bg-slate-100 font-black border-t-2 border-slate-800">
                      <td colSpan={3} className="p-2 border-r border-slate-300 text-right uppercase text-slate-700">
                        Total Quoted Units
                      </td>
                      <td className="p-2 border-r border-slate-300 text-right text-sm text-[#F97316]">
                        {quotation.items.reduce((sum, i) => sum + Number(i.quantity || 0), 0)}
                      </td>
                      <td colSpan={2} className="p-2 border-r border-slate-300 text-right uppercase text-slate-700">
                        Sub Total
                      </td>
                      <td className="p-2 text-right text-sm text-[#0F4C81]">
                        ₹ {quotation.subTotal.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 4. Bank Details & Net Summary */}
              <div className="border-t-2 border-slate-800 grid grid-cols-2 divide-x-2 divide-slate-800 bg-white">
                <div className="p-3 flex flex-col justify-between bg-slate-50/50">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase text-[#0F4C81] block">
                      Bank Details For Order Advance (RTGS / NEFT / UPI):
                    </span>
                    <div className="text-[11px] font-medium text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900 border-b border-slate-100 pb-1">
                        Bank: <span className="font-extrabold text-[#0F4C81]">Indian Overseas Bank</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span>
                          IFSC: <strong className="font-mono text-slate-900">IOBA0000836</strong>
                        </span>
                        <span>
                          A/C: <strong className="font-mono text-slate-900">083602000001131</strong>
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-600">
                        UPI ID: <strong className="font-mono text-[#0F4C81]">animex@sbi</strong>
                      </div>
                    </div>
                  </div>
                  {quotation.notes && (
                    <div className="text-[10px] font-semibold text-slate-600 border-t border-slate-200 pt-1.5 mt-2">
                      <strong>Note:</strong> {quotation.notes}
                    </div>
                  )}
                </div>

                <div className="text-xs font-bold divide-y divide-slate-200 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between p-2">
                      <span className="text-slate-600">Sub Total</span>
                      <span className="font-extrabold text-slate-900">: ₹ {quotation.subTotal.toFixed(2)}</span>
                    </div>
                    {quotation.discount > 0 && (
                      <div className="flex justify-between p-2 text-rose-600 bg-rose-50/50">
                        <span>Trade Discount</span>
                        <span>: - ₹ {quotation.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between p-2 font-black text-sm bg-slate-50 text-[#0F4C81]">
                      <span>Net Estimated Total</span>
                      <span>: ₹ {quotation.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-md border border-blue-100 mx-2 my-1.5">
                      <div className="text-[9px] uppercase font-black text-[#0F4C81]">
                        Quoted Amount In Words:
                      </div>
                      <div className="font-black text-[11px] text-[#F97316] mt-0.5 italic">
                        "{quotation.amountInWords}"
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between p-2 font-black text-[11px] bg-orange-50/60 text-[#0F4C81] border-t border-slate-200">
                    <span>Transport / Freight</span>
                    <span className="text-right">{quotation.transportTerms}</span>
                  </div>
                </div>
              </div>

              {/* 5. Terms */}
              <div className="border-t-2 border-slate-800 p-2.5 sm:p-3 text-xs bg-slate-50">
                <span className="font-extrabold uppercase text-[#0F4C81] text-[10px]">
                  Quotation Terms & Conditions:
                </span>
                <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                  {quotation.termsAndConditions}
                </p>
              </div>

              {/* 6. Dual Signature Box */}
              <div className="border-t-2 border-slate-800 grid grid-cols-2 divide-x-2 divide-slate-800 bg-white">
                <div className="p-3 text-center min-h-[95px] flex flex-col justify-between bg-slate-50/20">
                  <div className="font-black text-[11px] text-[#0F4C81]">
                    Party Acceptance Signature:
                  </div>
                  <div className="pt-6">
                    <div className="w-32 mx-auto border-b border-slate-400 mb-1"></div>
                    <div className="font-extrabold text-[10px] text-slate-600">
                      Customer / Dealer Stamp
                    </div>
                  </div>
                </div>

                <div className="p-3 text-center min-h-[95px] flex flex-col justify-between bg-slate-50/40">
                  <div className="font-black text-[11px] text-[#0F4C81]">
                    For {COMPANY_DETAILS.name}:
                  </div>
                  <div className="pt-6">
                    <div className="w-32 mx-auto border-b border-slate-400 mb-1"></div>
                    <div className="font-extrabold text-[10px] text-slate-700">
                      Authorized Signatory
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
