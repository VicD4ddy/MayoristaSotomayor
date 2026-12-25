import React from 'react';
import UseAnimations from 'react-useanimations';
import activityAnimation from 'react-useanimations/lib/activity';
import checkmarkAnimation from 'react-useanimations/lib/checkmark';
import fileTextAnimation from 'react-useanimations/lib/fileText';
import plusToXAnimation from 'react-useanimations/lib/plusToX';
import searchToXAnimation from 'react-useanimations/lib/searchToX';
import trash2Animation from 'react-useanimations/lib/trash2';
import { FileText, Plus, Save, Zap } from 'lucide-react';
import type { Client, Invoice, InvoiceLine, InvoiceTotals, ModuleId, Product, Seller } from '../types';

export interface InvoicingModuleProps {
  activeClient: Client | undefined;
  activeSeller: Seller | undefined;
  activeDraftId: string | null;
  setActiveDraftId: React.Dispatch<React.SetStateAction<string | null>>;
  bcvRate: number;
  clients: Client[];
  sellers: Seller[];
  products: Product[];
  invoices: Invoice[];
  drafts: Invoice[];
  selectedClientId: string;
  setSelectedClientId: React.Dispatch<React.SetStateAction<string>>;
  selectedSellerId: string;
  setSelectedSellerId: React.Dispatch<React.SetStateAction<string>>;
  paymentCondition: string;
  setPaymentCondition: React.Dispatch<React.SetStateAction<string>>;
  documentType: string;
  setDocumentType: React.Dispatch<React.SetStateAction<string>>;
  invoiceDispatchAddress: string;
  setInvoiceDispatchAddress: React.Dispatch<React.SetStateAction<string>>;
  invoiceCommissionRate: number | string;
  setInvoiceCommissionRate: React.Dispatch<React.SetStateAction<number | string>>;
  invoiceCart: InvoiceLine[];
  setInvoiceCart: React.Dispatch<React.SetStateAction<InvoiceLine[]>>;
  partSearchInvoice: string;
  setPartSearchInvoice: React.Dispatch<React.SetStateAction<string>>;
  editingInvoicePrices: Record<string, string>;
  handleInvoiceLinePriceChange: (productId: string, rawValue: string) => void;
  handleInvoiceLinePriceBlur: (productId: string) => void;
  invoiceTotals: InvoiceTotals;
  isDarkMode: boolean;
  getFormulaBPrice: (product: Product) => number;
  openExpressActivationModal: (product: Product) => void;
  handleOpenCreatePartFromInvoice: (searchTerm?: string) => void;
  handleSendToInvoice: (product: Product) => void;
  handleSaveDraft: () => void;
  handleEmitInvoice: () => void;
  setDraftsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setNewClientModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setNewSellerModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setPreviewInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  showToast: (msg: string) => void;
}

