import React from 'react';
import { ChevronRight, Clock, FileText, Minus, Plus, Trash2, X, Zap } from 'lucide-react';
import type { Invoice, NewPartForm, NewProductInvoiceForm, Product, StockHistoryItem } from '../../types';
import {
  buildPaymentReceiptWhatsAppText,
  formatUsd,
  getValidClientPhone,
  sendWhatsApp,
} from '../../lib/formatters';
import { WhatsAppIcon } from '../BrandIcons';

export interface StockPaymentModalsProps {
  stockModalProduct: { product: Product; mode: 'history' | 'reorder' | 'audit' } | null;
  setStockModalProduct: React.Dispatch<React.SetStateAction<{ product: Product; mode: 'history' | 'reorder' | 'audit' } | null>>;
  modalQtyInput: number | string;
  setModalQtyInput: React.Dispatch<React.SetStateAction<number | string>>;
  modalCostInput: number | string;
  setModalCostInput: React.Dispatch<React.SetStateAction<number | string>>;
  handleConfirmStockModal: (e: React.FormEvent) => void;
  stockHistory: StockHistoryItem[];
  newProductModalOpen: boolean;
  setNewProductModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newPartForm: NewPartForm;
  setNewPartForm: React.Dispatch<React.SetStateAction<NewPartForm>>;
  handleCreateNewPart: (e: React.FormEvent) => void;
  paymentModalInvoice: Invoice | null;
  setPaymentModalInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  paymentHistoryInvoice: Invoice | null;
  setPaymentHistoryInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  paymentAmountUsd: number | string;
  setPaymentAmountUsd: React.Dispatch<React.SetStateAction<number | string>>;
  paymentMethod: 'Divisas Efectivo' | 'Zelle' | 'Pago Móvil BCV' | 'Transferencia Bancaria';
  setPaymentMethod: React.Dispatch<React.SetStateAction<'Divisas Efectivo' | 'Zelle' | 'Pago Móvil BCV' | 'Transferencia Bancaria'>>;
  paymentReference: string;
  setPaymentReference: React.Dispatch<React.SetStateAction<string>>;
  paymentNotes: string;
  setPaymentNotes: React.Dispatch<React.SetStateAction<string>>;
  paymentDate: string;
  setPaymentDate: React.Dispatch<React.SetStateAction<string>>;
  handleRegisterPayment: (e: React.FormEvent) => void;
  handleDeletePayment: (invoice: Invoice, paymentId: string) => void;
  bcvRate: number;
  activeRateLabel: string;
  showToast: (msg: string) => void;
  expressActivationModalProduct: Product | null;
  setExpressActivationModalProduct: React.Dispatch<React.SetStateAction<Product | null>>;
  expressForm: { suggestedPrice: number; billQty: number; initialStock: number };
  setExpressForm: React.Dispatch<React.SetStateAction<{ suggestedPrice: number; billQty: number; initialStock: number }>>;
  getFormulaBPrice: (product: Product) => number;
  handleConfirmExpressActivation: () => void;
  draftsModalOpen: boolean;
  setDraftsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  drafts: Invoice[];
  handleResumeDraft: (draft: Invoice) => void;
  handleDeleteDraft: (draftId: string) => void;
  newProductFromInvoiceModalOpen: boolean;
  setNewProductFromInvoiceModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newProductInvoiceForm: NewProductInvoiceForm;
  setNewProductInvoiceForm: React.Dispatch<React.SetStateAction<NewProductInvoiceForm>>;
  handleSaveNewProductFromInvoice: (e: React.FormEvent) => void;
}

