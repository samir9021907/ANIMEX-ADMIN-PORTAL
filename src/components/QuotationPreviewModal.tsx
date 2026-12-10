import React, { useState } from 'react';
import { Quotation } from '../types';
import { COMPANY_DETAILS } from '../data/seedData';
import { Printer, X, CheckCircle2, MessageSquare, Download } from 'lucide-react';

interface QuotationPreviewModalProps {
  quotation: Quotation;
  companyInfo?: {
    phone?: string;
    email?: string;
    address?: string;
    tollFree?: string;
    gstin?: string;
    signatoryName?: string;
    signatoryDesignation?: string;
  };
  onClose: () => void;
}

const escapeHtml = (val: string) =>
  String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Official Single-Page Pure-White Corporate Price Quotation PDF Modal. */
export const QuotationPreviewModal: React.FC<QuotationPreviewModalProps> = ({
  quotation,
  companyInfo,
  onClose,
}) => {
  const [actionNotice, setActionNotice] = useState<string>('');

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4000);
  };

  const displayPhone = (companyInfo?.phone || COMPANY_DETAILS.phone || '8999323908').replace(/^\+?91\s*/, '');
  const displayEmail = companyInfo?.email || COMPANY_DETAILS.email;
  const displayAddress = companyInfo?.address || COMPANY_DETAILS.address;
  const displayTollFree = companyInfo?.tollFree || COMPANY_DETAILS.tollFree;
  const displayGstin = (quotation.companyGstin || companyInfo?.gstin || '').trim();
  const signatoryName = quotation.signatoryName || companyInfo?.signatoryName || 'Karan Vijay Rahane';
  const signatoryDesignation =
    quotation.signatoryDesignation || companyInfo?.signatoryDesignation || 'Director — Sales & Supply';
  const discountLabel = quotation.discountLabel || 'Special Trade Discount (Flat)';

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

  // Hide Disc% and GST% columns automatically when unused to keep table clear & uncluttered
  const hasItemDiscount = quotation.items.some((it) => !it.isFree && Number(it.discountPercent) > 0);
  const hasItemGst = quotation.items.some((it) => !it.isFree && Number(it.gstPercent) > 0);

  const partyPhone = quotation.party?.phone?.replace(/^\+?91\s*/, '');

  const handlePrintPdf = () => {
    showNotice('Opening Single-Page Pure White Print / Save as PDF view...');
    window.print();
  };

  const handleDownloadQuotationFile = () => {
    const partyBlock = [
      quotation.party?.firmName ? `<strong>${escapeHtml(quotation.party.firmName)}</strong>` : '',
      quotation.party?.contactName && quotation.party.contactName !== quotation.party.firmName
        ? `Attn: ${escapeHtml(quotation.party.contactName)}`
        : '',
      [quotation.party?.address, quotation.party?.district, quotation.party?.state].filter(Boolean).length > 0
        ? `Address: ${escapeHtml(
            [quotation.party?.address, quotation.party?.district, quotation.party?.state].filter(Boolean).join(', ')
          )}`
        : '',
      partyPhone ? `Mobile / WhatsApp: +91 ${escapeHtml(partyPhone)}` : '',
      quotation.party?.email ? `Email: ${escapeHtml(quotation.party.email)}` : '',
      quotation.party?.gstin ? `Party GSTIN / DL No: ${escapeHtml(quotation.party.gstin)}` : '',
    ]
      .filter(Boolean)
      .map((line) => `<div>${line}</div>`)
      .join('');

    const itemRows = quotation.items
      .map(
        (item, idx) => `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>
          <strong>${escapeHtml(item.itemName)}</strong>${item.isFree ? ' <span class="badge-free">FREE / SCHEME</span>' : ''}
          <div style="font-size:9.5px;color:#475569;">Pack: ${escapeHtml(item.packSize || '-')}${item.sku ? ` | SKU: ${escapeHtml(item.sku)}` : ''}</div>
        </td>
        <td style="text-align:center;">${escapeHtml(item.hsn || '2309')}</td>
        <td style="text-align:right;">${item.mrp && Number(item.mrp) > 0 ? Number(item.mrp).toFixed(2) : '-'}</td>
        <td style="text-align:center;"><strong>${item.quantity} ${escapeHtml(item.unit)}</strong></td>
        <td style="text-align:right;">${item.isFree ? '0.00' : Number(item.pricePerUnit || 0).toFixed(2)}</td>
        ${hasItemDiscount ? `<td style="text-align:right;">${item.isFree || !item.discountPercent ? '-' : `${item.discountPercent}%`}</td>` : ''}
        ${hasItemGst ? `<td style="text-align:right;">${item.isFree ? '-' : `${Number(item.gstPercent) || 0}%`}</td>` : ''}
        <td style="text-align:right;"><strong>${item.isFree ? '0.00' : Number(item.amount || 0).toFixed(2)}</strong></td>
      </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ANIMEX Quotation ${escapeHtml(quotation.quotationNo)}</title>
  <style>
    @page { size: A4 portrait; margin: 5mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #ffffff; color: #0f172a; margin: 0; padding: 18px; font-size: 11px; }
    .toolbar { max-width: 820px; margin: 0 auto 10px auto; display: flex; justify-content: flex-end; gap: 8px; }
    .btn { background: #0f172a; color: #fff; border: none; padding: 7px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 11px; }
    .sheet { max-width: 820px; margin: 0 auto; border: 1px solid #cbd5e1; padding: 18px 22px; background: #ffffff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 10px; gap: 12px; }
    .q-title { border: 2px solid #0f172a; padding: 3px 12px; font-weight: 900; font-size: 12px; letter-spacing: 2px; display: inline-block; }
    .grid2 { display: grid; grid-template-columns: 7fr 5fr; gap: 10px; margin-bottom: 10px; }
    .box { border: 1px solid #cbd5e1; border-radius: 5px; padding: 8px 10px; background: #ffffff; line-height: 1.4; font-size: 10.5px; }
    .box-head { font-size: 9.5px; font-weight: 800; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 10.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; background: #ffffff; }
    th { border-bottom: 2px solid #0f172a; font-weight: 900; text-transform: uppercase; font-size: 9.5px; }
    .badge-free { border: 1px solid #10b981; color: #047857; font-size: 8.5px; padding: 1px 4px; border-radius: 3px; font-weight: 800; }
    .totals-row { display: flex; justify-content: space-between; padding: 4px 9px; border-bottom: 1px solid #e2e8f0; }
    .grand { border-top: 2px solid #0f172a; border-bottom: none; font-weight: 900; font-size: 12px; padding: 6px 9px; }
    .sign-grid { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 10px; border-top: 1px solid #cbd5e1; }
    .seal { display: inline-flex; align-items: center; justify-content: center; border: 2px dashed #0f172a; border-radius: 9999px; width: 64px; height: 64px; font-size: 7px; font-weight: 900; text-align: center; line-height: 1.15; text-transform: uppercase; color: #0f172a; margin-bottom: 4px; }
    @media print { .no-print { display: none !important; } body { padding: 0; } .sheet { border: 1px solid #cbd5e1; } }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div style="font-size:16px;font-weight:900;">${escapeHtml(COMPANY_DETAILS.name)}</div>
        <div style="font-size:10px;font-weight:700;color:#334155;">${escapeHtml(COMPANY_DETAILS.tagline)} &bull; ISO 9001:2015 &amp; GMP Certified</div>
        <div style="font-size:9.5px;color:#475569;margin-top:2px;">Regd. Office: ${escapeHtml(displayAddress)}</div>
        <div style="font-size:9.5px;">Helpline: +91 ${escapeHtml(displayPhone)} | Email: ${escapeHtml(displayEmail)}</div>
      </div>
      <div style="text-align:right;">
        <div class="q-title">QUOTATION</div>
        <div style="font-size:9px;color:#64748b;margin-top:2px;">COMMERCIAL PRICE OFFER</div>
        <div style="font-size:9.5px;margin-top:3px;">CIN: <strong>${escapeHtml(COMPANY_DETAILS.cin)}</strong></div>
        <div style="font-size:9.5px;">GSTIN: <strong>${escapeHtml(displayGstin || 'Unregistered / GST Nil')}</strong></div>
      </div>
    </div>

    <div class="grid2">
      <div class="box">
        <div class="box-head">Quotation To (Customer / Medical Store / Dealer)</div>
        ${partyBlock}
      </div>
      <div class="box">
        <div class="box-head">Quotation Reference Details</div>
        <div><strong>Quotation No:</strong> ${escapeHtml(quotation.quotationNo)}</div>
        <div><strong>Date:</strong> ${escapeHtml(quotation.date)} | <strong>Valid Until:</strong> ${escapeHtml(quotation.validUntil)}</div>
        ${quotation.referenceNo ? `<div><strong>Inquiry / Ref:</strong> ${escapeHtml(quotation.referenceNo)}</div>` : ''}
        <div><strong>Prepared By:</strong> ${escapeHtml(quotation.preparedBy || 'Sales Desk')}</div>
        <div><strong>Dispatch From:</strong> ${escapeHtml(quotation.dispatchFrom || 'Kopargaon, MH')}</div>
      </div>
    </div>

    <div class="box" style="margin-bottom:10px;padding:6px 10px;">
      <strong>Subject:</strong> ${escapeHtml(quotation.subject || 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations')}
    </div>

    <table>
      <thead>
        <tr>
          <th style="text-align:center;">Sr.</th>
          <th>Product Description &amp; Pack</th>
          <th style="text-align:center;">HSN</th>
          <th style="text-align:right;">MRP (₹)</th>
          <th style="text-align:center;">Qty / Unit</th>
          <th style="text-align:right;">Rate (₹)</th>
          ${hasItemDiscount ? '<th style="text-align:right;">Disc%</th>' : ''}
          ${hasItemGst ? '<th style="text-align:right;">GST%</th>' : ''}
          <th style="text-align:right;">Amount (₹)</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div class="grid2">
      <div class="box">
        <div class="box-head">Total Quoted Amount in Words</div>
        <div><strong>INR ${escapeHtml(quotation.amountInWords)}</strong></div>
        ${quotation.notes ? `<div style="margin-top:5px;"><strong>Remarks:</strong> ${escapeHtml(quotation.notes)}</div>` : ''}
      </div>
      <div class="box" style="padding:0;">
        <div class="totals-row"><span>Sub Total</span><strong>₹ ${Number(quotation.subTotal || 0).toFixed(2)}</strong></div>
        ${quotation.discount > 0 ? `<div class="totals-row"><span>${escapeHtml(discountLabel)}</span><strong>- ₹ ${Number(quotation.discount).toFixed(2)}</strong></div>` : ''}
        <div class="totals-row"><span>GST / Tax</span><strong>${gstTotal > 0 ? `+ ₹ ${gstTotal.toFixed(2)}` : 'GST Not Applicable / GST Nil'}</strong></div>
        ${freightCharges > 0 ? `<div class="totals-row"><span>Freight &amp; Packing</span><strong>+ ₹ ${freightCharges.toFixed(2)}</strong></div>` : ''}
        <div class="totals-row grand"><span>Grand Quoted Total</span><span>₹ ${Number(quotation.totalAmount || 0).toFixed(2)}</span></div>
      </div>
    </div>

    <div class="grid2">
      <div class="box">
        <div class="box-head">Commercial Terms &amp; Conditions</div>
        <div><strong>Payment:</strong> ${escapeHtml(quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI')}</div>
        <div><strong>Delivery:</strong> ${escapeHtml(quotation.deliveryTime)} | <strong>Transport:</strong> ${escapeHtml(quotation.transportTerms)}</div>
        <div><strong>Supply Terms:</strong> ${escapeHtml(quotation.termsAndConditions)}</div>
      </div>
      <div class="box">
        <div class="box-head">Bank Details for Payment</div>
        <div><strong>A/C Name:</strong> ${escapeHtml(bank.accountName)}</div>
        <div><strong>Bank:</strong> ${escapeHtml(bank.bankName)} | <strong>Branch:</strong> ${escapeHtml(bank.branch)}</div>
        <div><strong>A/C No:</strong> ${escapeHtml(bank.accountNo)} | <strong>IFSC:</strong> ${escapeHtml(bank.ifsc)}</div>
        <div><strong>UPI ID:</strong> ${escapeHtml(bank.upiId)}</div>
      </div>
    </div>

    <div class="sign-grid">
      <div>
        <div style="font-size:9px;color:#64748b;margin-bottom:26px;">* Commercial Price Quotation (Not a GST Tax Invoice).</div>
        <div style="width:180px;border-top:1px solid #64748b;padding-top:3px;font-size:10px;">
          <strong>Customer Acceptance &amp; Seal</strong>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-weight:800;font-size:10px;margin-bottom:4px;">For ${escapeHtml(COMPANY_DETAILS.name)}</div>
        ${
          quotation.signatoryImage
            ? `<img src="${escapeHtml(quotation.signatoryImage)}" alt="Signature" style="max-height:42px;margin:2px 0 4px auto;display:block;" />`
            : `<div class="seal" style="margin-left:auto;">ANIMEX<br/>PVT. LTD.<br/>KOPARGAON</div>`
        }
        <div style="width:200px;border-top:1px solid #0f172a;padding-top:3px;text-align:center;font-size:10px;margin-left:auto;">
          <strong>${escapeHtml(signatoryName)}</strong><br/>
          <span style="font-size:9px;color:#475569;">${escapeHtml(signatoryDesignation)}</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const safeParty = (quotation.party?.firmName || 'Customer')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const fileName = `ANIMEX-Quotation-${quotation.quotationNo}-${safeParty}.html`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showNotice(`Downloaded "${fileName}" cleanly!`);
  };

  const buildWhatsAppQuoteUrl = () => {
    const digits = (quotation.party?.phone || '').replace(/[^0-9]/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;

    const itemLines = quotation.items
      .map((it, idx) => {
        const rateStr = it.isFree
          ? 'FREE / Scheme'
          : `Rs.${it.pricePerUnit.toFixed(2)} = *Rs.${it.amount.toFixed(2)}*`;
        return `${idx + 1}. *${it.itemName}* (${it.packSize || it.unit}) - Qty: ${it.quantity} ${it.unit} @ ${rateStr}`;
      })
      .join('\n');

    const msg =
      `*OFFICIAL QUOTATION*\n` +
      `*${COMPANY_DETAILS.name}*\n` +
      `CIN: ${COMPANY_DETAILS.cin} | GSTIN: ${displayGstin || 'Unregistered / GST Nil'}\n` +
      `Ph: +91 ${displayPhone}\n\n` +
      `*Quotation No:* ${quotation.quotationNo}\n` +
      `*Date:* ${quotation.date} | *Valid Until:* ${quotation.validUntil}\n` +
      (quotation.referenceNo ? `*Ref No:* ${quotation.referenceNo}\n` : '') +
      `*To:* ${quotation.party?.firmName || 'Valued Partner'}\n\n` +
      `*Product Rate Schedule:*\n${itemLines}\n\n` +
      (quotation.discount > 0 ? `*${discountLabel}:* - Rs.${quotation.discount.toFixed(2)}\n` : '') +
      `*GST / Tax:* ${gstTotal > 0 ? `+ Rs.${gstTotal.toFixed(2)}` : 'GST Not Applicable / GST Nil'}\n` +
      (freightCharges > 0 ? `*Freight / Packing:* + Rs.${freightCharges.toFixed(2)}\n` : '') +
      `*Grand Quoted Total: Rs.${quotation.totalAmount.toFixed(2)}*\n` +
      `_(${quotation.amountInWords})_\n\n` +
      `*Payment Terms:* ${quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI'}\n` +
      `*Delivery Schedule:* ${quotation.deliveryTime}\n` +
      `*Transport:* ${quotation.transportTerms}\n` +
      `*Authorized Signatory:* ${signatoryName} (${signatoryDesignation})\n\n` +
      `Please find our official Quotation attached. Looking forward to your purchase order!`;

    const base = waPhone ? `https://wa.me/${waPhone}` : `https://wa.me/91${displayPhone}`;
    return `${base}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto quotation-print-overlay">
      <div className="bg-white border border-slate-300 rounded-2xl shadow-2xl max-w-4xl w-full p-3 sm:p-5 space-y-3 my-auto max-h-[95vh] overflow-y-auto quotation-print-overlay">
        {/* Top Modal Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-2.5 text-slate-900 no-print">
          <div className="flex items-center justify-between w-full sm:w-auto gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                Official Single-Page White Quotation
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
              onClick={handleDownloadQuotationFile}
              className="bg-sky-600 hover:bg-sky-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download File</span>
            </button>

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

        {actionNotice ? (
          <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 no-print">
            {actionNotice}
          </p>
        ) : (
          <p className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-xl px-3 py-1.5 no-print">
            Designed to fit cleanly on <strong className="text-slate-900">1 A4 Page</strong>. Click{' '}
            <strong className="text-slate-900">Download PDF / Print</strong> &rarr; <strong className="text-slate-900">Save as PDF</strong>, or{' '}
            <strong className="text-slate-900">Download File</strong> / <strong className="text-emerald-700">Send on WhatsApp</strong>.
          </p>
        )}

        {/* SINGLE-PAGE PURE WHITE A4 CORPORATE QUOTATION DOCUMENT */}
        <div className="overflow-x-auto bg-white">
          <div
            id="printable-portal-quotation"
            className="bg-white text-slate-900 px-5 py-4 sm:px-7 sm:py-5 max-w-[820px] w-full mx-auto text-[11px] min-w-[680px] space-y-2.5 border border-slate-300"
          >
            {/* 1. Corporate White Letterhead Header */}
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b-2 border-slate-900 bg-white">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-lg bg-white border border-slate-300 p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/images/logo.png"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/logo image.jpg';
                    }}
                    alt="ANIMEX Official Logo"
                    className="max-h-12 max-w-full object-contain"
                  />
                </div>
                <div className="space-y-0.5">
                  <h1 className="text-base font-black tracking-tight text-slate-950 uppercase leading-tight">
                    {COMPANY_DETAILS.name}
                  </h1>
                  <p className="text-[10px] font-bold text-slate-700">
                    {COMPANY_DETAILS.tagline} &bull; ISO 9001:2015 &amp; GMP Certified Veterinary Manufacturer
                  </p>
                  <p className="text-[9.5px] text-slate-600 max-w-md leading-snug">
                    <strong>Regd. Office &amp; Depot:</strong> {displayAddress}
                  </p>
                  <p className="text-[9.5px] text-slate-700">
                    <strong>Helpline:</strong> +91 {displayPhone}
                    {displayTollFree ? ` | Toll-Free: ${displayTollFree}` : ''} | <strong>Email:</strong> {displayEmail}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-0.5">
                <div className="inline-block bg-white text-slate-950 border-2 border-slate-900 text-xs font-black uppercase tracking-widest px-3 py-0.5">
                  Quotation
                </div>
                <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Commercial Price Offer
                </div>
                <div className="text-[9.5px] text-slate-700">
                  <span className="font-semibold text-slate-500">CIN:</span>{' '}
                  <strong className="font-mono text-slate-900">{COMPANY_DETAILS.cin}</strong>
                </div>
                <div className="text-[9.5px] text-slate-700">
                  <span className="font-semibold text-slate-500">GSTIN:</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {displayGstin || 'Unregistered / GST Nil'}
                  </strong>
                </div>
              </div>
            </div>

            {/* 2. Party Address & Quotation Reference Details (No internal status badge for customers) */}
            <div className="grid grid-cols-12 gap-2.5 bg-white">
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-2.5 space-y-0.5">
                <div className="text-[9px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-0.5">
                  Quotation To (Customer / Medical Store / Dealer)
                </div>
                <p className="text-[13px] font-black text-slate-950 pt-0.5 leading-tight">
                  {quotation.party?.firmName || 'Valued Business Partner'}
                </p>
                {quotation.party?.contactName && quotation.party.contactName !== quotation.party.firmName && (
                  <p className="text-[10px] text-slate-700">
                    <strong>Attn / Contact Person:</strong> {quotation.party.contactName}
                  </p>
                )}
                {(quotation.party?.address || quotation.party?.district || quotation.party?.state) && (
                  <p className="text-[10px] text-slate-700 leading-snug">
                    <strong>Address:</strong>{' '}
                    {[quotation.party.address, quotation.party.district, quotation.party.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-800">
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
                  <p className="text-[10px] text-slate-800">
                    <strong>Party GSTIN / DL No:</strong>{' '}
                    <span className="font-mono font-bold">{quotation.party.gstin}</span>
                  </p>
                )}
              </div>

              <div className="col-span-5 bg-white border border-slate-300 rounded-md p-2.5 space-y-0.5 text-[10px]">
                <div className="text-[9px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-0.5">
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
              </div>
            </div>

            {/* 3. Formal Subject & Salutation */}
            <div className="bg-white border border-slate-300 rounded-md px-3 py-1.5 space-y-0.5">
              <p className="text-[10.5px] font-extrabold text-slate-950">
                Subject: {quotation.subject || 'Commercial Price Quotation for ANIMEX Veterinary Healthcare Formulations'}
              </p>
              <p className="text-[10px] text-slate-700 leading-snug">
                Dear Sir / Madam, thanking you for your inquiry, we are pleased to offer our best commercial rates and supply terms as below:
              </p>
            </div>

            {/* 4. Complete Itemized Rate Schedule Table (Dynamic Disc% / GST% columns only when used) */}
            <div className="overflow-hidden border border-slate-400 rounded-md bg-white">
              <table className="w-full text-left border-collapse text-[10px] bg-white">
                <thead>
                  <tr className="bg-white text-slate-950 border-b-2 border-slate-900 uppercase tracking-wide text-[9px] font-black">
                    <th className="py-1.5 px-2 w-7 text-center border-r border-slate-300">Sr.</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Product Description &amp; Pack</th>
                    <th className="py-1.5 px-1.5 w-14 text-center border-r border-slate-300">HSN</th>
                    <th className="py-1.5 px-2 w-16 text-right border-r border-slate-300">MRP (₹)</th>
                    <th className="py-1.5 px-2 w-20 text-center border-r border-slate-300">Qty / Unit</th>
                    <th className="py-1.5 px-2 w-20 text-right border-r border-slate-300">Net Rate (₹)</th>
                    {hasItemDiscount && (
                      <th className="py-1.5 px-1.5 w-12 text-right border-r border-slate-300">Disc%</th>
                    )}
                    {hasItemGst && (
                      <th className="py-1.5 px-1.5 w-12 text-right border-r border-slate-300">GST%</th>
                    )}
                    <th className="py-1.5 px-2 w-24 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {quotation.items.map((item, idx) => {
                    const discPct = Number(item.discountPercent) || 0;
                    const gstPct = Number(item.gstPercent) || 0;
                    return (
                      <tr key={item.id} className="bg-white">
                        <td className="py-1.5 px-2 text-center font-bold text-slate-600 border-r border-slate-200">
                          {idx + 1}
                        </td>
                        <td className="py-1.5 px-2 border-r border-slate-200">
                          <div className="font-extrabold text-slate-950 leading-snug">
                            {item.itemName}
                            {item.isFree && (
                              <span className="ml-1.5 text-[8px] bg-white text-emerald-700 font-black px-1.5 py-0.5 rounded border border-emerald-500 uppercase">
                                Free / Scheme
                              </span>
                            )}
                          </div>
                          <div className="text-[9px] text-slate-600">
                            Pack: <strong className="text-slate-800">{item.packSize || '-'}</strong>
                            {item.sku ? ` | SKU: ${item.sku}` : ''}
                          </div>
                        </td>
                        <td className="py-1.5 px-1.5 text-center font-mono text-slate-700 border-r border-slate-200">
                          {item.hsn || '2309'}
                        </td>
                        <td className="py-1.5 px-2 text-right text-slate-700 border-r border-slate-200">
                          {item.mrp && Number(item.mrp) > 0 ? Number(item.mrp).toFixed(2) : '-'}
                        </td>
                        <td className="py-1.5 px-2 text-center font-bold text-slate-900 border-r border-slate-200">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-1.5 px-2 text-right font-semibold text-slate-900 border-r border-slate-200">
                          {item.isFree ? '0.00' : Number(item.pricePerUnit || 0).toFixed(2)}
                        </td>
                        {hasItemDiscount && (
                          <td className="py-1.5 px-1.5 text-right text-slate-700 border-r border-slate-200">
                            {item.isFree || discPct === 0 ? '-' : `${discPct}%`}
                          </td>
                        )}
                        {hasItemGst && (
                          <td className="py-1.5 px-1.5 text-right text-slate-700 border-r border-slate-200">
                            {item.isFree ? '-' : `${gstPct}%`}
                          </td>
                        )}
                        <td className="py-1.5 px-2 text-right font-black text-slate-950">
                          {item.isFree ? '0.00' : Number(item.amount || 0).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 5. Totals Breakup & Amount in Words (Compact Pure White) */}
            <div className="grid grid-cols-12 gap-2.5 items-stretch bg-white">
              <div className="col-span-6 bg-white border border-slate-300 rounded-md p-2.5 flex flex-col justify-between space-y-1 text-[10px]">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                    Total Quoted Amount in Words
                  </p>
                  <p className="font-bold text-slate-950 italic">
                    INR {quotation.amountInWords}
                  </p>
                </div>
                {quotation.notes && (
                  <div className="pt-1 border-t border-slate-200 text-slate-700">
                    <strong className="text-slate-900">Remarks / Scheme:</strong> {quotation.notes}
                  </div>
                )}
                <p className="text-[9px] text-slate-500 pt-1 border-t border-slate-200">
                  Quality Assurance: GMP &amp; ISO 9001:2015 certified veterinary formulations.
                </p>
              </div>

              <div className="col-span-6 bg-white border border-slate-400 rounded-md overflow-hidden text-[10px]">
                <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200">
                  <span className="font-semibold text-slate-600">Sub Total</span>
                  <strong className="text-slate-900">₹ {Number(quotation.subTotal || 0).toFixed(2)}</strong>
                </div>
                {quotation.discount > 0 && (
                  <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200 text-rose-700">
                    <span className="font-semibold">{discountLabel}</span>
                    <strong>- ₹ {Number(quotation.discount).toFixed(2)}</strong>
                  </div>
                )}
                {(quotation.discount > 0 || gstTotal > 0) && (
                  <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Net Taxable Value</span>
                    <strong className="text-slate-900">₹ {taxableValue.toFixed(2)}</strong>
                  </div>
                )}
                <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200">
                  <span className="font-semibold text-slate-600">GST / Tax</span>
                  <strong className="text-slate-900">
                    {gstTotal > 0 ? `+ ₹ ${gstTotal.toFixed(2)}` : 'GST Not Applicable / GST Nil'}
                  </strong>
                </div>
                {freightCharges > 0 && (
                  <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Freight &amp; Packing</span>
                    <strong className="text-slate-900">+ ₹ {freightCharges.toFixed(2)}</strong>
                  </div>
                )}
                {roundOff !== 0 && (
                  <div className="flex justify-between px-3 py-1 bg-white border-b border-slate-200">
                    <span className="font-semibold text-slate-600">Round Off</span>
                    <strong className="text-slate-900">
                      {roundOff > 0 ? `+ ₹ ${roundOff.toFixed(2)}` : `- ₹ ${Math.abs(roundOff).toFixed(2)}`}
                    </strong>
                  </div>
                )}
                <div className="flex justify-between items-center px-3 py-1.5 bg-white border-t-2 border-slate-900 text-slate-950">
                  <span className="font-black uppercase tracking-wide text-[10px]">Grand Quoted Total</span>
                  <span className="text-sm font-black">₹ {Number(quotation.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 6. Commercial Terms & Official Bank Details (Compact) */}
            <div className="grid grid-cols-12 gap-2.5 bg-white">
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-2.5 space-y-0.5 text-[9.5px] text-slate-700">
                <p className="text-[9px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                  Commercial Terms &amp; Conditions
                </p>
                <ul className="space-y-0.5 list-disc list-inside leading-snug pt-0.5">
                  <li>
                    <strong className="text-slate-900">Payment:</strong>{' '}
                    {quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI'}
                  </li>
                  <li>
                    <strong className="text-slate-900">Delivery:</strong> {quotation.deliveryTime} |{' '}
                    <strong className="text-slate-900">Transport:</strong> {quotation.transportTerms}
                  </li>
                  <li>
                    <strong className="text-slate-900">Supply Terms:</strong> {quotation.termsAndConditions}
                  </li>
                  <li>
                    <strong className="text-slate-900">Jurisdiction:</strong> Subject to Kopargaon / Ahmednagar Jurisdiction only.
                  </li>
                </ul>
              </div>

              <div className="col-span-5 bg-white border border-slate-300 rounded-md p-2.5 text-[9.5px] space-y-0.5 text-slate-700">
                <p className="text-[9px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                  Bank Details for Order Payment
                </p>
                <p className="pt-0.5">
                  A/C Name: <strong className="text-slate-950">{bank.accountName}</strong>
                </p>
                <p>
                  Bank: <strong className="text-slate-900">{bank.bankName}</strong> | Branch:{' '}
                  <strong className="text-slate-900">{bank.branch}</strong>
                </p>
                <p>
                  A/C No: <strong className="font-mono text-slate-950">{bank.accountNo}</strong> | IFSC:{' '}
                  <strong className="font-mono text-slate-950">{bank.ifsc}</strong>
                </p>
                <p>
                  UPI ID: <strong className="font-mono text-slate-950">{bank.upiId}</strong>
                </p>
              </div>
            </div>

            {/* 7. Dual Acceptance & Signatory with Company Seal (Fits on Page 1) */}
            <div className="pt-2 border-t border-slate-300 grid grid-cols-12 gap-4 items-end bg-white">
              <div className="col-span-6 space-y-1">
                <p className="text-[9px] text-slate-500">
                  * Official commercial Price Quotation / Offer (not a GST Tax Invoice). Verify HSN/GST rate per order confirmation.
                </p>
                <div className="pt-7">
                  <div className="w-44 border-t border-slate-400 pt-1">
                    <p className="text-[9.5px] font-bold text-slate-800">Customer Acceptance &amp; Seal</p>
                    <p className="text-[8.5px] text-slate-500">Authorized Receiver Signature</p>
                  </div>
                </div>
              </div>

              <div className="col-span-6 text-right flex flex-col items-end">
                <p className="text-[9.5px] font-black uppercase text-slate-950">
                  For {COMPANY_DETAILS.name}
                </p>

                {quotation.signatoryImage ? (
                  <img
                    src={quotation.signatoryImage}
                    alt="Authorized Signature"
                    className="max-h-11 object-contain my-1"
                  />
                ) : (
                  <div className="my-1 flex items-center gap-2.5 justify-end">
                    <svg
                      width="52"
                      height="52"
                      viewBox="0 0 100 100"
                      aria-label="Official Company Seal"
                      className="text-slate-900 shrink-0"
                    >
                      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2.5" />
                      <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
                      <text x="50" y="34" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="currentColor">
                        ANIMEX
                      </text>
                      <text x="50" y="48" textAnchor="middle" fontSize="7" fontWeight="800" fill="currentColor">
                        ANIMAL HEALTH
                      </text>
                      <text x="50" y="59" textAnchor="middle" fontSize="7" fontWeight="800" fill="currentColor">
                        CARE PVT. LTD.
                      </text>
                      <text x="50" y="73" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="currentColor">
                        AUTHORIZED SEAL
                      </text>
                    </svg>
                    <span className="italic font-serif text-sm font-bold text-slate-800 pr-2">
                      {signatoryName}
                    </span>
                  </div>
                )}

                <div className="w-52 border-t border-slate-900 pt-1 text-center">
                  <p className="text-[10px] font-black text-slate-950">{signatoryName}</p>
                  <p className="text-[8.5px] text-slate-600">{signatoryDesignation}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
