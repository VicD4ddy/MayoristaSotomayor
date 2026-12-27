import React from 'react';
import UseAnimations from 'react-useanimations';
import clipboardAnimation from 'react-useanimations/lib/clipboard';
import rotateCcwAnimation from 'react-useanimations/lib/rotateCcw';
import { AlertCircle, CheckCircle2, CreditCard, DollarSign, ExternalLink, History, Printer, Search, X } from 'lucide-react';
import type { Invoice } from '../types';
import {
  buildDebtReminderWhatsAppText,
  formatInvoiceDisplayNumber,
  formatUsd,
  getInvoicePendingUsd,
  getTodayLocalDateStr,
  getValidClientPhone,
  isInvoiceOverdue,
  sendWhatsApp,
} from '../lib/formatters';
import { WhatsAppIcon } from '../components/BrandIcons';

export interface CxcModuleProps {
  invoices: Invoice[];
  cxcFilteredInvoices: Invoice[];
  cxcFilterStatus: 'todos' | 'vencidos' | 'por_vencer' | 'saldados';
  setCxcFilterStatus: React.Dispatch<React.SetStateAction<'todos' | 'vencidos' | 'por_vencer' | 'saldados'>>;
  cxcSearch: string;
  setCxcSearch: React.Dispatch<React.SetStateAction<string>>;
  cxcSearchInputRef: React.RefObject<HTMLInputElement | null>;
  rateMode: 'binance' | 'bcv' | 'manual';
  bcvRate: number;
  activeRateLabel: string;
  rateLoading: boolean;
  isDarkMode: boolean;
  fetchAllRates: (notify?: boolean) => void;
  setPaymentModalInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  setPaymentHistoryInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  setPaymentAmountUsd: React.Dispatch<React.SetStateAction<number | string>>;
  setPaymentMethod: React.Dispatch<React.SetStateAction<'Divisas Efectivo' | 'Zelle' | 'Pago Móvil BCV' | 'Transferencia Bancaria'>>;
  setPaymentReference: React.Dispatch<React.SetStateAction<string>>;
  setPaymentNotes: React.Dispatch<React.SetStateAction<string>>;
  setPreviewInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  showToast: (msg: string) => void;
}