const InvoicingModule: React.FC<InvoicingModuleProps> = ({
  activeClient,
  activeSeller,
  activeDraftId,
  setActiveDraftId,
  bcvRate,
  clients,
  sellers,
  products,
  invoices,
  drafts,
  selectedClientId,
  setSelectedClientId,
  selectedSellerId,
  setSelectedSellerId,
  paymentCondition,
  setPaymentCondition,
  documentType,
  setDocumentType,
  invoiceDispatchAddress,
  setInvoiceDispatchAddress,
  invoiceCommissionRate,
  setInvoiceCommissionRate,
  invoiceCart,
  setInvoiceCart,
  partSearchInvoice,
  setPartSearchInvoice,
  editingInvoicePrices,
  handleInvoiceLinePriceChange,
  handleInvoiceLinePriceBlur,
  invoiceTotals,
  isDarkMode,
  getFormulaBPrice,
  openExpressActivationModal,
  handleOpenCreatePartFromInvoice,
  handleSendToInvoice,
  handleSaveDraft,
  handleEmitInvoice,
  setDraftsModalOpen,
  setNewClientModalOpen,
  setNewSellerModalOpen,
  setPreviewInvoice,
  setActiveModule,
  showToast,
}) => {
  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Facturación y Despacho Mayorista
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Emite facturas o notas de entrega, descuenta del inventario y asigna la comisión al vendedor automáticamente.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftsModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-semibold text-amber-600 dark:text-amber-400 cursor-pointer flex items-center gap-1.5 transition"
                  title="Ver facturas en espera y borradores guardados"
                >
                  <FileText className="w-4 h-4 text-amber-500" />
                  <span>📂 Pedidos en Espera ({drafts.length})</span>
                </button>
                <button
                  onClick={() => setActiveModule('commissions')}
                  className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] cursor-pointer flex items-center gap-1.5 transition"
                >
                  <UseAnimations
                    animation={activityAnimation}
                    size={16}
                    strokeColor={isDarkMode ? '#8B9BB4' : '#4B5563'}
                    interaction="hover-replay"
                  />
                  <span>Ver Corte de Comisiones</span>
                </button>
              </div>
            </div>

            {activeDraftId && (
              <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>Modo Borrador Activo: estás editando el pedido en espera <strong className="font-mono bg-amber-200/60 dark:bg-amber-900/60 px-1.5 py-0.5 rounded">{activeDraftId}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveDraftId(null);
                    setInvoiceCart([]);
                    setInvoiceCommissionRate('');
                    showToast('Facturador restablecido. Creando nueva factura desde cero.');
                  }}
                  className="px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/40 dark:hover:bg-amber-900/70 rounded-lg cursor-pointer transition"
                >
                  ✕ Descartar y crear factura nueva
                </button>
              </div>
            )}

            {clients.filter(c => !c.isDeleted).length === 0 || sellers.filter(s => !s.isDeleted && s.isActive !== false).length === 0 ? (
              <div className="bg-white dark:bg-[#0E1422] p-8 rounded-2xl border border-dashed border-gray-300 dark:border-[#28354D] text-center max-w-lg mx-auto my-8 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF5C1B] flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
                  Preparación para Facturación Mayorista
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
                  Para emitir tu primera factura o nota de entrega en producción, registra al menos un cliente mayorista y un asesor comercial en el sistema.
                </p>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {clients.filter(c => !c.isDeleted).length === 0 && (
                    <button
                      type="button"
                      onClick={() => setNewClientModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Registrar Primer Cliente</span>
                    </button>
                  )}
                  {sellers.filter(s => !s.isDeleted && s.isActive !== false).length === 0 && (
                    <button
                      type="button"
                      onClick={() => setNewSellerModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition border border-gray-200 dark:border-[#28354D]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Registrar Primer Vendedor</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Panel Izquierdo: Datos del Cliente, Vendedor y Líneas de Factura */}
                <div className="lg:col-span-2 space-y-5">
                {/* Tarjeta de Cabecera de Factura */}
                <div className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase mb-1">
                      Cliente Mayorista
                    </label>
                    <select
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-xs font-semibold text-gray-800 dark:text-white bg-gray-50/50 dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                    >
                      {clients.map(c => (
                        <option key={c.id} value={c.id} className="dark:bg-[#0E1422] dark:text-white">
                          {c.name} ({c.rif})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase">
                        Vendedor Asignado
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewSellerModalOpen(true)}
                        className="text-[10px] font-bold text-[#FF5C1B] hover:underline cursor-pointer"
                        title="Registrar nuevo asesor comercial"
                      >
                        + Nuevo
                      </button>
                    </div>
                    <select
                      value={selectedSellerId}
                      onChange={(e) => setSelectedSellerId(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-xs font-semibold text-gray-800 dark:text-white bg-gray-50/50 dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                    >
                      {sellers.filter(s => !s.isDeleted && (s.isActive !== false || s.id === selectedSellerId)).map(s => (
                        <option key={s.id} value={s.id} className="dark:bg-[#0E1422] dark:text-white">
                          {s.name} ({s.zone}) {s.isActive === false ? '(Inactivo)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase mb-1">
                      % Com. Factura
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.5"
                        placeholder="0.0"
                        value={invoiceCommissionRate}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') {
                            setInvoiceCommissionRate('');
                            return;
                          }
                          const num = parseFloat(val);
                          if (isNaN(num)) {
                            setInvoiceCommissionRate('');
                          } else {
                            setInvoiceCommissionRate(Math.min(20, Math.max(0, num)));
                          }
                        }}
                        className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg pl-3 pr-7 py-2 text-xs font-bold text-gray-900 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                      />
                      <span className="absolute right-2.5 top-2 text-xs font-bold text-gray-400">%</span>
                    </div>
                    <span className="block mt-1 text-[9px] text-gray-400 dark:text-slate-500 leading-tight">
                      Comisión asignada únicamente para esta factura
                    </span>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase mb-1">
                      Condición de Pago
                    </label>
                    <select
                      value={paymentCondition}
                      onChange={(e) => setPaymentCondition(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-xs font-medium text-gray-700 dark:text-white bg-white dark:bg-[#161F33] cursor-pointer"
                    >
                      <option className="dark:bg-[#0E1422]">Contado (Divisas / Zelle)</option>
                      <option className="dark:bg-[#0E1422]">Pago Móvil / Transferencia (BCV)</option>
                      <option className="dark:bg-[#0E1422]">Crédito 15 Días</option>
                      <option className="dark:bg-[#0E1422]">Crédito 21 Días</option>
                      <option className="dark:bg-[#0E1422]">Crédito 30 Días</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase mb-1">
                      Tipo de Documento
                    </label>
                    <select
                      value={documentType}
                      onChange={(e) => setDocumentType(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-xs font-medium text-gray-700 dark:text-white bg-white dark:bg-[#161F33] cursor-pointer"
                    >
                      <option className="dark:bg-[#0E1422]">Nota de Entrega Mayorista (Exenta)</option>
                      <option className="dark:bg-[#0E1422]">Cotización Mayorista Formal</option>
                      <option className="dark:bg-[#0E1422]">Factura Fiscal SENIAT (+16% IVA)</option>
                    </select>
                  </div>

                  {/* Dirección de Despacho / Entrega (Editable con Ciudad Asignada) */}
                  <div className="lg:col-span-5 pt-1 border-t border-gray-100 dark:border-[#1E293B]">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase">
                        Dirección de Despacho / Entrega
                      </label>
                      <span className="text-[10px] text-gray-400 dark:text-slate-500">
                        Ciudad asignada: <strong className="text-gray-700 dark:text-slate-300">{activeClient.city || 'Valencia, Edo. Carabobo'}</strong>
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="Ej: Av. Bolívar Norte, Sector La Alegría, Galpón 4, Valencia, Edo. Carabobo"
                      value={invoiceDispatchAddress}
                      onChange={(e) => setInvoiceDispatchAddress(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-xs font-medium text-gray-800 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B]"
                    />
                  </div>
                </div>

                {/* Buscador para agregar repuestos a la factura */}
                <div className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                      Agregar Repuestos al Documento
                    </h3>
                  </div>

                  <div className="relative mb-4 flex items-center">
                    <div className="absolute left-3 pointer-events-none flex items-center">
                      <UseAnimations
                        animation={searchToXAnimation}
                        size={16}
                        strokeColor={isDarkMode ? '#8B9BB4' : '#9CA3AF'}
                      />
                    </div>
                    <input
                      type="text"
                      value={partSearchInvoice}
                      onChange={(e) => setPartSearchInvoice(e.target.value)}
                      placeholder="Escribe el nombre o SKU para añadir a la factura (ej. Kit, Mozo, TRW, MOOG)..."
                      className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 dark:border-[#28354D] rounded-lg focus:outline-none focus:border-[#FF5C1B] bg-white dark:bg-[#161F33] text-gray-900 dark:text-white"
                    />
                  </div>

                  {partSearchInvoice.trim() !== '' && (() => {
                    const filteredProducts = products.filter(
                      p =>
                        p.name.toLowerCase().includes(partSearchInvoice.toLowerCase()) ||
                        p.sku.toLowerCase().includes(partSearchInvoice.toLowerCase())
                    );

                    return (
                      <div className="mb-4 border border-gray-200 dark:border-[#28354D] rounded-xl overflow-hidden bg-gray-50/50 dark:bg-[#12192B] shadow-sm">
                        <div className="max-h-52 overflow-y-auto divide-y divide-gray-100 dark:divide-[#1E293B]">
                          {filteredProducts.length > 0 ? (
                            filteredProducts.map(prod => {
                              const isWholesale = Boolean(prod.isWholesale);
                              const wStock = prod.wholesaleStock ?? prod.stock ?? 0;
                              const hasWholesaleStock = wStock > 0;
                              const formulaBPrice = getFormulaBPrice(prod);
                              const displayPrice = isWholesale ? (prod.wholesalePrice ?? prod.price) : formulaBPrice;

                              return (
                                <div
                                  key={prod.id}
                                  className="px-3 py-2.5 flex items-center justify-between text-xs hover:bg-white dark:hover:bg-[#161F33] transition"
                                >
                                  <div>
                                    <span className="font-mono font-bold text-[#FF5C1B] mr-2">
                                      {prod.sku}
                                    </span>
                                    <span className="text-gray-700 dark:text-slate-200 font-medium">{prod.name}</span>
                                    {isWholesale ? (
                                      hasWholesaleStock ? (
                                        <span className="ml-2 text-[11px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
                                          Mayor: {wStock} und
                                        </span>
                                      ) : (
                                        <span className="ml-2 text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/40">
                                          Mayor: 0 und
                                        </span>
                                      )
                                    ) : (
                                      <span className="ml-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700">
                                        No en Mayorista
                                      </span>
                                    )}
                                    <span className="ml-1.5 text-[10px] text-gray-500 dark:text-slate-400">
                                      (Detal: {prod.retailStock ?? 0})
                                    </span>
                                  </div>
                                  {isWholesale ? (
                                    <button
                                      onClick={() => {
                                        handleSendToInvoice(prod);
                                        setPartSearchInvoice('');
                                      }}
                                      className="px-2.5 py-1 rounded bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-semibold text-[11px] cursor-pointer flex items-center gap-1 group shadow-xs transition"
                                    >
                                      <UseAnimations
                                        animation={plusToXAnimation}
                                        size={12}
                                        strokeColor="#FFFFFF"
                                        interaction="hover-replay"
                                      />
                                      <span>Añadir (${displayPrice.toFixed(2)})</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => openExpressActivationModal(prod)}
                                      className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[11px] cursor-pointer flex items-center gap-1.5 group shadow-xs transition"
                                      title="No está en el catálogo mayorista. Clic para activar e incorporar a la factura."
                                    >
                                      <Zap size={12} className="text-white fill-white" />
                                      <span>+ Activar y Añadir (${displayPrice.toFixed(2)})</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })
                          ) : (
                            <div className="p-3 text-center text-xs text-gray-500 dark:text-slate-400">
                              No se encontraron repuestos con "{partSearchInvoice}"
                            </div>
                          )}
                        </div>

                        {/* Opción rápida: Crear repuesto nuevo directamente y añadir a la factura */}
                        <div className="p-2.5 bg-orange-50/70 dark:bg-orange-950/20 border-t border-orange-100 dark:border-orange-900/40 flex items-center justify-between gap-3">
                          <span className="text-[11px] text-gray-600 dark:text-slate-300">
                            ¿El repuesto no existe en el catálogo?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenCreatePartFromInvoice(partSearchInvoice)}
                            className="px-3 py-1.5 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-bold text-[11px] cursor-pointer flex items-center gap-1.5 shadow-xs transition"
                          >
                            <Plus size={13} />
                            <span>+ Crear Repuesto Nuevo y Añadir a la Factura</span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Tabla de Ítems en la Factura */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-[#1E293B] text-[11px] text-gray-400 dark:text-slate-400 uppercase">
                          <th className="py-2">Código SKU</th>
                          <th className="py-2">Descripción del Repuesto</th>
                          <th className="py-2 text-center">Cant.</th>
                          <th className="py-2 text-right">Precio Unit.</th>
                          <th className="py-2 text-right">Subtotal</th>
                          <th className="py-2 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                        {invoiceCart.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-6 text-center text-gray-400 dark:text-slate-500 italic">
                              El carrito de la factura está vacío. Agrega repuestos usando el buscador superior o desde el inventario.
                            </td>
                          </tr>
                        ) : (
                          invoiceCart.map((item, idx) => (
                            <tr key={item.productId} className="hover:bg-gray-50/50 dark:hover:bg-[#161F33]/40">
                              <td className="py-3 font-mono font-semibold text-[#FF5C1B]">
                                {item.sku}
                              </td>
                              <td className="py-3 font-medium text-gray-900 dark:text-slate-200">
                                <span>{item.name}</span>
                                {item.isPendingWholesaleActivation && (
                                  <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800/40">
                                    <Zap size={10} className="fill-amber-500 text-amber-500" />
                                    Se activará al emitir
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-center">
                                <input
                                  type="number"
                                  min="1"
                                  value={item.qty}
                                  onChange={(e) => {
                                    const val = Math.max(1, parseInt(e.target.value) || 1);
                                    setInvoiceCart(prev =>
                                      prev.map((line, i) => (i === idx ? { ...line, qty: val } : line))
                                    );
                                  }}
                                  className="w-16 text-center border border-gray-200 dark:border-[#28354D] rounded py-1 font-semibold bg-white dark:bg-[#161F33] text-gray-900 dark:text-white"
                                />
                              </td>
                              <td className="py-3 text-right">
                                <div className="inline-flex items-center justify-end relative">
                                  <span className="text-gray-400 dark:text-slate-500 font-mono text-xs mr-1">$</span>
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
                                    className="w-24 text-right border border-gray-200 dark:border-[#28354D] focus:border-[#FF5C1B] focus:outline-none rounded px-2 py-1 font-mono tabular-nums font-semibold bg-white dark:bg-[#161F33] text-gray-900 dark:text-white transition"
                                    title="Editar precio unitario para esta factura"
                                  />
                                </div>
                              </td>
                              <td className="py-3 text-right font-bold font-mono tabular-nums text-gray-900 dark:text-white">
                                ${(item.qty * item.price).toFixed(2)}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  onClick={() =>
                                    setInvoiceCart(prev => prev.filter((_, i) => i !== idx))
                                  }
                                  className="text-gray-400 hover:text-red-600 p-1 cursor-pointer flex items-center justify-end transition"
                                  title="Quitar ítem"
                                >
                                  <UseAnimations
                                    animation={trash2Animation}
                                    size={18}
                                    strokeColor={isDarkMode ? '#8B9BB4' : '#9CA3AF'}
                                    interaction="hover-replay"
                                  />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Panel Derecho: Liquidación, Totales Bimoneda y Comisión del Vendedor */}
              <div className="space-y-4">
                <div className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 dark:border-[#1E293B] pb-3">
                    <span className="text-xs font-bold uppercase text-gray-400 dark:text-slate-400">
                      Resumen del Documento
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#FF5C1B]">
                      Tasa BCV: {bcvRate.toFixed(2)}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-gray-600 dark:text-slate-400">
                      <span>Subtotal Bruto:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">${invoiceTotals.subtotal.toFixed(2)}</span>
                    </div>
                    {invoiceTotals.discount > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                        <span>Descuento Cliente ({activeClient?.discount || 0}%):</span>
                        <span className="font-semibold">-${invoiceTotals.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-600 dark:text-slate-400">
                      <span>IVA ({documentType.includes('IVA') ? '16%' : '0%'}):</span>
                      <span className="font-semibold text-gray-900 dark:text-white">${invoiceTotals.tax.toFixed(2)}</span>
                    </div>

                    <div className="pt-3 border-t border-gray-200 dark:border-[#1E293B] flex justify-between items-baseline">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">Total a Pagar ($):</span>
                      <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
                        ${invoiceTotals.totalUsd.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center bg-gray-50 dark:bg-[#12192B] p-2.5 rounded-lg border border-gray-200/60 dark:border-[#1E293B]">
                      <span className="text-gray-500 dark:text-slate-400 font-medium">Equivalente en Bolívares:</span>
                      <span className="font-bold text-gray-800 dark:text-emerald-400 text-sm">
                        Bs. {invoiceTotals.totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Tarjeta Informativa de Comisión del Vendedor */}
                  <div className="bg-orange-50/70 dark:bg-[#161F33] border border-orange-200/80 dark:border-[#FF5C1B]/30 rounded-lg p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-orange-950 dark:text-white">
                      <span>Comisión Vendedor ({activeSeller?.name})</span>
                      <span className="text-[#FF5C1B] font-mono">{invoiceCommissionRate}%</span>
                    </div>
                    <div className="flex justify-between text-orange-800 dark:text-slate-300">
                      <span>Monto acreditado por esta venta:</span>
                      <span className="font-bold text-[#FF5C1B]">
                        +${invoiceTotals.sellerCommissionUsd.toFixed(2)} (Bs. {(invoiceTotals.sellerCommissionUsd * bcvRate).toFixed(2)})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={invoiceCart.length === 0}
                      className="w-1/2 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white py-3 rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Guardar como borrador para continuar después. No descuenta stock."
                    >
                      <Save size={15} />
                      <span>{activeDraftId ? 'Actualizar' : 'Borrador'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleEmitInvoice}
                      disabled={invoiceCart.length === 0}
                      className="w-1/2 bg-[#FF5C1B] hover:bg-[#ff4600] disabled:opacity-40 text-white py-3 rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer group"
                    >
                      <UseAnimations
                        animation={checkmarkAnimation}
                        size={18}
                        strokeColor="#FFFFFF"
                        interaction="hover-replay"
                      />
                      <span>Emitir Factura</span>
                    </button>
                  </div>
                </div>

                {/* Historial reciente de facturas emitidas */}
                <div className="bg-white dark:bg-[#0E1422] p-4 rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs">
                  <h4 className="text-xs font-bold uppercase text-gray-400 dark:text-slate-400 mb-3">
                    Últimas Facturas Emitidas
                  </h4>
                  <div className="space-y-2.5">
                    {invoices.slice(0, 4).map(inv => (
                      <div
                        key={inv.id}
                        onClick={() => setPreviewInvoice(inv)}
                        className="p-2.5 rounded-lg border border-gray-100 dark:border-[#1E293B] hover:bg-gray-50 dark:hover:bg-[#161F33] flex items-center justify-between text-xs cursor-pointer transition group"
                      >
                        <div className="flex items-center gap-2">
                          <UseAnimations
                            animation={fileTextAnimation}
                            size={16}
                            strokeColor={isDarkMode ? '#8B9BB4' : '#9CA3AF'}
                            interaction="hover"
                          />
                          <div>
                            <div className="font-bold text-gray-900 dark:text-white">{inv.id}</div>
                            <div className="text-[11px] text-gray-500 dark:text-slate-400 truncate max-w-[150px]">
                              {inv.clientName}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-gray-900 dark:text-white">${inv.totalUsd.toFixed(2)}</div>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                              inv.status === 'Cobrada'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            )}
          </main>
  );
};

export default InvoicingModule;
