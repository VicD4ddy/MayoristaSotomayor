import React from 'react';
import { Check, ChevronRight, Minus, Plus, Save, ShoppingCart, Trash2, X } from 'lucide-react';
import type { Client, InvoiceLine, InvoiceTotals, ModuleId, Product, Seller } from '../types';
import { formatUsd, isQuoteInvoice } from '../lib/formatters';
import ClientSearchSelect from './ClientSearchSelect';

export interface InvoiceDrawerProps {
  activeModule: ModuleId;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  isInvoiceDrawerOpen: boolean;
  setIsInvoiceDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  invoiceCart: InvoiceLine[];
  setInvoiceCart: React.Dispatch<React.SetStateAction<InvoiceLine[]>>;
  products: Product[];
  clients: Client[];
  sellers: Seller[];
  selectedClientId: string;
  setSelectedClientId: React.Dispatch<React.SetStateAction<string>>;
  selectedSellerId: string;
  setSelectedSellerId: React.Dispatch<React.SetStateAction<string>>;
  paymentCondition: string;
  setPaymentCondition: React.Dispatch<React.SetStateAction<string>>;
  documentType: string;
  setDocumentType: React.Dispatch<React.SetStateAction<string>>;
  invoiceCommissionRate: number | string;
  setInvoiceCommissionRate: React.Dispatch<React.SetStateAction<number | string>>;
  editingInvoicePrices: Record<string, string>;
  handleInvoiceLinePriceChange: (productId: string, rawValue: string) => void;
  handleInvoiceLinePriceBlur: (productId: string) => void;
  invoiceTotals: InvoiceTotals;
  handleSaveDraft: () => void;
  handleEmitInvoice: () => void;
  setNewClientModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  customInvoiceNumber: string | null;
  setCustomInvoiceNumber: React.Dispatch<React.SetStateAction<string | null>>;
  defaultNextInvoiceNumber: string;
  isDuplicateInvoiceNumber: boolean;
}

