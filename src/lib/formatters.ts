import type { Invoice, PaymentInstallment } from '../types';

export const ORIGINAL_DOCUMENT_TITLE = 'Repuestos Sotomayor, C.A. — Sistema Mayorista & Facturación';


// ==========================================
// UTILIDADES DE ENVÍO POR WHATSAPP
// ==========================================
export const sendWhatsApp = (text: string, phone?: string) => {
  const cleanPhone = phone ? phone.replace(/[^0-9]/g, '') : '';
  const finalPhone = cleanPhone
    ? cleanPhone.startsWith('58')
      ? cleanPhone
      : `58${cleanPhone.replace(/^0/, '')}`
    : '';
  const url = finalPhone
    ? `https://api.whatsapp.com/send?phone=${finalPhone}&text=${encodeURIComponent(text)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
};


export const buildInvoiceWhatsAppText = (inv: Invoice, bcvRate: number, isQuote = false, rateLabel = "Tasa") => {
  const docTitle = isQuote ? 'COTIZACIÓN' : (inv.documentType || 'NOTA DE ENTREGA / FACTURA');
  const itemsText = inv.lines && inv.lines.length > 0
    ? inv.lines.map(l => `• *${l.qty}x* ${l.name} (${l.sku}) → *$${(l.qty * l.price).toFixed(2)}*`).join('\n')
    : '• Repuestos al mayor según documento adjunto';

  const totalBs = (inv.totalUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pending = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : (inv.status === 'Cobrada' ? 0 : inv.totalUsd);
  const pendingBs = (pending * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return `🚗 *REPUESTOS SOTOMAYOR, C.A.*
*Distribución Mayorista de Autopartes*
📍 Av. Michelena, Valencia - Edo. Carabobo
RIF: J-07590371-4 | Telf: (0241) 832-9011
━━━━━━━━━━━━━━━━━━━━
📄 *${docTitle}:* ${inv.id}
📅 *Fecha:* ${inv.date} ${inv.dueDate ? `\n⏳ *Vence:* ${inv.dueDate}` : ''}
👤 *Cliente:* ${inv.clientName}
🆔 *RIF:* ${inv.clientRif}
💼 *Asesor Comercial:* ${inv.sellerName}
💳 *Condición:* ${inv.paymentCondition}

📦 *DETALLE DE REPUESTOS:*
${itemsText}

━━━━━━━━━━━━━━━━━━━━
💵 *Subtotal:* $${inv.subtotalUsd.toFixed(2)} USD
${inv.discountUsd > 0 ? `🏷️ *Descuento:* -$${inv.discountUsd.toFixed(2)} USD\n` : ''}${inv.taxUsd > 0 ? `🏛️ *IVA (16%):* +$${inv.taxUsd.toFixed(2)} USD\n` : ''}💰 *TOTAL A PAGAR:* *$${inv.totalUsd.toFixed(2)} USD*
🇻🇪 *Equivalente en Bolívares:* *Bs. ${totalBs}* (${rateLabel}: Bs. ${bcvRate.toFixed(2)})

${pending > 0 ? `⚠️ *SALDO PENDIENTE:* *$${pending.toFixed(2)} USD* (Bs. ${pendingBs})\n` : '✅ *ESTADO:* Pagado / Solvente\n'}
🏦 *DATOS BANCARIOS OFICIALES:*
• *Pago Móvil:* Banesco (0134) | RIF: J-07590371-4 | Telf: 0412-8329011
• *Zelle:* pagos@repuestossotomayor.com (Repuestos Sotomayor C.A.)
• *Transferencia:* Banesco Cta. Corriente 0134-0078-41-0781044455

_Por favor confirmar el pago enviando el comprobante de la transferencia o Pago Móvil._`;
};

export const buildDebtReminderWhatsAppText = (inv: Invoice, bcvRate: number, rateLabel = "Tasa") => {
  const pending = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : inv.totalUsd;
  const pendingBs = (pending * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const paid = inv.amountPaidUsd || 0;

  return `🚗 *REPUESTOS SOTOMAYOR, C.A.*
*Departamento de Administración y Cobranzas*
Valencia, Edo. Carabobo | RIF: J-07590371-4
━━━━━━━━━━━━━━━━━━━━
Estimado aliado comercial *${inv.clientName}*,

Esperamos se encuentre excelente. Le recordamos el estado actual de su cuenta por cobrar:

📄 *Documento:* ${inv.id}
📅 *Fecha de Emisión:* ${inv.date}
⏳ *Vencimiento:* ${inv.dueDate || 'Vencimiento Inmediato'}
💼 *Condición de Crédito:* ${inv.paymentCondition}

💰 *Monto Original:* $${inv.totalUsd.toFixed(2)} USD
✅ *Total Abonado a la fecha:* $${paid.toFixed(2)} USD
🔴 *SALDO PENDIENTE:* *$${pending.toFixed(2)} USD*
🇻🇪 *Equiv. Hoy:* *Bs. ${pendingBs}* (${rateLabel}: Bs. ${bcvRate.toFixed(2)})

🏦 *DATOS BANCARIOS PARA SU PAGO:*
• *Pago Móvil:* Banesco (0134) | RIF: J-07590371-4 | 0412-8329011
• *Zelle:* pagos@repuestossotomayor.com
• *Transferencia:* Banesco 0134-0078-41-0781044455

Agradecemos nos comparta el comprobante de su abono o pago para actualizar su estado de cuenta de inmediato.
_Atte. Cobranzas / Repuestos Sotomayor Valencia_`;
};

export const buildPaymentReceiptWhatsAppText = (inv: Invoice, payment: PaymentInstallment, bcvRate: number, rateLabel = "Tasa") => {
  const pending = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : 0;
  const pendingBs = (pending * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return `🚗 *REPUESTOS SOTOMAYOR, C.A.*
*RECIBO DE ABONO / COBRANZA*
━━━━━━━━━━━━━━━━━━━━
Comprobante N°: *${payment.id}*
📅 *Fecha:* ${payment.date}
👤 *Cliente:* ${inv.clientName}
📄 *Documento Asociado:* ${inv.id}

💵 *MONTO ABONADO:* *$${payment.amountUsd.toFixed(2)} USD*
🇻🇪 *Equiv. en Bolívares:* *Bs. ${payment.amountVed.toLocaleString('es-VE', { minimumFractionDigits: 2 })}* (Tasa: Bs. ${payment.bcvRate.toFixed(2)})
💳 *Forma de Pago:* ${payment.method}
🔖 *Referencia Bancaria:* ${payment.reference}
${payment.notes ? `📝 *Observaciones:* ${payment.notes}\n` : ''}
━━━━━━━━━━━━━━━━━━━━
${pending > 0 ? `⚠️ *SALDO RESTANTE:* $${pending.toFixed(2)} USD (Bs. ${pendingBs})` : '🎉 *ESTA FACTURA HA SIDO SALDADA EN SU TOTALIDAD*'}

_¡Agradecemos su puntual pago y confianza comercial!_`;
};

export const formatDateMMDDYYYY = (dateStr?: string): string => {
  if (!dateStr) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[1]}/${parts[2]}/${parts[0]}`;
  }
  return dateStr;
};