const StockPaymentModals: React.FC<StockPaymentModalsProps> = ({
  stockModalProduct,
  setStockModalProduct,
  modalQtyInput,
  setModalQtyInput,
  modalCostInput,
  setModalCostInput,
  handleConfirmStockModal,
  stockHistory,
  newProductModalOpen,
  setNewProductModalOpen,
  newPartForm,
  setNewPartForm,
  handleCreateNewPart,
  paymentModalInvoice,
  setPaymentModalInvoice,
  paymentHistoryInvoice,
  setPaymentHistoryInvoice,
  paymentAmountUsd,
  setPaymentAmountUsd,
  paymentMethod,
  setPaymentMethod,
  paymentReference,
  setPaymentReference,
  paymentNotes,
  setPaymentNotes,
  paymentDate,
  setPaymentDate,
  handleRegisterPayment,
  handleDeletePayment,
  bcvRate,
  activeRateLabel,
  showToast,
  expressActivationModalProduct,
  setExpressActivationModalProduct,
  expressForm,
  setExpressForm,
  getFormulaBPrice,
  handleConfirmExpressActivation,
  draftsModalOpen,
  setDraftsModalOpen,
  drafts,
  handleResumeDraft,
  handleDeleteDraft,
  newProductFromInvoiceModalOpen,
  setNewProductFromInvoiceModalOpen,
  newProductInvoiceForm,
  setNewProductInvoiceForm,
  handleSaveNewProductFromInvoice,
}) => {
  return (
    <>
      {/* ============================================================
          MODAL FLOTANTE DE REORDENAR / AUDITAR / HISTORIAL DE STOCK
      ============================================================ */}
      {stockModalProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                {stockModalProduct.mode === 'reorder' && 'Ingresar Unidades al Stock'}
                {stockModalProduct.mode === 'audit' && 'Auditar / Ajustar Stock Físico'}
                {stockModalProduct.mode === 'history' && 'Historial de Movimientos del Ítem'}
              </h3>
              <button
                onClick={() => setStockModalProduct(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {stockModalProduct.mode === 'history' ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-gray-50 dark:bg-[#161F33] rounded-lg border border-gray-200/60 dark:border-[#28354D]">
                  <div className="font-bold text-gray-900 dark:text-white">{stockModalProduct.product.name}</div>
                  <div className="text-gray-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                    SKU: {stockModalProduct.product.sku} • Stock Actual: {stockModalProduct.product.stock} und
                  </div>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-[#1E293B] max-h-60 overflow-y-auto">
                  {stockHistory
                    .filter(h => h.sku === stockModalProduct.product.sku)
                    .map(h => (
                      <div key={h.id} className="py-2 flex justify-between items-center">
                        <div>
                          <div className="font-semibold text-gray-800 dark:text-slate-200">{h.type}</div>
                          <div className="text-[11px] text-gray-400 dark:text-slate-500">{h.date} • {h.user}</div>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-gray-900 dark:text-white">{h.qty} und</span>
                      </div>
                    ))}
                  {stockHistory.filter(h => h.sku === stockModalProduct.product.sku).length === 0 && (
                    <div className="py-4 text-center text-gray-400 dark:text-slate-500 italic">
                      Sin movimientos recientes registrados para este SKU
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmStockModal} className="space-y-4 text-xs">
                <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/60 dark:border-[#28354D]">
                  <div className="font-bold text-gray-900 dark:text-white">{stockModalProduct.product.name}</div>
                  <div className="text-gray-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                    <span>SKU: <span className="font-mono tabular-nums text-[#FF5C1B]">{stockModalProduct.product.sku}</span></span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800/40">
                      Stock Mayorista: {stockModalProduct.product.wholesaleStock ?? stockModalProduct.product.stock} unds
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-medium border border-blue-200 dark:border-blue-800/40">
                      Stock Detal (Cotizador): {stockModalProduct.product.retailStock ?? 0} unds
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    {stockModalProduct.mode === 'reorder'
                      ? 'Cantidad que ingresa al Stock Mayorista (+):'
                      : 'Nuevo conteo físico de Stock Mayorista:'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={modalQtyInput}
                    onChange={(e) => setModalQtyInput(e.target.value)}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 text-sm font-bold text-gray-900 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Costo Real Mayorista ($ USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modalCostInput}
                    onChange={(e) => setModalCostInput(e.target.value)}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-medium text-gray-900 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-[#1E293B]">
                  <button
                    type="button"
                    onClick={() => setStockModalProduct(null)}
                    className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] font-semibold cursor-pointer transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-bold cursor-pointer transition shadow-xs"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL PARA CREAR NUEVO REPUESTO EN EL CATÁLOGO
      ============================================================ */}
      {newProductModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Registrar Nuevo Repuesto en Repuestos Sotomayor
              </h3>
              <button
                onClick={() => setNewProductModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewPart} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Descripción del Repuesto / Aplicación
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Bomba de Gasolina Completa Aveo / Optra"
                  value={newPartForm.name}
                  onChange={(e) => setNewPartForm({ ...newPartForm, name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Código SKU / OEM
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. BOS-09812"
                    value={newPartForm.sku}
                    onChange={(e) => setNewPartForm({ ...newPartForm, sku: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums uppercase bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Categoría
                  </label>
                  <select
                    value={newPartForm.category}
                    onChange={(e) => setNewPartForm({ ...newPartForm, category: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white cursor-pointer focus:outline-none focus:border-[#FF5C1B]"
                  >
                    <option className="dark:bg-[#0E1422]">Tren Delantero</option>
                    <option className="dark:bg-[#0E1422]">Distribución</option>
                    <option className="dark:bg-[#0E1422]">Suspensión</option>
                    <option className="dark:bg-[#0E1422]">Motor y Enfriamiento</option>
                    <option className="dark:bg-[#0E1422]">Rodamientos</option>
                    <option className="dark:bg-[#0E1422]">Eléctrico</option>
                    <option className="dark:bg-[#0E1422]">Frenos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Stock Inicial
                  </label>
                  <input
                    type="number"
                    value={newPartForm.stock}
                    onChange={(e) => setNewPartForm({ ...newPartForm, stock: Number(e.target.value) })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-bold bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Costo Real Mayorista ($ USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newPartForm.cost}
                    onChange={(e) => setNewPartForm({ ...newPartForm, cost: Number(e.target.value) })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Precio Mayor ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newPartForm.price}
                    onChange={(e) => setNewPartForm({ ...newPartForm, price: Number(e.target.value) })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-bold text-[#FF5C1B] bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setNewProductModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] font-semibold cursor-pointer transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-bold cursor-pointer transition shadow-xs"
                >
                  Crear Repuesto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL PARA REGISTRAR ABONO / PAGO A FACTURA EN CxC
      ============================================================ */}
      {paymentModalInvoice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">
                  Registrar Abono a Factura de Crédito
                </h3>
                <p className="text-gray-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Documento: <span className="font-mono tabular-nums font-bold text-[#FF5C1B]">{paymentModalInvoice.id}</span> • {paymentModalInvoice.clientName}
                </p>
              </div>
              <button
                onClick={() => setPaymentModalInvoice(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Resumen del Saldo Actual */}
            <div className="bg-gray-50 dark:bg-[#161F33] p-3.5 rounded-xl border border-gray-200/80 dark:border-[#28354D] mb-4 grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] uppercase text-gray-400 dark:text-slate-400 block font-bold">Monto Total Factura</span>
                <span className="text-sm font-bold text-gray-800 dark:text-slate-200">${paymentModalInvoice.totalUsd.toFixed(2)} USD</span>
                <span className="block text-[10px] text-gray-400 dark:text-slate-400 font-mono tabular-nums">
                  Abonado: ${(paymentModalInvoice.amountPaidUsd || 0).toFixed(2)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase text-gray-400 dark:text-slate-400 block font-bold">Saldo Pendiente Hoy</span>
                <span className="text-base font-bold text-[#FF5C1B]">
                  ${(paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd).toFixed(2)} USD
                </span>
                <span className="block text-[11px] font-mono tabular-nums text-gray-600 dark:text-slate-300 font-bold">
                  Bs. {((paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd) * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-gray-400 dark:text-slate-500 block font-normal">
                  ({activeRateLabel})
                </span>
              </div>
            </div>

            <form onSubmit={handleRegisterPayment} className="space-y-3.5">
              {/* Botones de Monto Rápido */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-gray-700 dark:text-slate-300">Monto del Abono en USD ($)</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const pend = paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd;
                        setPaymentAmountUsd((pend * 0.25).toFixed(2));
                      }}
                      className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-[#12192B] hover:bg-gray-200 dark:hover:bg-[#1E293B] text-gray-600 dark:text-slate-300 border border-transparent dark:border-[#28354D] text-[10px] font-bold cursor-pointer"
                    >
                      25%
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const pend = paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd;
                        setPaymentAmountUsd((pend * 0.50).toFixed(2));
                      }}
                      className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-[#12192B] hover:bg-gray-200 dark:hover:bg-[#1E293B] text-gray-600 dark:text-slate-300 border border-transparent dark:border-[#28354D] text-[10px] font-bold cursor-pointer"
                    >
                      50%
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const pend = paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd;
                        setPaymentAmountUsd(pend.toFixed(2));
                      }}
                      className="px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950/40 hover:bg-orange-200 dark:hover:bg-orange-900/50 text-[#FF5C1B] border border-transparent dark:border-orange-900/50 text-[10px] font-bold cursor-pointer"
                    >
                      Saldar 100%
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={(paymentModalInvoice.balancePendingUsd !== undefined ? paymentModalInvoice.balancePendingUsd : paymentModalInvoice.totalUsd).toFixed(2)}
                    required
                    value={paymentAmountUsd}
                    onChange={(e) => setPaymentAmountUsd(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-base font-mono tabular-nums font-bold text-gray-900 dark:text-white border border-gray-300 dark:border-[#28354D] bg-white dark:bg-[#161F33] rounded-lg px-3 py-2 focus:outline-none focus:border-[#FF5C1B]"
                  />
                  {Number(paymentAmountUsd) > 0 && (
                    <div className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
                      <span className="font-mono tabular-nums">Equivalente ({activeRateLabel}): Bs. {(Number(paymentAmountUsd) * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="text-gray-400 dark:text-slate-400 font-mono tabular-nums font-normal">Tasa: Bs. {bcvRate.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Fecha, Método y Referencia de Pago */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Fecha del Abono
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-2.5 py-2 font-mono tabular-nums text-gray-800 dark:text-slate-200 bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Método de Pago
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-2.5 py-2 font-medium text-gray-800 dark:text-slate-200 bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  >
                    <option value="Divisas Efectivo">💵 Divisas Efectivo</option>
                    <option value="Zelle">💳 Zelle</option>
                    <option value="Pago Móvil BCV">📱 Pago Móvil ({activeRateLabel})</option>
                    <option value="Transferencia Bancaria">🏦 Transferencia</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Referencia
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. REF-849201"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-2.5 py-2 font-mono tabular-nums text-gray-800 dark:text-slate-200 bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              {/* Observaciones */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Notas u Observaciones del Cobro
                </label>
                <input
                  type="text"
                  placeholder="Ej. Entregado en efectivo en almacén Valencia / Pago Móvil Banesco"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 text-gray-700 dark:text-slate-200 bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setPaymentModalInvoice(null)}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 font-semibold cursor-pointer hover:bg-gray-50 dark:hover:bg-[#161F33] transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-bold cursor-pointer shadow-xs transition"
                >
                  Confirmar y Registrar Abono
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE HISTORIAL DE PAGOS / ABONOS REGISTRADOS
      ============================================================ */}
      {paymentHistoryInvoice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">
                  Historial de Abonos y Pagos
                </h3>
                <p className="text-gray-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Factura: <span className="font-mono tabular-nums font-bold text-[#FF5C1B]">{paymentHistoryInvoice.id}</span> • {paymentHistoryInvoice.clientName}
                </p>
              </div>
              <button
                onClick={() => setPaymentHistoryInvoice(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-gray-50 dark:bg-[#161F33] p-3 rounded-lg border border-gray-200/80 dark:border-[#28354D] mb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 dark:text-slate-400 block font-bold uppercase">Total Factura</span>
                <span className="font-bold text-gray-900 dark:text-white">${paymentHistoryInvoice.totalUsd.toFixed(2)} USD</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 dark:text-slate-400 block font-bold uppercase">Total Abonado</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">${(paymentHistoryInvoice.amountPaidUsd || 0).toFixed(2)} USD</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 dark:text-slate-400 block font-bold uppercase">Saldo Restante</span>
                <span className="font-extrabold text-[#FF5C1B]">
                  ${(paymentHistoryInvoice.balancePendingUsd !== undefined ? paymentHistoryInvoice.balancePendingUsd : paymentHistoryInvoice.totalUsd).toFixed(2)} USD
                </span>
              </div>
            </div>

            {/* Lista de Abonos */}
            <div className="mb-4 max-h-60 overflow-y-auto">
              {!paymentHistoryInvoice.payments || paymentHistoryInvoice.payments.length === 0 ? (
                <div className="py-8 text-center text-gray-400 dark:text-slate-500 italic border border-dashed border-gray-200 dark:border-[#28354D] rounded-lg">
                  No se han registrado abonos todavía para esta factura.
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-[#1E293B] border border-gray-200 dark:border-[#1E293B] rounded-lg">
                  {paymentHistoryInvoice.payments.map((p, idx) => (
                    <div key={p.id || idx} className="p-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#161F33] transition">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums font-bold text-gray-900 dark:text-white">{p.id}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-500 dark:text-slate-400">{p.date}</span>
                          <span className="text-gray-400">•</span>
                          <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-[#12192B] border border-transparent dark:border-[#28354D] font-semibold text-[10px] text-gray-700 dark:text-slate-300">
                            {p.method}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                          Ref: <span className="font-bold text-gray-800 dark:text-slate-200">{p.reference}</span>
                          {p.notes && <span className="text-gray-400 dark:text-slate-500 ml-2 font-sans font-normal">({p.notes})</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right mr-1">
                          <div className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                            +${formatUsd(p.amountUsd)}
                          </div>
                          <div className="text-[10px] text-gray-400 dark:text-slate-400 font-mono tabular-nums">
                            Bs. {p.amountVed.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                        </div>

                        {/* Botón WhatsApp Comprobante */}
                        {(() => {
                          const validPhone = getValidClientPhone(paymentHistoryInvoice.clientPhone);
                          return (
                            <button
                              type="button"
                              disabled={!validPhone}
                              onClick={() => {
                                if (!validPhone) return;
                                const text = buildPaymentReceiptWhatsAppText(paymentHistoryInvoice, p, bcvRate, activeRateLabel);
                                sendWhatsApp(text, validPhone);
                                showToast('Comprobante de abono enviado por WhatsApp');
                              }}
                              className={
                                validPhone
                                  ? 'p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition shadow-2xs'
                                  : 'p-1.5 rounded-lg bg-slate-200 dark:bg-[#1E293B] text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                              }
                              title={validPhone ? 'Enviar comprobante de abono por WhatsApp' : 'Cliente sin teléfono registrado'}
                            >
                              <WhatsAppIcon className="w-3.5 h-3.5" />
                            </button>
                          );
                        })()}

                        {/* Botón Revertir Abono */}
                        <button
                          type="button"
                          onClick={() => {
                            const ok = window.confirm(
                              `¿Revertir el abono ${p.id} por $${formatUsd(p.amountUsd)} USD? El saldo pendiente de la factura se recalculará.`
                            );
                            if (ok) handleDeletePayment(paymentHistoryInvoice, p.id);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-[#28354D] text-slate-400 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition"
                          title="Revertir / eliminar este abono"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-[#1E293B]">
              <button
                onClick={() => setPaymentHistoryInvoice(null)}
                className="px-4 py-2 rounded-lg bg-gray-900 hover:bg-black dark:bg-[#161F33] dark:hover:bg-[#1E293B] dark:border dark:border-[#28354D] text-white font-semibold cursor-pointer transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL EXPRESS: ACTIVACIÓN EN INVENTARIO MAYORISTA
      ============================================================ */}
      {expressActivationModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#1E293B] flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Zap size={18} className="fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    Incorporar al Inventario Mayorista
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                      ⚡ Modo Express
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Configura el precio al mayor y existencias antes de agregar a la factura.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setExpressActivationModalProduct(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              {/* Tarjeta de Datos del Repuesto */}
              <div className="bg-gray-50 dark:bg-[#12192B] border border-gray-200 dark:border-[#1E293B] rounded-xl p-3.5 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono tabular-nums font-bold text-xs text-[#FF5C1B] mr-2">
                      {expressActivationModalProduct.sku}
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {expressActivationModalProduct.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                    {expressActivationModalProduct.category}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-gray-200/60 dark:border-[#1E293B]">
                  <div className="bg-white dark:bg-[#0E1422] p-2 rounded-lg border border-gray-100 dark:border-[#1E293B]">
                    <span className="block text-[10px] text-gray-400 dark:text-slate-500">Costo Cotizador</span>
                    <span className="font-mono tabular-nums font-bold text-gray-800 dark:text-slate-200">
                      ${((expressActivationModalProduct.retailCost ?? expressActivationModalProduct.cost) || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-[#0E1422] p-2 rounded-lg border border-gray-100 dark:border-[#1E293B]">
                    <span className="block text-[10px] text-gray-400 dark:text-slate-500">Precio Detal</span>
                    <span className="font-mono tabular-nums font-bold text-gray-800 dark:text-slate-200">
                      ${((expressActivationModalProduct.retailPrice ?? expressActivationModalProduct.price) || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-[#0E1422] p-2 rounded-lg border border-gray-100 dark:border-[#1E293B]">
                    <span className="block text-[10px] text-gray-400 dark:text-slate-500">Stock Detal</span>
                    <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                      {expressActivationModalProduct.retailStock ?? 0} unds
                    </span>
                  </div>
                </div>
              </div>

              {/* Inputs */}
              <div className="space-y-3.5">
                {/* Precio Mayorista Sugerido */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-gray-700 dark:text-slate-300">
                      Precio de Venta Mayorista ($ USD)
                    </label>
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/40">
                      Fórmula B: Costo + 25% (Sugerido: ${getFormulaBPrice(expressActivationModalProduct).toFixed(2)})
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={expressForm.suggestedPrice}
                      onChange={(e) => setExpressForm(prev => ({ ...prev, suggestedPrice: parseFloat(e.target.value) || 0 }))}
                      className="w-full pl-7 pr-3 py-2 border border-gray-200 dark:border-[#28354D] rounded-lg font-mono tabular-nums font-bold text-gray-900 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-gray-400 dark:text-slate-500">
                    Equivalente: <span className="font-mono tabular-nums text-gray-700 dark:text-slate-300 font-semibold">Bs. {((expressForm.suggestedPrice || 0) * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Cantidad a Facturar */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                      Cantidad a Facturar
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          const newQty = Math.max(1, expressForm.billQty - 1);
                          setExpressForm(prev => ({
                            ...prev,
                            billQty: newQty,
                            initialStock: prev.initialStock === prev.billQty ? newQty : Math.max(newQty, prev.initialStock)
                          }));
                        }}
                        className="px-2.5 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-[#1E293B] cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={expressForm.billQty}
                        onChange={(e) => {
                          const val = Math.max(1, parseInt(e.target.value) || 1);
                          setExpressForm(prev => ({
                            ...prev,
                            billQty: val,
                            initialStock: prev.initialStock === prev.billQty ? val : Math.max(val, prev.initialStock)
                          }));
                        }}
                        className="w-full text-center py-2 font-mono tabular-nums font-bold text-gray-900 dark:text-white bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newQty = expressForm.billQty + 1;
                          setExpressForm(prev => ({
                            ...prev,
                            billQty: newQty,
                            initialStock: prev.initialStock === prev.billQty ? newQty : Math.max(newQty, prev.initialStock)
                          }));
                        }}
                        className="px-2.5 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-[#1E293B] cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Stock Mayorista Inicial */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                      Stock Mayorista Inicial
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] overflow-hidden">
                      <input
                        type="number"
                        min={expressForm.billQty}
                        value={expressForm.initialStock}
                        onChange={(e) => {
                          const val = Math.max(expressForm.billQty, parseInt(e.target.value) || expressForm.billQty);
                          setExpressForm(prev => ({ ...prev, initialStock: val }));
                        }}
                        className="w-full text-center py-2 font-mono tabular-nums font-bold text-gray-900 dark:text-white bg-transparent focus:outline-none"
                      />
                    </div>
                    <p className="mt-1 text-[9px] text-gray-400 dark:text-slate-500">
                      {expressForm.initialStock === expressForm.billQty
                        ? `Quedarán 0 unds en stock tras facturar.`
                        : `Quedarán ${expressForm.initialStock - expressForm.billQty} unds en stock tras facturar.`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-gray-50 dark:bg-[#12192B] border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setExpressActivationModalProduct(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-gray-600 dark:text-slate-400 hover:bg-gray-200/70 dark:hover:bg-[#1E293B] cursor-pointer transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmExpressActivation}
                className="px-4 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer transition hover:scale-[1.01]"
              >
                <Zap size={14} className="fill-white" />
                <span>Confirmar e Incluir en Factura</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: PEDIDOS EN ESPERA Y BORRADORES DE FACTURAS
      ============================================================ */}
      {draftsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#1E293B] flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <FileText size={20} className="text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    Pedidos en Espera y Borradores
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 font-mono tabular-nums">
                      {drafts.length} {drafts.length === 1 ? 'borrador' : 'borradores'}
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Facturas guardadas en progreso. No descuentan inventario hasta su emisión definitiva.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDraftsModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Contenido / Listado */}
            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              {drafts.length === 0 ? (
                <div className="text-center py-12 px-4 border border-dashed border-gray-200 dark:border-[#1E293B] rounded-xl bg-gray-50/50 dark:bg-[#12192B]">
                  <Clock className="w-10 h-10 text-amber-400 mx-auto mb-2 opacity-60" />
                  <p className="font-bold text-sm text-gray-700 dark:text-slate-200">No hay pedidos en espera</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                    Puedes guardar cualquier factura en progreso presionando el botón «Borrador» en el facturador.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {drafts.map(draft => (
                    <div
                      key={draft.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#12192B] hover:border-amber-400 dark:hover:border-amber-600 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums font-bold text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/40">
                            {draft.id}
                          </span>
                          <span className="text-xs font-bold text-gray-900 dark:text-white">
                            {draft.clientName || 'Cliente no definido'}
                          </span>
                          <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                            • {draft.date}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span>Vendedor: <strong className="text-gray-700 dark:text-slate-300">{draft.sellerName || 'No asignado'}</strong></span>
                          <span>•</span>
                          <span>Ítems: <strong className="text-gray-700 dark:text-slate-300">{draft.itemsCount} repuesto(s)</strong></span>
                          <span>•</span>
                          <span>Total: <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums font-bold">${draft.totalUsd.toFixed(2)}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteDraft(draft.id)}
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60 cursor-pointer transition"
                          title="Eliminar borrador permanentemente"
                        >
                          <Trash2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResumeDraft(draft)}
                          className="px-3 py-1.5 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition"
                        >
                          <span>Continuar Factura</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 bg-gray-50 dark:bg-[#12192B] border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-xs">
              <span className="text-gray-500 dark:text-slate-400 text-[11px]">
                Sincronizado con Supabase en la nube para acceso multidispositivo
              </span>
              <button
                type="button"
                onClick={() => setDraftsModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-gray-200/80 dark:bg-[#1E293B] text-gray-700 dark:text-slate-300 font-semibold cursor-pointer hover:bg-gray-300 dark:hover:bg-[#28354D] transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: CREAR REPUESTO DIRECTO DESDE FACTURADOR
      ============================================================ */}
      {newProductFromInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 dark:border-[#1E293B] flex items-center justify-between bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF5C1B]/20 text-[#FF5C1B] flex items-center justify-center">
                  <Plus size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Crear Repuesto y Añadir a la Factura
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Se registrará en Supabase con canal mayorista y se sumará a esta factura.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNewProductFromInvoiceModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSaveNewProductFromInvoice} className="p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* SKU */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                    Código SKU / OEM *
                  </label>
                  <input
                    type="text"
                    required
                    value={newProductInvoiceForm.sku}
                    onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, sku: e.target.value.toUpperCase() }))}
                    placeholder="Ej. MOOG-ES3456"
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums font-bold uppercase border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                {/* Categoría */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                    Categoría
                  </label>
                  <select
                    value={newProductInvoiceForm.category}
                    onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  >
                    <option value="Tren Delantero">Tren Delantero</option>
                    <option value="Distribución">Distribución</option>
                    <option value="Motor y Enfriamiento">Motor y Enfriamiento</option>
                    <option value="Rodamientos">Rodamientos</option>
                    <option value="Eléctrico">Eléctrico</option>
                    <option value="Suspensión y Frenos">Suspensión y Frenos</option>
                  </select>
                </div>
              </div>

              {/* Nombre / Descripción */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Nombre / Descripción del Repuesto *
                </label>
                <input
                  type="text"
                  required
                  value={newProductInvoiceForm.name}
                  onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej. Terminal de Dirección Derecho Aveo"
                  className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              {/* Marca / Proveedor */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Marca / Fabricante
                </label>
                <input
                  type="text"
                  value={newProductInvoiceForm.supplier}
                  onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, supplier: e.target.value.toUpperCase() }))}
                  placeholder="Ej. MOOG, TRW, CORONA, GENÉRICO"
                  className="w-full px-3 py-2 text-xs uppercase border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              {/* Costo y Precio de Venta Mayorista */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                    Costo ($ USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-gray-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newProductInvoiceForm.cost}
                      onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, cost: e.target.value }))}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2 text-xs font-mono tabular-nums border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                    Precio Venta Mayor ($ USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-[#FF5C1B] font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={newProductInvoiceForm.price}
                      onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      className="w-full pl-7 pr-3 py-2 text-xs font-mono tabular-nums font-bold border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                    />
                  </div>
                </div>
              </div>

              {/* Stock Inicial y Cantidad a Facturar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-gray-100 dark:border-[#1E293B]">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 dark:text-slate-300 mb-1">
                    Stock Inicial en Inventario
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newProductInvoiceForm.wholesaleStock}
                    onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, wholesaleStock: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums font-bold text-center border border-gray-200 dark:border-[#28354D] rounded-lg bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                  <span className="block mt-0.5 text-[10px] text-gray-400">Existencias físicas iniciales</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#FF5C1B] mb-1">
                    Cantidad a Facturar Ahora
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newProductInvoiceForm.quantityToInvoice}
                    onChange={e => setNewProductInvoiceForm(prev => ({ ...prev, quantityToInvoice: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums font-bold text-center border border-[#FF5C1B]/50 rounded-lg bg-orange-50/40 dark:bg-[#161F33] text-[#FF5C1B] focus:outline-none focus:border-[#FF5C1B]"
                  />
                  <span className="block mt-0.5 text-[10px] text-gray-400">Se agregará al carrito actual</span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewProductFromInvoiceModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-[#161F33] rounded-lg cursor-pointer transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5 shadow-sm transition"
                >
                  <Plus size={14} />
                  <span>Crear y Agregar a Factura</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default StockPaymentModals;