const InvoiceDrawer: React.FC<InvoiceDrawerProps> = ({
  activeModule,
  setActiveModule,
  isInvoiceDrawerOpen,
  setIsInvoiceDrawerOpen,
  invoiceCart,
  setInvoiceCart,
  products,
  clients,
  sellers,
  selectedClientId,
  setSelectedClientId,
  selectedSellerId,
  setSelectedSellerId,
  paymentCondition,
  setPaymentCondition,
  documentType,
  setDocumentType,
  invoiceCommissionRate,
  setInvoiceCommissionRate,
  editingInvoicePrices,
  handleInvoiceLinePriceChange,
  handleInvoiceLinePriceBlur,
  invoiceTotals,
  handleSaveDraft,
  handleEmitInvoice,
  setNewClientModalOpen,
  customInvoiceNumber,
  setCustomInvoiceNumber,
  defaultNextInvoiceNumber,
  isDuplicateInvoiceNumber,
}) => {
  const isQuote = isQuoteInvoice({ documentType });

  return (
    <>
      {/* ============================================================
          DRAWER / PANEL LATERAL: FACTURA EN CREACIÓN EN TIEMPO REAL
      ============================================================ */}
      {isInvoiceDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end pointer-events-none animate-in fade-in duration-200">
          {/* Backdrop sutil clicable para cerrar */}
          <div
            onClick={() => setIsInvoiceDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-auto transition-opacity"
          />

          {/* Panel Lateral Deslizante */}
          <div className="relative w-full sm:w-[460px] h-full bg-white dark:bg-[#0E1422] border-l border-gray-200 dark:border-[#1E293B] shadow-2xl flex flex-col pointer-events-auto z-10 animate-in slide-in-from-right duration-300">
            {/* Header del Panel */}
            <div className="p-4 border-b border-gray-100 dark:border-[#1E293B] bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF5C1B] text-white flex items-center justify-center shadow-xs">
                  <ShoppingCart size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    Factura en Creación
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/80 text-[#FF5C1B] font-mono">
                      {invoiceCart.reduce((acc, i) => acc + i.qty, 0)} {invoiceCart.length === 1 && invoiceCart[0]?.qty === 1 ? 'ítem' : 'ítems'}
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Añade repuestos desde el inventario en tiempo real
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInvoiceDrawerOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
                title="Minimizar panel lateral"
              >
                <X size={18} />
              </button>
            </div>

            {/* Selectores Rápidos de Cliente y Vendedor */}
            <div className="p-4 bg-slate-50/80 dark:bg-[#12192B] border-b border-slate-100 dark:border-[#1E293B] space-y-2.5 shrink-0 relative z-20">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    Cliente Mayorista
                  </label>
                  <ClientSearchSelect
                    clients={clients}
                    selectedClientId={selectedClientId}
                    onSelectClient={setSelectedClientId}
                    onCreateNewClient={() => setNewClientModalOpen(true)}
                    compact={true}
                    showRifInTrigger={false}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase mb-1">
                    Asesor Comercial
                  </label>
                  <select
                    value={selectedSellerId}
                    onChange={e => setSelectedSellerId(e.target.value)}
                    className="w-full text-xs font-semibold px-2 py-1.5 rounded-lg border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                  >
                    {sellers.filter(s => !s.isDeleted && (s.isActive !== false || s.id === selectedSellerId)).map(s => (
                      <option key={s.id} value={s.id} className="dark:bg-[#0E1422]">
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tipo de Documento, Condición de Pago y % Comisión */}
              <div className="grid grid-cols-12 gap-2 text-xs">
                <div className="col-span-5">
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    Tipo Doc.
                  </label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full h-8 text-[11px] font-medium px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-900 dark:text-white focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                  >
                    <option className="dark:bg-[#0E1422]">Nota de Entrega Mayorista (Exenta)</option>
                    <option className="dark:bg-[#0E1422]">Cotización Mayorista Formal</option>
                    <option className="dark:bg-[#0E1422]">Factura Fiscal SENIAT (+16% IVA)</option>
                  </select>
                </div>
                <div className="col-span-4">
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    Condición
                  </label>
                  <select
                    value={paymentCondition}
                    onChange={(e) => setPaymentCondition(e.target.value)}
                    className="w-full h-8 text-[11px] font-medium px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-900 dark:text-white focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                  >
                    <option className="dark:bg-[#0E1422]">Contado (Divisas / Zelle)</option>
                    <option className="dark:bg-[#0E1422]">Pago Móvil / Transferencia (BCV)</option>
                    <option className="dark:bg-[#0E1422]">Crédito 15 Días</option>
                    <option className="dark:bg-[#0E1422]">Crédito 21 Días</option>
                    <option className="dark:bg-[#0E1422]">Crédito 30 Días</option>
                  </select>
                </div>
                <div className="col-span-3">
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    % Com.
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    disabled={isQuote}
                    value={isQuote ? '0' : invoiceCommissionRate}
                    onChange={(e) => setInvoiceCommissionRate(e.target.value)}
                    placeholder="0–20"
                    title={isQuote ? 'No aplica comisión en cotizaciones' : '% de comisión para el asesor en esta factura'}
                    className="w-full h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] disabled:opacity-50 text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              {/* Selector compacto de N° de Documento */}
              <div className="flex items-center gap-2 text-xs">
                <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase whitespace-nowrap">
                  N° Doc.:
                </label>
                <input
                  type="text"
                  value={customInvoiceNumber === null ? defaultNextInvoiceNumber : customInvoiceNumber}
                  onChange={(e) => setCustomInvoiceNumber(e.target.value)}
                  placeholder={defaultNextInvoiceNumber}
                  className={`flex-1 h-8 px-2.5 rounded-lg border font-mono tabular-nums font-semibold text-xs bg-white dark:bg-[#161F33] text-slate-900 dark:text-white focus:outline-none transition ${
                    isDuplicateInvoiceNumber
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-slate-200 dark:border-[#28354D] focus:border-[#FF5C1B]'
                  }`}
                  title="Escribe un N° personalizado (ej. NE-0510) o deja el correlativo automático"
                />
                {customInvoiceNumber !== null && customInvoiceNumber.trim() !== defaultNextInvoiceNumber && (
                  <button
                    type="button"
                    onClick={() => setCustomInvoiceNumber(null)}
                    className="h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-[10px] font-semibold text-[#FF5C1B] hover:bg-slate-50 dark:hover:bg-[#1E293B] cursor-pointer transition shrink-0"
                    title={`Restaurar correlativo automático (${defaultNextInvoiceNumber})`}
                  >
                    Auto
                  </button>
                )}
              </div>
              {isDuplicateInvoiceNumber && (
                <p className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
                  Este N° de documento ya existe en el historial.
                </p>
              )}
            </div>

            {/* Listado de Repuestos en el Carrito */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {invoiceCart.length === 0 ? (
                <div className="py-16 text-center text-gray-400 dark:text-slate-500">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-40 text-gray-400" />
                  <p className="text-xs font-bold text-gray-600 dark:text-slate-300">El carrito de la factura está vacío</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs mx-auto">
                    Haz clic en el icono de carrito 🛒 en cualquier repuesto de la tabla para sumarlo a este documento.
                  </p>
                </div>
              ) : (
                invoiceCart.map((item, idx) => {
                  const productInCatalog = products.find(p => p.id === item.productId);
                  const isStockZero = (productInCatalog?.wholesaleStock ?? productInCatalog?.stock ?? 0) <= 0;

                  return (
                    <div
                      key={item.productId + idx}
                      className="p-3 rounded-xl border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#161F33] flex items-center justify-between gap-3 shadow-2xs hover:border-orange-200 dark:hover:border-orange-900/50 transition"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[11px] text-[#FF5C1B] shrink-0">
                            {item.sku}
                          </span>
                          {isStockZero && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 shrink-0">
                              Preventa (0 stock)
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate" title={item.name}>
                          {item.name}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-slate-400 pt-0.5 flex-wrap">
                          <div className="inline-flex items-center">
                            <span className="font-mono text-gray-400 dark:text-slate-500 mr-0.5">$</span>
                            <input
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={
                                editingInvoicePrices[item.productId] !== undefined
                                  ? editingInvoicePrices[item.productId]
                                  : item.price
                              }
                              onChange={(e) => handleInvoiceLinePriceChange(item.productId, e.target.value)}
                              onBlur={() => handleInvoiceLinePriceBlur(item.productId)}
                              className="w-20 text-right border border-gray-200 dark:border-[#28354D] focus:border-[#FF5C1B] focus:outline-none rounded px-1.5 py-0.5 font-mono tabular-nums font-semibold text-[11px] bg-gray-50 dark:bg-[#12192B] text-gray-900 dark:text-white transition"
                              title="Editar precio unitario"
                            />
                            <span className="ml-1">c/u</span>
                          </div>
                          <span>•</span>
                          <span>
                            Subtotal: <strong className="font-mono tabular-nums text-gray-900 dark:text-slate-200">${(item.qty * item.price).toFixed(2)}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Controles de Cantidad (+ / -) y Eliminar */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-gray-200 dark:border-[#28354D] rounded-lg bg-gray-50 dark:bg-[#12192B] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.qty <= 1) {
                                setInvoiceCart(prev => prev.filter((_, i) => i !== idx));
                              } else {
                                setInvoiceCart(prev => prev.map((l, i) => (i === idx ? { ...l, qty: l.qty - 1 } : l)));
                              }
                            }}
                            className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#1E293B] cursor-pointer transition"
                            title="Disminuir cantidad"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold font-mono text-gray-900 dark:text-white">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setInvoiceCart(prev => prev.map((l, i) => (i === idx ? { ...l, qty: l.qty + 1 } : l)));
                            }}
                            className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#1E293B] cursor-pointer transition"
                            title="Aumentar cantidad"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setInvoiceCart(prev => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer transition"
                          title="Eliminar de la factura"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer con Totales y Botones de Emisión / Guardado */}
            <div className="p-4 bg-gray-50 dark:bg-[#12192B] border-t border-gray-100 dark:border-[#1E293B] space-y-3 shrink-0">
              {/* Total en USD y Bs */}
              <div className="space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold text-gray-600 dark:text-slate-400 uppercase">
                    Total Factura ($):
                  </span>
                  <span className="text-xl font-extrabold text-gray-900 dark:text-white font-mono tabular-nums">
                    ${formatUsd(invoiceTotals.totalUsd)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-[11px] text-gray-500 dark:text-slate-400">
                  <span>Equivalente en Bolívares:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                    Bs. {invoiceTotals.totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={invoiceCart.length === 0}
                  className="btn-secondary w-full"
                >
                  <Save size={14} />
                  <span>Guardar Borrador</span>
                </button>

                <button
                  type="button"
                  onClick={handleEmitInvoice}
                  disabled={invoiceCart.length === 0 || isDuplicateInvoiceNumber}
                  className="btn-primary w-full"
                >
                  <Check size={14} />
                  <span>{isQuote ? 'Emitir Cotización' : 'Emitir Factura'}</span>
                </button>
              </div>

              {/* Botón Ver Facturador Completo */}
              <button
                type="button"
                onClick={() => {
                  setActiveModule('invoicing');
                  setIsInvoiceDrawerOpen(false);
                }}
                className="w-full py-1.5 text-center text-xs font-semibold text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:underline cursor-pointer transition"
              >
                Abrir en pantalla completa de Facturación →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botón Flotante para reabrir la Factura en Creación */}
      {invoiceCart.length > 0 && !isInvoiceDrawerOpen && activeModule !== 'invoicing' && (
        <div className="fixed bottom-6 right-6 z-40 animate-in fade-in slide-in-from-bottom duration-300">
          <button
            type="button"
            onClick={() => setIsInvoiceDrawerOpen(true)}
            className="btn-primary h-auto py-2.5 px-4 gap-3 shadow-lg"
            title="Abrir factura en creación"
          >
            <div className="relative">
              <ShoppingCart size={18} />
              <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-white text-[#FF5C1B] font-mono tabular-nums font-bold text-[9px] flex items-center justify-center shadow-xs">
                {invoiceCart.reduce((a, b) => a + b.qty, 0)}
              </span>
            </div>
            <div className="flex flex-col text-left">
              <span className="leading-tight font-semibold">Factura en Creación</span>
              <span className="font-mono tabular-nums font-bold text-[11px] text-white/90">
                ${invoiceTotals.totalUsd.toFixed(2)}
              </span>
            </div>
            <ChevronRight size={16} className="text-white/80" />
          </button>
        </div>
      )}
    </>
  );
};

export default InvoiceDrawer;
