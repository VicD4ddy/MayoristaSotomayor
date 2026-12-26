import React from 'react';
import { Printer, X } from 'lucide-react';
import type { Client, Invoice } from '../../types';
import {
  buildInvoiceWhatsAppText,
  formatDateMMDDYYYY,
  formatInvoiceDisplayNumber,
  getDocumentPdfTitle,
  getDocumentTitle,
  sendWhatsApp,
} from '../../lib/formatters';
import { WhatsAppIcon } from '../BrandIcons';

export interface InvoicePreviewModalProps {
  previewInvoice: Invoice | null;
  setPreviewInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  activeClient: Client | undefined;
  bcvRate: number;
  activeRateLabel: string;
  handlePrintPdfDocument: () => void;
  showToast: (msg: string) => void;
}

const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  previewInvoice,
  setPreviewInvoice,
  activeClient,
  bcvRate,
  activeRateLabel,
  handlePrintPdfDocument,
  showToast,
}) => {
  return (
    <>
      {/* ============================================================
          MODAL DE VISTA PREVIA IMPRIMIBLE DE FACTURA / NOTA / COTIZACIÓN
      ============================================================ */}
      {previewInvoice && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 text-xs print-only relative my-auto">
            {/* BARRA SUPERIOR DE ACCIONES (OCULTA EN IMPRESIÓN) */}
            <div className="flex flex-wrap items-center justify-between pb-4 mb-6 border-b border-gray-200 print:hidden gap-3">
              {/* Switcher de Tipo de Documento */}
              <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPreviewInvoice({ ...previewInvoice, documentType: 'Nota de Entrega Mayorista' })}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    getDocumentTitle(previewInvoice.documentType) === 'Nota De Entrega'
                      ? 'bg-[#235836] text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Nota de Entrega
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewInvoice({ ...previewInvoice, documentType: 'Cotización Mayorista Formal' })}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    getDocumentTitle(previewInvoice.documentType) === 'Cotización'
                      ? 'bg-[#235836] text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Cotización
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewInvoice({ ...previewInvoice, documentType: 'Factura Fiscal SENIAT (+16% IVA)' })}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    getDocumentTitle(previewInvoice.documentType) === 'Factura'
                      ? 'bg-[#235836] text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Factura
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdfDocument}
                  title={`Guardar como PDF: ${getDocumentPdfTitle(previewInvoice)}.pdf`}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white font-semibold text-xs text-slate-700 flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer shadow-2xs active:scale-[0.98] transition"
                >
                  <Printer className="w-3.5 h-3.5 text-gray-600" />
                  <span>Imprimir / Guardar PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewInvoice(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer transition"
                  title="Cerrar vista previa"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* =========================================================
                DOCUMENTO IMPRESO / IDÉNTICO AL PDF OFICIAL SOTOMAYOR
            ========================================================= */}
            <div className="bg-white text-gray-900 print:p-0">
              
              {/* 1. ENCABEZADO: 3 COLUMNAS (DATOS EMPRESA | TÍTULO Y NÚMERO | LOGO) */}
              <div className="grid grid-cols-12 items-start gap-4 pb-5 mb-5 border-b border-gray-200">
                {/* Columna Izquierda: Datos Fiscales y Contacto Repuestos Sotomayor */}
                <div className="col-span-5 space-y-0.5 text-[11px] text-gray-800 leading-tight">
                  <h1 className="text-sm font-black text-gray-950 tracking-tight mb-1">
                    Repuestos Sotomayor C.A.
                  </h1>
                  <p className="text-gray-600">
                    Calle Padre Alfonso cruce con Avenida Michelena. Sector La Candelaria
                  </p>
                  <p className="text-gray-600 font-medium">Valencia, Carabobo 2001</p>
                  <p className="text-gray-700 font-mono font-medium">4124236129</p>
                  <p className="text-gray-700">Sealproautoparts@gmail.com</p>
                  <p className="text-[#235836] font-semibold">www.repuestosotomayor.com</p>
                </div>

                {/* Columna Central: Título Verde Dinámico y Correlativo 4 Dígitos */}
                <div className="col-span-4 text-center flex flex-col items-center justify-center pt-1">
                  <span className="text-xl sm:text-2xl font-black text-[#235836] tracking-tight leading-none uppercase">
                    {getDocumentTitle(previewInvoice.documentType)}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-[#235836] font-mono tracking-widest mt-1">
                    {formatInvoiceDisplayNumber(previewInvoice.id)}
                  </span>
                </div>

                {/* Columna Derecha: Logo Oficial Repuestos Sotomayor */}
                <div className="col-span-3 flex justify-end items-center pt-1">
                  <img
                    src="/LogoRepuestosSotomayor.png"
                    alt="Repuestos Sotomayor Logo"
                    className="h-12 sm:h-14 w-auto max-w-full object-contain"
                  />
                </div>
              </div>

              {/* 2. DATOS DEL CLIENTE Y TRÍPTICO VERDE (LADO A LADO EN LA MISMA FILA) */}
              <div className="grid grid-cols-12 gap-4 items-start mb-5">
                {/* Lado Izquierdo (5 cols): FACTURAR A */}
                <div className="col-span-12 sm:col-span-5 text-[11px] leading-tight space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-[#235836] tracking-wider block mb-1">
                    FACTURAR A:
                  </span>
                  <p className="text-xs font-black uppercase tracking-tight text-gray-950">
                    {previewInvoice.clientName}
                  </p>
                  <p className="font-mono font-bold text-gray-700">
                    RIF: {previewInvoice.clientRif}
                  </p>
                  <p className="text-gray-600 max-w-sm">
                    {previewInvoice.clientAddress || (activeClient && activeClient.address) || 'Valencia, Edo. Carabobo'}
                  </p>
                  {previewInvoice.clientPhone && (
                    <p className="text-gray-600 font-mono">
                      Telf: {previewInvoice.clientPhone}
                    </p>
                  )}
                  {previewInvoice.sellerName && (
                    <p className="text-[10px] text-gray-500 pt-0.5">
                      Asesor Comercial: <strong className="text-gray-700">{previewInvoice.sellerName}</strong>
                    </p>
                  )}
                </div>

                {/* Lado Derecho (7 cols): TRÍPTICO VERDE (FECHA | PAGAR | FECHA DE VENCIMIENTO) */}
                <div className="col-span-12 sm:col-span-7">
                  <div className="border-y-2 border-[#235836] grid grid-cols-3 divide-x divide-[#235836] overflow-hidden">
                    {/* Caja 1: FECHA */}
                    <div className="bg-[#DCEBDC] py-2 px-2 text-center flex flex-col items-center justify-center min-h-[58px]">
                      <span className="text-[10px] font-black tracking-wider uppercase text-[#235836]">
                        FECHA
                      </span>
                      <span className="text-xs font-bold font-mono text-gray-900 mt-0.5">
                        {formatDateMMDDYYYY(previewInvoice.date)}
                      </span>
                    </div>

                    {/* Caja 2: PAGAR */}
                    <div className="bg-[#235836] py-2 px-2 text-center flex flex-col items-center justify-center text-white min-h-[58px]">
                      <span className="text-[10px] font-black tracking-wider uppercase text-emerald-100">
                        PAGAR
                      </span>
                      <span className="text-sm font-black font-mono text-white mt-0.5">
                        ${previewInvoice.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-[8.5px] text-emerald-100/90 font-medium leading-tight">
                        {previewInvoice.paymentCondition.includes('Crédito') || previewInvoice.paymentCondition.includes('credito')
                          ? previewInvoice.paymentCondition
                          : 'A la recepción'}
                      </span>
                    </div>

                    {/* Caja 3: FECHA DE VENCIMIENTO */}
                    <div className="bg-[#DCEBDC] py-2 px-2 text-center flex flex-col items-center justify-center min-h-[58px]">
                      <span className="text-[9.5px] font-black tracking-wider uppercase text-[#235836] leading-tight">
                        FECHA DE VENCIMIENTO
                      </span>
                      <span className="text-xs font-bold font-mono text-gray-900 mt-0.5">
                        {formatDateMMDDYYYY(previewInvoice.dueDate || previewInvoice.date)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. TABLA DE PRODUCTOS (SKU | DESCRIPCIÓN | CANTIDAD | PRECIO UNITARIO | TOTAL) */}
              <div className="mb-5">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b-2 border-[#235836] text-[#235836]">
                      <th className="py-2 px-2 font-black uppercase tracking-wider w-[18%]">
                        SKU / CÓDIGO
                      </th>
                      <th className="py-2 px-2 font-black uppercase tracking-wider w-[46%]">
                        DESCRIPCIÓN
                      </th>
                      <th className="py-2 px-2 font-black uppercase tracking-wider text-center w-[12%]">
                        CANTIDAD
                      </th>
                      <th className="py-2 px-2 font-black uppercase tracking-wider text-right w-[12%]">
                        PRECIO UNITARIO
                      </th>
                      <th className="py-2 px-2 font-black uppercase tracking-wider text-right w-[12%]">
                        TOTAL
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {previewInvoice.lines && previewInvoice.lines.map((l, i) => (
                      <tr key={i} className="hover:bg-emerald-50/20">
                        <td className="py-2.5 px-2 font-mono font-bold text-gray-900 align-top">
                          {l.sku}
                        </td>
                        <td className="py-2.5 px-2 text-gray-800 font-medium align-top leading-tight">
                          {l.name}
                        </td>
                        <td className="py-2.5 px-2 text-center font-bold text-gray-900 align-top">
                          {l.qty}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-gray-900 align-top">
                          ${l.price.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-gray-950 align-top">
                          ${(l.qty * l.price).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 5. SECCIÓN INFERIOR: TOTAL A PAGAR Y GRACIAS (100% USD, SIN BOLÍVARES NI BCV) */}
              <div className="border-t-2 border-[#235836] pt-4 mb-4">
                <div className="flex flex-col items-end text-right">
                  <div className="space-y-1 w-full max-w-xs">
                    {previewInvoice.discountUsd > 0 && (
                      <div className="flex justify-between text-xs text-emerald-800 font-medium">
                        <span>Descuento:</span>
                        <span className="font-mono">-${previewInvoice.discountUsd.toFixed(2)}</span>
                      </div>
                    )}
                    {previewInvoice.taxUsd > 0 && (
                      <div className="flex justify-between text-xs text-gray-600 font-medium">
                        <span>IVA (16%):</span>
                        <span className="font-mono">+${previewInvoice.taxUsd.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-baseline pt-1 border-t border-gray-200">
                      <span className="text-xs font-black uppercase text-[#235836] tracking-wider">
                        TOTAL A PAGAR
                      </span>
                      <span className="text-xl font-black font-mono text-[#235836]">
                        ${previewInvoice.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 text-[#235836] font-black text-sm tracking-widest uppercase">
                    GRACIAS.
                  </div>
                </div>
              </div>

            </div>

            {/* BOTONES INFERIORES DE ACCIÓN (OCULTOS AL IMPRIMIR) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-gray-200 mt-4 print:hidden">
              {/* Botón WhatsApp */}
              <button
                type="button"
                onClick={() => {
                  const text = buildInvoiceWhatsAppText(
                    previewInvoice,
                    bcvRate,
                    (previewInvoice.documentType || '').includes('Cotización'),
                    activeRateLabel
                  );
                  sendWhatsApp(text, previewInvoice.clientPhone);
                  showToast('Documento enviado a WhatsApp');
                }}
                className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer active:scale-[0.98] transition shadow-2xs"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Enviar por WhatsApp</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdfDocument}
                  title={`Guardar como PDF: ${getDocumentPdfTitle(previewInvoice)}.pdf`}
                  className="h-9 px-4 rounded-lg bg-[#235836] hover:bg-[#1b442a] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-white" />
                  <span>Imprimir / Guardar PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewInvoice(null)}
                  className="h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer active:scale-[0.98] transition shadow-2xs"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default InvoicePreviewModal;
