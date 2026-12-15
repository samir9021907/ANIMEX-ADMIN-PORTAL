import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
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

/** Official Single-Page Pure-White Corporate Price Quotation PDF Modal. */
export const QuotationPreviewModal: React.FC<QuotationPreviewModalProps> = ({
  quotation,
  companyInfo,
  onClose,
}) => {
  const [actionNotice, setActionNotice] = useState<string>('');
  const [busyAction, setBusyAction] = useState<'download' | 'whatsapp' | null>(null);
  const cachedPngBlobRef = useRef<Blob | null>(null);
  const cachedPdfBlobRef = useRef<Blob | null>(null);
  const prebuildPromiseRef = useRef<Promise<{ png: Blob; pdf: Blob } | null> | null>(null);
  const copiedOnPointerDownRef = useRef<boolean>(false);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 7000);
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
    window.print();
    showNotice('Single-Page Pure White Print / Save as PDF opened!');
  };

  const getFileBaseName = () => {
    const safeParty = (quotation.party?.firmName || 'Customer')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return `ANIMEX-Quotation-${quotation.quotationNo}-${safeParty || 'Customer'}`;
  };

  const captureQuotationCanvas = async (): Promise<HTMLCanvasElement> => {
    const sourceEl = document.getElementById('printable-portal-quotation');
    if (!sourceEl) {
      throw new Error('Quotation preview element not found');
    }

    // Ensure logo & signature images have loaded before rasterizing
    const imgs = Array.from(sourceEl.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.addEventListener('load', () => resolve(), { once: true });
              img.addEventListener('error', () => resolve(), { once: true });
            })
      )
    );

    const captureWidth = 840;
    return html2canvas(sourceEl, {
      scale: 3,
      backgroundColor: '#ffffff',
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: captureWidth,
      windowWidth: 1024,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc) => {
        const clonedTarget = clonedDoc.getElementById('printable-portal-quotation');
        if (clonedTarget) {
          clonedTarget.style.width = `${captureWidth}px`;
          clonedTarget.style.maxWidth = `${captureWidth}px`;
          clonedTarget.style.minWidth = `${captureWidth}px`;
          clonedTarget.style.margin = '0';
          clonedTarget.style.padding = '22px 26px';
          clonedTarget.style.background = '#ffffff';
          clonedTarget.style.fontFamily = 'Arial, Helvetica, sans-serif';
          if (clonedTarget.parentElement) {
            clonedTarget.parentElement.style.overflow = 'visible';
            clonedTarget.parentElement.style.width = `${captureWidth}px`;
          }
          // Counteract html2canvas downward text baseline offset inside pill badges & header stamp
          clonedTarget.querySelectorAll<HTMLElement>('[data-pdf-badge="true"]').forEach((badge) => {
            badge.style.display = 'inline-block';
            badge.style.verticalAlign = 'middle';
            badge.style.lineHeight = '1';
            badge.style.paddingTop = '2px';
            badge.style.paddingBottom = '8px';
          });
        }
      },
    });
  };

  const buildPdfFromCanvas = (canvas: HTMLCanvasElement): Blob => {
    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 6;
    const maxW = pageWidth - margin * 2;
    const maxH = pageHeight - margin * 2;

    let renderW = maxW;
    let renderH = (canvas.height * renderW) / canvas.width;
    if (renderH > maxH) {
      renderH = maxH;
      renderW = (canvas.width * renderH) / canvas.height;
    }

    const xOffset = (pageWidth - renderW) / 2;
    pdf.addImage(imgData, 'PNG', xOffset, margin, renderW, renderH, undefined, 'FAST');
    return pdf.output('blob');
  };

  const buildPngFromCanvas = (canvas: HTMLCanvasElement): Promise<Blob> =>
    new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to render Quotation image'))),
        'image/png',
        1.0
      );
    });

  const buildAssetsOnce = (): Promise<{ png: Blob; pdf: Blob } | null> => {
    if (cachedPngBlobRef.current && cachedPdfBlobRef.current) {
      return Promise.resolve({ png: cachedPngBlobRef.current, pdf: cachedPdfBlobRef.current });
    }
    if (prebuildPromiseRef.current) {
      return prebuildPromiseRef.current;
    }
    const job = (async () => {
      try {
        const canvas = await captureQuotationCanvas();
        const [png, pdf] = await Promise.all([
          buildPngFromCanvas(canvas),
          Promise.resolve().then(() => buildPdfFromCanvas(canvas)),
        ]);
        cachedPngBlobRef.current = png;
        cachedPdfBlobRef.current = pdf;
        return { png, pdf };
      } catch {
        return null;
      } finally {
        prebuildPromiseRef.current = null;
      }
    })();
    prebuildPromiseRef.current = job;
    return job;
  };

  const generateQuotationPngBlob = async (): Promise<Blob> => {
    if (cachedPngBlobRef.current) return cachedPngBlobRef.current;
    const assets = await buildAssetsOnce();
    if (assets?.png) return assets.png;
    const canvas = await captureQuotationCanvas();
    const png = await buildPngFromCanvas(canvas);
    cachedPngBlobRef.current = png;
    return png;
  };

  // Pre-build both 300-DPI PDF & PNG immediately when modal mounts so Download File and Send on WhatsApp respond in 0ms
  useEffect(() => {
    cachedPngBlobRef.current = null;
    cachedPdfBlobRef.current = null;
    prebuildPromiseRef.current = null;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        buildAssetsOnce();
      }
    }, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [quotation]);

  const triggerBlobDownload = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const handleDownloadQuotationFile = async () => {
    if (busyAction) return;
    const fileName = `${getFileBaseName()}.pdf`;

    // Instant 0ms path when pre-built PDF is ready in memory
    if (cachedPdfBlobRef.current) {
      triggerBlobDownload(cachedPdfBlobRef.current, fileName);
      showNotice(`PDF Downloaded: "${fileName}" (Single-Page A4 with Logo & Seal).`);
      return;
    }

    setBusyAction('download');
    try {
      const assets = await buildAssetsOnce();
      const blob = assets?.pdf || buildPdfFromCanvas(await captureQuotationCanvas());
      cachedPdfBlobRef.current = blob;
      triggerBlobDownload(blob, fileName);
      showNotice(`PDF Downloaded: "${fileName}" (Single-Page A4 with Logo & Seal).`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      showNotice('Direct PDF download failed. Please use "Download PDF / Print" button.');
    } finally {
      setBusyAction(null);
    }
  };

  const buildWhatsAppChatUrl = () => {
    const digits = (quotation.party?.phone || '').replace(/[^0-9]/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    return waPhone ? `https://wa.me/${waPhone}` : `https://wa.me/91${displayPhone}`;
  };

  const handlePrepareClipboardOnPointerDown = () => {
    copiedOnPointerDownRef.current = false;
    if (
      cachedPngBlobRef.current &&
      typeof navigator.clipboard?.write === 'function' &&
      typeof ClipboardItem !== 'undefined'
    ) {
      try {
        const item = new ClipboardItem({ 'image/png': cachedPngBlobRef.current });
        navigator.clipboard
          .write([item])
          .then(() => {
            copiedOnPointerDownRef.current = true;
          })
          .catch(() => {});
      } catch {
        // Will retry in click handler
      }
    }
  };

  const openWhatsAppTab = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendOnWhatsApp = async () => {
    if (busyAction) return;
    const waUrl = buildWhatsAppChatUrl();
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const imageFileName = `${getFileBaseName()}.png`;

    if (isMobile && typeof navigator.share === 'function') {
      setBusyAction('whatsapp');
      try {
        const pngBlob = await generateQuotationPngBlob();
        const pngFile = new File([pngBlob], imageFileName, { type: 'image/png' });
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [pngFile] })) {
          try {
            await navigator.share({
              files: [pngFile],
              title: `ANIMEX Quotation ${quotation.quotationNo}`,
            });
            showNotice(`Quotation Photo shared cleanly!`);
            return;
          } catch (shareErr: any) {
            if (shareErr?.name === 'AbortError') return;
          }
        }
      } catch {
        // Fall through to opening WhatsApp
      } finally {
        setBusyAction(null);
      }
    }

    // Desktop fast path: copy cached PNG synchronously & open WhatsApp directly (NO extra button, NO download, NO text!)
    if (cachedPngBlobRef.current) {
      let clipboardAttempted = copiedOnPointerDownRef.current;
      if (
        !clipboardAttempted &&
        typeof navigator.clipboard?.write === 'function' &&
        typeof ClipboardItem !== 'undefined'
      ) {
        try {
          const item = new ClipboardItem({ 'image/png': cachedPngBlobRef.current });
          navigator.clipboard.write([item]).catch(() => {});
          clipboardAttempted = true;
        } catch {
          clipboardAttempted = false;
        }
      }

      openWhatsAppTab(waUrl);
      showNotice(
        clipboardAttempted
          ? 'Quotation Photo copied! WhatsApp chat madhe Ctrl + V (Paste) karun Send kara.'
          : 'WhatsApp opened! Please attach the Quotation photo.'
      );
      return;
    }

    // Fallback if user clicked immediately before pre-capture completed
    setBusyAction('whatsapp');
    try {
      let copiedImage = false;
      if (typeof navigator.clipboard?.write === 'function' && typeof ClipboardItem !== 'undefined') {
        try {
          const item = new ClipboardItem({ 'image/png': generateQuotationPngBlob() });
          await navigator.clipboard.write([item]);
          copiedImage = true;
        } catch {
          copiedImage = false;
        }
      }
      if (!copiedImage) {
        const pngBlob = await generateQuotationPngBlob();
        triggerBlobDownload(pngBlob, imageFileName);
      }
      openWhatsAppTab(waUrl);
      showNotice(
        copiedImage
          ? 'Quotation Photo copied! WhatsApp chat madhe Ctrl + V (Paste) karun Send kara.'
          : `Quotation Photo "${imageFileName}" saved! WhatsApp chat madhe attach karun Send kara.`
      );
    } finally {
      setBusyAction(null);
    }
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
            <button
              type="button"
              disabled={busyAction !== null}
              onPointerDown={handlePrepareClipboardOnPointerDown}
              onClick={handleSendOnWhatsApp}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{busyAction === 'whatsapp' ? 'Copying Photo...' : 'Send on WhatsApp'}</span>
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleDownloadQuotationFile}
              className="bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{busyAction === 'download' ? 'Generating PDF...' : 'Download File'}</span>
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
            <strong className="text-sky-700">Download File</strong> for an instant <strong className="text-slate-900">.PDF</strong> (with Logo &amp; Seal),{' '}
            <strong className="text-slate-900">Download PDF / Print</strong>, or <strong className="text-emerald-700">Send on WhatsApp</strong>.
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

              <div className="text-right shrink-0 space-y-1">
                <div
                  data-pdf-badge="true"
                  className="inline-flex items-center justify-center bg-white text-slate-950 border-2 border-slate-900 text-xs font-black uppercase tracking-widest px-3.5 py-1.5 leading-none"
                >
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
              <div className="col-span-7 bg-white border border-slate-300 rounded-md p-2.5 space-y-1">
                <div className="text-[9px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1.5 mb-1">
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
                <div className="text-[9px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1.5 mb-1">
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
                          <div className="flex flex-wrap items-center gap-2 font-extrabold text-slate-950 leading-normal">
                            <span>{item.itemName}</span>
                            {item.isFree && (
                              <span
                                data-pdf-badge="true"
                                className="inline-flex items-center justify-center text-[8.5px] leading-none bg-emerald-50 text-emerald-700 font-black px-2 py-1 rounded border border-emerald-600 uppercase whitespace-nowrap"
                              >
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
                <p className="text-[9px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-1">
                  Commercial Terms &amp; Conditions
                </p>
                <ul className="space-y-0.5 leading-snug pt-0.5 list-none pl-0">
                  <li className="flex items-start gap-1.5">
                    <span className="text-slate-900 font-bold leading-snug">&bull;</span>
                    <span>
                      <strong className="text-slate-900">Payment:</strong>{' '}
                      {quotation.paymentTerms || '100% Advance via NEFT / RTGS / UPI'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-slate-900 font-bold leading-snug">&bull;</span>
                    <span>
                      <strong className="text-slate-900">Delivery:</strong> {quotation.deliveryTime} |{' '}
                      <strong className="text-slate-900">Transport:</strong> {quotation.transportTerms}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-slate-900 font-bold leading-snug">&bull;</span>
                    <span>
                      <strong className="text-slate-900">Supply Terms:</strong> {quotation.termsAndConditions}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-slate-900 font-bold leading-snug">&bull;</span>
                    <span>
                      <strong className="text-slate-900">Jurisdiction:</strong> Subject to Kopargaon / Ahmednagar Jurisdiction only.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="col-span-5 bg-white border border-slate-300 rounded-md p-2.5 text-[9.5px] space-y-0.5 text-slate-700">
                <p className="text-[9px] font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-1">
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
                <p className="text-[9.5px] font-black uppercase text-slate-950 mb-1.5">
                  For {COMPANY_DETAILS.name}
                </p>

                {quotation.signatoryImage ? (
                  <img
                    src={quotation.signatoryImage}
                    alt="Authorized Signature"
                    className="max-h-12 object-contain my-1.5"
                  />
                ) : (
                  <div className="my-1.5 flex items-center gap-3 justify-end">
                    <div
                      aria-label="Official Company Seal"
                      className="w-[70px] h-[70px] rounded-full border-2 border-slate-900 flex items-center justify-center p-1 shrink-0 bg-white"
                    >
                      <div className="w-full h-full rounded-full border border-dashed border-slate-700 flex flex-col items-center justify-center text-center leading-tight px-1 pb-1">
                        <span className="text-[8px] font-black tracking-tight text-slate-950">ANIMEX</span>
                        <span className="text-[5.5px] font-extrabold text-slate-800 leading-[1.15]">
                          ANIMAL HEALTH
                          <br />
                          CARE PVT. LTD.
                        </span>
                        <span className="text-[5px] font-black uppercase text-slate-700 mt-0.5">
                          AUTH. SEAL
                        </span>
                      </div>
                    </div>
                    <span className="text-[14px] font-bold italic text-slate-900 tracking-wide pr-2 leading-normal">
                      {signatoryName}
                    </span>
                  </div>
                )}

                <div className="w-56 border-t border-slate-900 pt-1.5 mt-1 text-center">
                  <p className="text-[10.5px] font-black text-slate-950 leading-normal">{signatoryName}</p>
                  <p className="text-[8.5px] text-slate-600 leading-normal">{signatoryDesignation}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