export const formatInvoiceDisplayNumber = (id: string): string => {
  if (!id || !id.trim()) return '00001';
  return id.trim();
};

export const getTodayLocalDateStr = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isQuoteInvoice = (inv: Pick<Invoice, 'documentType'>): boolean => {
  const dt = (inv.documentType || '').toLowerCase();
  return dt.includes('cotización') || dt.includes('cotizacion');
};

export const getInvoicePendingUsd = (inv: Invoice): number => {
  if (isQuoteInvoice(inv)) return 0;
  return inv.balancePendingUsd !== undefined
    ? inv.balancePendingUsd
    : inv.status === 'Cobrada'
      ? 0
      : inv.totalUsd;
};

export const isInvoiceOverdue = (inv: Invoice, todayStr: string = getTodayLocalDateStr()): boolean => {
  const pending = getInvoicePendingUsd(inv);
  if (pending <= 0.009) return false;
  return inv.status === 'Vencida' || Boolean(inv.dueDate && inv.dueDate < todayStr);
};

export const getValidClientPhone = (phone?: string): string => {
  const trimmed = (phone || '').trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/[^0-9]/g, '');
  if (!digits || /^0+$/.test(digits) || digits === '04140000000' || digits === '584140000000') {
    return '';
  }
  return trimmed;
};