const CxcModule: React.FC<CxcModuleProps> = ({
  invoices,
  cxcFilteredInvoices,
  cxcFilterStatus,
  setCxcFilterStatus,
  cxcSearch,
  setCxcSearch,
  cxcSearchInputRef,
  rateMode,
  bcvRate,
  activeRateLabel,
  rateLoading,
  isDarkMode,
  fetchAllRates,
  setPaymentModalInvoice,
  setPaymentHistoryInvoice,
  setPaymentAmountUsd,
  setPaymentMethod,
  setPaymentReference,
  setPaymentNotes,
  setPreviewInvoice,
  showToast,
}) => {
  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            {/* Encabezado */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                    Cuentas por Cobrar (CxC) & Abonos
                  </h1>
                  <span className={`font-mono tabular-nums ${rateMode === 'binance' ? 'soft-badge-amber' : rateMode === 'bcv' ? 'soft-badge-emerald' : 'soft-badge-neutral'}`}>
                    {activeRateLabel}: Bs. {bcvRate.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Gestión integral de créditos mayoristas, registro de pagos parciales en divisas o bolívares, estados de cuenta y cobranza directa por WhatsApp.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchAllRates(true)}
                  disabled={rateLoading}
                  className="bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] hover:bg-gray-50 dark:hover:bg-[#161F33] text-gray-700 dark:text-slate-300 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs group transition"
                >
                  <div className={rateLoading ? 'animate-spin' : ''}>
                    <UseAnimations
                      animation={rotateCcwAnimation}
                      size={15}
                      strokeColor={isDarkMode ? '#8B9BB4' : '#4B5563'}
                      interaction="hover-replay"
                    />
                  </div>
                  <span>{rateLoading ? 'Sincronizando...' : `Actualizar ${activeRateLabel}`}</span>
                </button>

                <button
                  onClick={() => {
                    const pendingList = invoices.filter(i => (i.balancePendingUsd || 0) > 0);
                    const totalPending = pendingList.reduce((acc, i) => acc + (i.balancePendingUsd || 0), 0);
                    showToast(`Reporte CxC: ${pendingList.length} facturas por cobrar ($${totalPending.toFixed(2)} USD)`);
                  }}
                  className="bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs border border-transparent dark:border-[#28354D] group transition"
                >
                  <UseAnimations
                    animation={clipboardAnimation}
                    size={16}
                    strokeColor="#FFFFFF"
                    interaction="hover-replay"
                  />
                  <span>Resumen de Cobranzas</span>
                </button>
              </div>
            </div>

            {/* Tarjetas KPI de Cobranza */}
            {(() => {
              const todayStr = getTodayLocalDateStr();
              const invoicesWithPending = invoices.filter(i => getInvoicePendingUsd(i) > 0.009);

              const totalPendingUsd = invoicesWithPending.reduce((acc, i) => {
                return acc + getInvoicePendingUsd(i);
              }, 0);

              const overdueInvoices = invoicesWithPending.filter(i => isInvoiceOverdue(i, todayStr));

              const overdueUsd = overdueInvoices.reduce((acc, i) => {
                return acc + getInvoicePendingUsd(i);
              }, 0);

              const totalPaidUsd = invoices.reduce((acc, i) => {
                return acc + (i.amountPaidUsd || 0);
              }, 0);

              const uniqueClientsWithDebt = new Set(invoicesWithPending.map(i => i.clientRif)).size;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {/* Total Por Cobrar */}
                  <div className="bg-white dark:bg-[#0E1422] p-4 rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-2xs">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">Total por Cobrar</span>
                      <span className="p-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-[#FF5C1B]">
                        <DollarSign className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-gray-900 dark:text-white">
                      ${formatUsd(totalPendingUsd)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                      Bs. {(totalPendingUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-gray-400 dark:text-slate-500 mt-2 pt-2 border-t border-gray-100 dark:border-[#1E293B]">
                      {invoicesWithPending.length} facturas con saldo activo
                    </div>
                  </div>

                  {/* Facturas Vencidas (Alerta Roja) */}
                  <div className="bg-white dark:bg-[#0E1422] p-4 rounded-lg border border-red-200 dark:border-red-900/40 shadow-2xs bg-gradient-to-br from-white to-red-50/30 dark:from-[#0E1422] dark:to-red-950/20">
                    <div className="flex items-center justify-between text-red-600 dark:text-red-400 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">Cartera Vencida</span>
                      <span className="p-1.5 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                        <AlertCircle className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                      ${formatUsd(overdueUsd)}
                    </div>
                    <div className="text-xs text-red-500 dark:text-red-400/80 mt-1 font-mono tabular-nums">
                      Bs. {(overdueUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-red-700 dark:text-red-400 font-semibold mt-2 pt-2 border-t border-red-100 dark:border-red-900/30 flex items-center gap-1">
                      <span>⚠️ {overdueInvoices.length} {overdueInvoices.length === 1 ? 'factura requiere' : 'facturas requieren'} cobro urgente</span>
                    </div>
                  </div>

                  {/* Cobrado / Recaudado */}
                  <div className="bg-white dark:bg-[#0E1422] p-4 rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-2xs">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">Total Cobrado</span>
                      <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      ${formatUsd(totalPaidUsd)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                      Bs. {(totalPaidUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-gray-400 dark:text-slate-500 mt-2 pt-2 border-t border-gray-100 dark:border-[#1E293B]">
                      Cobrado de contado y por abonos
                    </div>
                  </div>

                  {/* Clientes en Crédito */}
                  <div className="bg-white dark:bg-[#0E1422] p-4 rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-2xs">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">Clientes con Saldo</span>
                      <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                        <CreditCard className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-gray-900 dark:text-white">
                      {uniqueClientsWithDebt}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                      Deudores activos en cartera
                    </div>
                    <div className="text-[11px] text-gray-400 dark:text-slate-500 mt-2 pt-2 border-t border-gray-100 dark:border-[#1E293B]">
                      Límite de crédito monitoreado
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Barra de Filtros y Búsqueda */}
            <div className="bg-white dark:bg-[#0E1422] p-4 rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-2xs mb-4 flex flex-wrap items-center justify-between gap-3">
              {/* Pestañas de Filtro */}
              <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-[#161F33] p-1 rounded-xl text-xs">
                <button
                  onClick={() => setCxcFilterStatus('todos')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    cxcFilterStatus === 'todos' ? 'bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white shadow-2xs border border-transparent dark:border-[#28354D]' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Todas con Saldo
                </button>
                <button
                  onClick={() => setCxcFilterStatus('vencidos')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1 ${
                    cxcFilterStatus === 'vencidos' ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 shadow-2xs border border-transparent dark:border-red-900/40' : 'text-gray-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Vencidas</span>
                </button>
                <button
                  onClick={() => setCxcFilterStatus('por_vencer')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    cxcFilterStatus === 'por_vencer' ? 'bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white shadow-2xs border border-transparent dark:border-[#28354D]' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Por Vencer
                </button>
                <button
                  onClick={() => setCxcFilterStatus('saldados')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    cxcFilterStatus === 'saldados' ? 'bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white shadow-2xs border border-transparent dark:border-[#28354D]' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Historial Saldadas
                </button>
              </div>

              {/* Buscador en CxC */}
              <div className="relative flex items-center min-w-[300px] sm:min-w-[380px] flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
                <input
                  ref={cxcSearchInputRef}
                  type="text"
                  value={cxcSearch}
                  onChange={(e) => setCxcSearch(e.target.value)}
                  placeholder="Buscar por cliente, RIF, N° factura, vendedor o repuesto..."
                  aria-label="Buscar en cuentas por cobrar"
                  className={`w-full h-8 pl-8 ${cxcSearch.trim() !== '' ? 'pr-36' : 'pr-9'} text-xs border border-slate-200 dark:border-[#28354D] rounded-lg focus:outline-none focus:border-[#FF5C1B] dark:focus:border-[#FF5C1B] hover:border-slate-300 dark:hover:border-slate-600 bg-gray-50 dark:bg-[#161F33] text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-[#161F33] transition shadow-2xs`}
                />
                <div className="absolute right-2 flex items-center gap-1.5">
                  {cxcSearch ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCxcSearch('');
                        cxcSearchInputRef.current?.focus();
                      }}
                      className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded transition cursor-pointer"
                      title="Limpiar búsqueda"
                      aria-label="Limpiar búsqueda"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#28354D] rounded pointer-events-none">
                      /
                    </kbd>
                  )}
                  {cxcSearch.trim() !== '' && (
                    <span className="text-[10px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/50 whitespace-nowrap">
                      {cxcFilteredInvoices.length} {cxcFilteredInvoices.length === 1 ? 'coincidencia' : 'coincidencias'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* TABLA PRINCIPAL DE CUENTAS POR COBRAR */}
            <div className="bg-white dark:bg-[#0E1422] rounded-lg border border-slate-200 dark:border-[#1E293B] shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-[#1E293B] bg-gray-50/70 dark:bg-[#12192B] text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Documento</th>
                      <th className="py-3 px-3">Cliente Mayorista</th>
                      <th className="py-3 px-3">Vendedor</th>
                      <th className="py-3 px-3">Condición / Vencimiento</th>
                      <th className="py-3 px-3 text-right">Total Factura</th>
                      <th className="py-3 px-3 text-right">Abonado ($)</th>
                      <th className="py-3 px-3 text-right">Saldo Pendiente</th>
                      <th className="py-3 px-3 text-center">Estado</th>
                      <th className="py-3 pr-4 pl-2 text-right">Acciones de Cobranza</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                    {cxcFilteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-gray-400 dark:text-slate-500">
                          {cxcSearch.trim() !== '' ? (
                            <div className="flex flex-col items-center justify-center gap-2 max-w-md mx-auto">
                              <Search className="w-8 h-8 text-amber-500/80" />
                              <span className="font-semibold text-gray-800 dark:text-slate-200 text-sm">
                                No se encontraron facturas ni abonos para "{cxcSearch}"
                              </span>
                              <span className="text-xs text-gray-500 dark:text-slate-400 text-center">
                                No hay resultados que coincidan por cliente, RIF, N° de factura, vendedor, repuesto o dirección.
                              </span>
                              <button
                                type="button"
                                onClick={() => setCxcSearch('')}
                                className="mt-2 px-3 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                              >
                                <X size={13} />
                                <span>Limpiar búsqueda</span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-2">
                              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                              <span className="font-medium text-gray-600 dark:text-slate-300">
                                No hay cuentas por cobrar pendientes.
                              </span>
                              <span className="text-xs text-gray-400 dark:text-slate-500">
                                Las ventas a crédito aparecerán aquí automáticamente.
                              </span>
                            </div>
                          )}
                        </td>
                      </tr>
                    ) : (() => {
                      const todayStr = getTodayLocalDateStr();
                      return cxcFilteredInvoices.map(inv => {
                        const pendingUsd = getInvoicePendingUsd(inv);
                        const paidUsd = inv.amountPaidUsd || 0;
                        const percentagePaid = inv.totalUsd > 0 ? Math.min(100, Math.round((paidUsd / inv.totalUsd) * 100)) : 100;
                        const isOverdue = isInvoiceOverdue(inv, todayStr);
                        const validPhone = getValidClientPhone(inv.clientPhone);
                        const shortId = formatInvoiceDisplayNumber(inv.id);
                        const hasDistinctRawId = inv.id.trim() !== shortId;
                        const matchedLine = cxcSearch.trim() !== ''
                          ? (inv.lines || []).find(l =>
                              l.sku.toLowerCase().includes(cxcSearch.toLowerCase().trim()) ||
                              l.name.toLowerCase().includes(cxcSearch.toLowerCase().trim())
                            )
                          : null;

                        return (
                          <tr key={inv.id} className="hover:bg-gray-50/70 dark:hover:bg-[#161F33]/40 transition group">
                            {/* Documento */}
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setPreviewInvoice(inv)}
                                  className="font-bold text-[#FF5C1B] hover:underline font-mono tabular-nums text-left cursor-pointer flex items-center gap-1"
                                >
                                  <span>N° {shortId}</span>
                                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                                </button>
                                {hasDistinctRawId && (
                                  <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded bg-gray-100 dark:bg-[#161F33] text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-[#28354D]" title="ID interno">
                                    {inv.id}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-gray-400 dark:text-slate-500 mt-0.5">
                                Emisión: {inv.date}
                              </div>
                            </td>

                            {/* Cliente */}
                            <td className="py-3 px-3">
                              <div className="font-bold text-gray-900 dark:text-white">{inv.clientName}</div>
                              <div className="text-[11px] text-gray-500 dark:text-slate-400 font-mono tabular-nums">
                                RIF: {inv.clientRif} •{' '}
                                {validPhone ? (
                                  validPhone
                                ) : (
                                  <span className="italic font-sans text-slate-400 dark:text-slate-500">Sin teléfono</span>
                                )}
                              </div>
                              {matchedLine && (
                                <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/50">
                                  <span className="font-medium">Repuesto coincidente:</span>
                                  <strong className="truncate max-w-[200px]" title={matchedLine.name}>
                                    {matchedLine.name} ({matchedLine.sku})
                                  </strong>
                                </div>
                              )}
                            </td>

                            {/* Vendedor */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="text-gray-800 dark:text-slate-200 font-medium">{inv.sellerName}</div>
                              <div className="text-[11px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                                Com: {inv.commissionRate}%
                              </div>
                            </td>

                            {/* Condición / Vencimiento */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="block font-medium text-gray-700 dark:text-slate-300">
                                {inv.paymentCondition}
                              </span>
                              {inv.dueDate && (
                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums font-semibold mt-0.5 ${
                                    isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-slate-500'
                                  }`}
                                >
                                  {isOverdue && <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />}
                                  <span>Vence: {inv.dueDate}</span>
                                </span>
                              )}
                            </td>

                            {/* Total Factura */}
                            <td className="py-3 px-3 text-right whitespace-nowrap font-bold font-mono tabular-nums text-gray-900 dark:text-white">
                              ${formatUsd(inv.totalUsd)}
                            </td>

                            {/* Total Abonado */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                ${formatUsd(paidUsd)}
                              </div>
                              <div className="w-20 ml-auto bg-gray-200 dark:bg-[#1E293B] h-1.5 rounded-full mt-1 overflow-hidden">
                                <div
                                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                                  style={{ width: `${percentagePaid}%` }}
                                />
                              </div>
                              <div className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-slate-500 mt-0.5">
                                {percentagePaid}% cubierto
                              </div>
                            </td>

                            {/* Saldo Pendiente */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className={`font-extrabold font-mono tabular-nums text-sm ${pendingUsd > 0 ? (isOverdue ? 'text-red-600 dark:text-red-400' : 'text-[#FF5C1B]') : 'text-gray-400 dark:text-slate-500'}`}>
                                ${formatUsd(pendingUsd)}
                              </div>
                              <div className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                                Bs. {(pendingUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                            </td>

                            {/* Estado Badge */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                  pendingUsd <= 0.009
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                    : isOverdue
                                    ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/40'
                                    : paidUsd > 0
                                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {pendingUsd <= 0.009
                                  ? 'Saldada'
                                  : isOverdue
                                  ? 'Vencida'
                                  : paidUsd > 0
                                  ? 'Abono Parcial'
                                  : 'Pendiente'}
                              </span>
                            </td>

                            {/* Acciones */}
                            <td className="py-3 pr-4 pl-2 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Botón Registrar Abono */}
                                {pendingUsd > 0 && (
                                  <button
                                    onClick={() => {
                                      setPaymentModalInvoice(inv);
                                      setPaymentAmountUsd(pendingUsd.toFixed(2));
                                      setPaymentMethod('Divisas Efectivo');
                                      setPaymentReference('');
                                      setPaymentNotes('');
                                    }}
                                    className="px-2.5 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer transition shadow-2xs"
                                    title="Registrar Abono o Pago"
                                  >
                                    <DollarSign className="w-3.5 h-3.5" />
                                    <span>Abonar</span>
                                  </button>
                                )}

                                {/* Botón Historial de Pagos */}
                                <button
                                  onClick={() => setPaymentHistoryInvoice(inv)}
                                  className="btn-icon"
                                  title="Ver historial de abonos"
                                >
                                  <History className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón Enviar Cobranza por WhatsApp */}
                                <button
                                  type="button"
                                  disabled={!validPhone}
                                  onClick={() => {
                                    if (!validPhone) return;
                                    const text = buildDebtReminderWhatsAppText(inv, bcvRate, activeRateLabel);
                                    sendWhatsApp(text, validPhone);
                                    showToast(`Recordatorio de cobro enviado a ${inv.clientName}`);
                                  }}
                                  className={
                                    validPhone
                                      ? 'p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition shadow-2xs'
                                      : 'p-1.5 rounded-lg bg-slate-200 dark:bg-[#1E293B] text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                                  }
                                  title={
                                    validPhone
                                      ? 'Enviar recordatorio formal por WhatsApp'
                                      : 'Cliente sin teléfono registrado'
                                  }
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5" />
                                </button>

                                {/* Botón Ver Factura */}
                                <button
                                  onClick={() => setPreviewInvoice(inv)}
                                  className="btn-icon"
                                  title="Ver documento / Imprimir"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
  );
};

export default CxcModule;