export const formatUsd = (amount: number): string => {
  const safe = Number.isFinite(amount) ? amount : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatCurrency = (
  amountUsd: number,
  currency: 'USD' | 'VED',
  rate: number
): string => {
  const safe = Number.isFinite(amountUsd) ? amountUsd : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  if (currency === 'VED') {
    return `${sign}Bs. ${(abs * rate).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `${sign}$${formatUsd(abs)}`;
};

export const formatLocalDateTimeNow = (): string => {
  const now = new Date();
  return now.toLocaleString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const normalizeSearchText = (value?: string): string =>
  (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const downloadCsvFile = (
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | undefined | null>>
): void => {
  const escapeCell = (val: string | number | undefined | null) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getDocumentTitle = (docType?: string): string => {
  if (!docType) return 'Nota De Entrega';
  const lower = docType.toLowerCase();
  if (lower.includes('cotización') || lower.includes('cotizacion')) {
    return 'Cotización';
  }
  if (lower.includes('factura') || lower.includes('seniat') || lower.includes('fiscal')) {
    return 'Factura';
  }
  return 'Nota De Entrega';
};

export const getCleanClientName = (clientName?: string): string => {
  if (!clientName || !clientName.trim()) return 'CLIENTE MOSTRADOR - SOTOMAYOR';
  let clean = clientName.trim();
  // Si proviene de la jerarquía de QuickBooks tipo "VENDEDOR:Nombre Cliente"
  if (clean.includes(':')) {
    const parts = clean.split(':');
    clean = parts[parts.length - 1].trim();
  }
  // Sanitizar caracteres inválidos en sistemas operativos / Windows: / \ : * ? " < > |
  clean = clean.replace(/[/\\:*?"<>|]/g, '').trim();
  if (!clean || clean.toUpperCase().includes('MOSTRADOR')) {
    return 'CLIENTE MOSTRADOR - SOTOMAYOR';
  }
  return clean.toUpperCase();
};

// Generar nombre de documento oficial para impresión y guardado como PDF (Opción C)
export const getDocumentPdfTitle = (invoice: Invoice): string => {
  const clientName = getCleanClientName(invoice.clientName);
  const docTypeStr = getDocumentTitle(invoice.documentType);
  const docNumber = formatInvoiceDisplayNumber(invoice.id).replace(/[/\\:*?"<>|]/g, '-').trim();

  let docTypeName = 'NOTA DE ENTREGA';
  let prefix = 'NE';

  if (docTypeStr.toLowerCase().includes('cotización') || docTypeStr.toLowerCase().includes('cotizacion')) {
    docTypeName = 'COTIZACIÓN';
    prefix = 'COT';
  } else if (docTypeStr.toLowerCase().includes('factura')) {
    docTypeName = 'FACTURA';
    prefix = 'FAC';
  }

  return `${clientName} - ${docTypeName} #${prefix}-${docNumber}`;
};

export function getStoredItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.warn(`Error reading localStorage key "${key}":`, e);
    return defaultValue;
  }
}

// ==========================================
// PURGA AUTOMÁTICA DE DEMO PARA PRODUCCIÓN
// ==========================================
(function purgeDemoLocalStorageForProduction() {
  try {
    const PROD_KEY = 'sotomayor_production_clean_v1';
    if (typeof window !== 'undefined' && !localStorage.getItem(PROD_KEY)) {
      const keysToPurge = [
        'sotomayor_wholesale_sellers',
        'sotomayor_sellers',
        'sotomayor_wholesale_clients',
        'sotomayor_clients',
        'sotomayor_wholesale_invoices',
        'sotomayor_invoices',
        'sotomayor_wholesale_receipts',
        'sotomayor_receipts',
        'sotomayor_wholesale_stock_history',
        'sotomayor_stock_history',
        'sotomayor_wholesale_products',
        'sotomayor_products'
      ];
      keysToPurge.forEach(k => localStorage.removeItem(k));
      localStorage.setItem(PROD_KEY, 'true');
    }
  } catch (e) {
    console.warn('Production clean migration notice:', e);
  }
})();

// Lector seguro con migración retroactiva automática para claves Wholesale
export function getStoredWholesaleItem<T>(wholesaleKey: string, legacyKey: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(wholesaleKey);
    if (item) return JSON.parse(item);
    const legacyItem = localStorage.getItem(legacyKey);
    if (legacyItem) {
      try {
        const parsed = JSON.parse(legacyItem);
        localStorage.setItem(wholesaleKey, legacyItem);
        return parsed;
      } catch {
        return defaultValue;
      }
    }
    return defaultValue;
  } catch (e) {
    console.warn(`Error reading localStorage key "${wholesaleKey}":`, e);
    return defaultValue;
  }
}

// ==========================================
// TIPOS Y DEFINICIÓN DE LOS 6 TEMAS SOTOMAYOR
