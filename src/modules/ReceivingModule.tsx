import React, { useMemo, useState } from 'react';
import UseAnimations from 'react-useanimations';
import downloadAnimation from 'react-useanimations/lib/download';
import { Boxes, Calendar, ChevronDown, ChevronUp, History, Plus, Search, Tag, Trash2, X, Zap } from 'lucide-react';
import type { Product, Receipt, ReceiptItem } from '../types';
import { formatUsd, normalizeSearchText } from '../lib/formatters';

export interface ReceivingModuleProps {
  bcvRate: number;
  receipts: Receipt[];
  receiptItems: ReceiptItem[];
  setReceiptItems: React.Dispatch<React.SetStateAction<ReceiptItem[]>>;
  receiptSupplier: string;
  setReceiptSupplier: React.Dispatch<React.SetStateAction<string>>;
  receiptRef: string;
  setReceiptRef: React.Dispatch<React.SetStateAction<string>>;
  batchSearchContainerRef: React.RefObject<HTMLDivElement | null>;
  batchSearchQuery: string;
  setBatchSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  batchSearchOpen: boolean;
  setBatchSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  batchSearchResults: Product[];
  quickRowContainerRef: React.RefObject<HTMLDivElement | null>;
  quickRowSkuInputRef: React.RefObject<HTMLInputElement | null>;
  quickRowQtyInputRef: React.RefObject<HTMLInputElement | null>;
  quickRowSku: string;
  setQuickRowSku: React.Dispatch<React.SetStateAction<string>>;
  quickRowProduct: Product | null;
  setQuickRowProduct: React.Dispatch<React.SetStateAction<Product | null>>;
  quickRowQty: number;
  setQuickRowQty: React.Dispatch<React.SetStateAction<number>>;
  quickRowCost: number;
  setQuickRowCost: React.Dispatch<React.SetStateAction<number>>;
  quickRowPrice: number;
  setQuickRowPrice: React.Dispatch<React.SetStateAction<number>>;
  quickRowDropdownOpen: boolean;
  setQuickRowDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  quickRowResults: Product[];
  handleAddFromTopSearch: (product: Product) => void;
  handleSelectQuickRowProduct: (product: Product) => void;
  handleCommitQuickRow: () => void;
  handleOpenCreatePartFromSearch: (searchTerm: string) => void;
  handleProcessReceipt: () => void;
  updateCatalogOnReceipt: boolean;
  setUpdateCatalogOnReceipt: React.Dispatch<React.SetStateAction<boolean>>;
}

const ReceivingModule: React.FC<ReceivingModuleProps> = ({
  bcvRate,
  receipts,
  receiptItems,
  setReceiptItems,
  receiptSupplier,
  setReceiptSupplier,
  receiptRef,
  setReceiptRef,
  batchSearchContainerRef,
  batchSearchQuery,
  setBatchSearchQuery,
  batchSearchOpen,
  setBatchSearchOpen,
  batchSearchResults,
  quickRowContainerRef,
  quickRowSkuInputRef,
  quickRowQtyInputRef,
  quickRowSku,
  setQuickRowSku,
  quickRowProduct,
  setQuickRowProduct,
  quickRowQty,
  setQuickRowQty,
  quickRowCost,
  setQuickRowCost,
  quickRowPrice,
  setQuickRowPrice,
  quickRowDropdownOpen,
  setQuickRowDropdownOpen,
  quickRowResults,
  handleAddFromTopSearch,
  handleSelectQuickRowProduct,
  handleCommitQuickRow,
  handleOpenCreatePartFromSearch,
  handleProcessReceipt,
  updateCatalogOnReceipt,
  setUpdateCatalogOnReceipt,
}) => {
  const [historySearch, setHistorySearch] = useState('');
  const [historyDateFrom, setHistoryDateFrom] = useState('');
  const [historyDateTo, setHistoryDateTo] = useState('');
  const [expandedReceiptId, setExpandedReceiptId] = useState<string | null>(null);

  const filteredReceipts = useMemo(() => {
    const q = normalizeSearchText(historySearch.trim());
    return receipts.filter((r) => {
      if (historyDateFrom && (r.date || '') < historyDateFrom) return false;
      if (historyDateTo && (r.date || '') > historyDateTo) return false;
      if (!q) return true;
      const headerMatch =
        normalizeSearchText(r.id).includes(q) ||
        normalizeSearchText(r.supplier).includes(q) ||
        normalizeSearchText(r.invoiceRef).includes(q);
      if (headerMatch) return true;
      return (r.items || []).some(
        (item) =>
          normalizeSearchText(item.sku).includes(q) ||
          normalizeSearchText(item.name).includes(q) ||
          normalizeSearchText(item.brand).includes(q)
      );
    });
  }, [receipts, historySearch, historyDateFrom, historyDateTo]);

  const hasHistoryFilters =
    historySearch.trim() !== '' || historyDateFrom !== '' || historyDateTo !== '';

  const handleClearHistoryFilters = () => {
    setHistorySearch('');
    setHistoryDateFrom('');
    setHistoryDateTo('');
  };

  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Ingreso de Mercancía y Compras a Proveedores
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Registra la llegada de contenedores o lotes nacionales, actualiza los costos reales de adquisición y alimenta el stock automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleProcessReceipt}
                disabled={receiptItems.length === 0}
                className="btn-primary group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UseAnimations
                  animation={downloadAnimation}
                  size={18}
                  strokeColor="#FFFFFF"
                  interaction="hover-replay"
                />
                <span>Aprobar e Ingresar Lote al Inventario</span>
              </button>
            </div>

            <div className="bg-white dark:bg-[#0E1422] p-6 rounded-2xl border border-gray-200 dark:border-[#1E293B] shadow-2xs mb-6 min-h-[520px] flex flex-col justify-between">
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-slate-300 uppercase mb-1.5">
                      Proveedor / Fabricante
                    </label>
                    <input
                      type="text"
                      value={receiptSupplier}
                      onChange={(e) => setReceiptSupplier(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-800 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B] transition shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-slate-300 uppercase mb-1.5">
                      Nro. Factura de Compra / Packing List
                    </label>
                    <input
                      type="text"
                      value={receiptRef}
                      onChange={(e) => setReceiptRef(e.target.value)}
                      className="w-full border border-gray-200 dark:border-[#28354D] rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums text-gray-800 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B] transition shadow-2xs"
                    />
                  </div>
                  <div className="relative" ref={batchSearchContainerRef}>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-gray-600 dark:text-slate-300 uppercase">
                        Buscar y Añadir Repuesto al Lote
                      </label>
                      <span className="text-[11px] text-[#FF5C1B] font-semibold flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        Búsqueda Rápida
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        data-module-search="true"
                        type="text"
                        placeholder="Escribe SKU, nombre o marca (ej. CLO, pastilla, MOOG)..."
                        value={batchSearchQuery}
                        onChange={(e) => {
                          setBatchSearchQuery(e.target.value);
                          setBatchSearchOpen(true);
                        }}
                        onFocus={() => {
                          if (batchSearchQuery.trim()) setBatchSearchOpen(true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (batchSearchResults.length > 0) {
                              handleAddFromTopSearch(batchSearchResults[0]);
                            } else if (batchSearchQuery.trim()) {
                              handleOpenCreatePartFromSearch(batchSearchQuery);
                            }
                          } else if (e.key === 'Escape') {
                            setBatchSearchOpen(false);
                          }
                        }}
                        className="w-full border border-gray-200 dark:border-[#28354D] rounded-xl pl-9 pr-9 py-2.5 text-sm text-gray-800 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:border-[#FF5C1B] transition shadow-2xs"
                      />
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                      {!batchSearchQuery && (
                        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#28354D] rounded pointer-events-none">
                          /
                        </kbd>
                      )}
                      {batchSearchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setBatchSearchQuery('');
                            setBatchSearchOpen(false);
                          }}
                          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Dropdown de resultados predictivos */}
                    {batchSearchOpen && batchSearchQuery.trim() && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#28354D] rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-gray-100 dark:divide-[#1E293B] max-h-80 overflow-y-auto">
                        {batchSearchResults.length > 0 ? (
                          <>
                            <div className="px-3 py-1.5 bg-gray-50 dark:bg-[#12192B] text-[10px] font-bold text-gray-400 uppercase flex items-center justify-between">
                              <span>Coincidencias en Catálogo ({batchSearchResults.length})</span>
                              <span className="font-normal lowercase text-gray-400">Clic o [Enter] para añadir</span>
                            </div>
                            {batchSearchResults.map(prod => {
                              const isAlready = receiptItems.some(i => i.productId === prod.id || i.sku.toUpperCase() === prod.sku.toUpperCase());
                              return (
                                <div
                                  key={prod.id}
                                  onClick={() => handleAddFromTopSearch(prod)}
                                  className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition ${isAlready ? 'bg-orange-50/50 dark:bg-[#1A2234]/50 opacity-80' : 'hover:bg-orange-50/60 dark:hover:bg-[#161F33]'}`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className="font-mono tabular-nums font-bold text-xs text-[#FF5C1B]">{prod.sku}</span>
                                      {prod.supplierLogo ? (
                                        <div
                                          title={prod.supplier}
                                          className="w-14 h-5 rounded bg-white border border-gray-200 dark:border-[#28354D] p-0.5 flex items-center justify-center shadow-2xs shrink-0"
                                        >
                                          <img
                                            src={prod.supplierLogo}
                                            alt={prod.supplier}
                                            className="max-w-full max-h-full object-contain"
                                            onError={(e) => {
                                              (e.currentTarget as HTMLElement).style.display = 'none';
                                              const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                                              if (fallback) fallback.style.display = 'inline-block';
                                            }}
                                          />
                                          <span className="hidden text-[9px] font-bold text-gray-700">{prod.supplier}</span>
                                        </div>
                                      ) : (
                                        <span
                                          title={prod.supplier}
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border border-gray-200 dark:border-[#28354D] bg-gray-100 dark:bg-[#161F33] text-gray-700 dark:text-slate-300"
                                        >
                                          <Tag className="w-2.5 h-2.5 text-[#FF5C1B]" />
                                          <span>{prod.supplier || 'GENÉRICO'}</span>
                                        </span>
                                      )}
                                      {isAlready && (
                                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.2 rounded">
                                          Ya en lote
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs font-semibold text-gray-900 dark:text-slate-100 truncate">
                                      {prod.name}
                                    </p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-[11px] text-gray-400 block">Stock: {prod.wholesaleStock ?? prod.stock ?? 0}</span>
                                    <span className="text-xs font-bold text-gray-800 dark:text-white">
                                      Costo: ${(prod.wholesaleCost > 0 ? prod.wholesaleCost : prod.cost).toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </>
                        ) : (
                          <div className="p-4 text-center">
                            <p className="text-xs text-gray-500 dark:text-slate-400 mb-2">
                              No se encontró ningún repuesto para "{batchSearchQuery}"
                            </p>
                            <button
                              type="button"
                              onClick={() => handleOpenCreatePartFromSearch(batchSearchQuery)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold rounded-lg cursor-pointer transition shadow-xs"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Crear repuesto "{batchSearchQuery.toUpperCase()}" en el catálogo</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto flex-1 min-h-[300px]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-[#1E293B] text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider bg-gray-50/80 dark:bg-[#12192B]">
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Repuesto</th>
                        <th className="py-3 px-4">Marca / Fabricante</th>
                        <th className="py-3 px-4 text-center">Cantidad que Entra</th>
                        <th className="py-3 px-4 text-right">Costo Unit. ($)</th>
                        <th className="py-3 px-4 text-right">Subtotal Lote ($)</th>
                        <th className="py-3 px-4 text-right">Precio Mayor ($)</th>
                        <th className="py-3 px-4 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                      {/* FILA DE ENTRADA RÁPIDA CONTINUA */}
                      <tr className="bg-orange-50/50 dark:bg-[#161F33]/90 border-b-2 border-orange-400 dark:border-orange-500/40 transition">
                        <td className="py-3.5 px-4 relative">
                          <div className="relative" ref={quickRowContainerRef}>
                            <input
                              ref={quickRowSkuInputRef}
                              type="text"
                              placeholder="SKU o Nombre... [Enter]"
                              value={quickRowSku}
                              onChange={(e) => {
                                setQuickRowSku(e.target.value);
                                setQuickRowDropdownOpen(true);
                                if (quickRowProduct && e.target.value !== quickRowProduct.sku) {
                                  setQuickRowProduct(null);
                                }
                              }}
                              onFocus={() => {
                                if (quickRowSku.trim() && !quickRowProduct) setQuickRowDropdownOpen(true);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (quickRowProduct) {
                                    quickRowQtyInputRef.current?.focus();
                                    quickRowQtyInputRef.current?.select();
                                  } else if (quickRowResults.length > 0) {
                                    handleSelectQuickRowProduct(quickRowResults[0]);
                                  } else if (quickRowSku.trim()) {
                                    handleOpenCreatePartFromSearch(quickRowSku);
                                  }
                                } else if (e.key === 'Escape') {
                                  setQuickRowDropdownOpen(false);
                                }
                              }}
                              className="w-full min-w-[140px] border border-orange-400 dark:border-orange-500/50 rounded-lg px-3 py-2 text-sm font-mono tabular-nums font-bold text-gray-900 dark:text-white bg-white dark:bg-[#0E1422] focus:outline-none focus:ring-2 focus:ring-[#FF5C1B]/50 transition shadow-2xs"
                            />
                            {/* Dropdown flotante predictivo para la fila rápida */}
                            {quickRowDropdownOpen && quickRowSku.trim() && !quickRowProduct && (
                              <div className="absolute left-0 top-full mt-1.5 w-96 bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#28354D] rounded-xl shadow-2xl z-50 overflow-hidden text-xs divide-y divide-gray-100 dark:divide-[#1E293B]">
                                {quickRowResults.length > 0 ? (
                                  quickRowResults.map(p => (
                                    <div
                                      key={p.id}
                                      onClick={() => handleSelectQuickRowProduct(p)}
                                      className="p-3 hover:bg-orange-50 dark:hover:bg-[#161F33] cursor-pointer transition flex items-center justify-between gap-3"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                          <span className="font-mono tabular-nums font-bold text-sm text-[#FF5C1B]">{p.sku}</span>
                                          {p.supplierLogo ? (
                                            <div
                                              title={p.supplier}
                                              className="w-14 h-5 rounded bg-white border border-gray-200 dark:border-[#28354D] p-0.5 flex items-center justify-center shadow-2xs shrink-0"
                                            >
                                              <img
                                                src={p.supplierLogo}
                                                alt={p.supplier}
                                                className="max-w-full max-h-full object-contain"
                                                onError={(e) => {
                                                  (e.currentTarget as HTMLElement).style.display = 'none';
                                                  const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                                                  if (fallback) fallback.style.display = 'inline-block';
                                                }}
                                              />
                                              <span className="hidden text-[9px] font-bold text-gray-700">{p.supplier}</span>
                                            </div>
                                          ) : (
                                            <span
                                              title={p.supplier}
                                              className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-gray-100 dark:bg-[#161F33] text-gray-700 dark:text-slate-300"
                                            >
                                              <span>{p.supplier}</span>
                                            </span>
                                          )}
                                        </div>
                                        <p className="truncate text-gray-800 dark:text-slate-200 text-xs font-semibold">{p.name}</p>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <span className="text-[10px] text-gray-400 block">Stock: {p.wholesaleStock ?? p.stock ?? 0}</span>
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                                          ${(p.wholesaleCost > 0 ? p.wholesaleCost : p.cost).toFixed(2)}
                                        </span>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="p-3.5 text-center">
                                    <p className="text-gray-500 dark:text-slate-400 text-xs mb-2">
                                      No existe el repuesto "{quickRowSku}"
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenCreatePartFromSearch(quickRowSku)}
                                      className="w-full bg-[#FF5C1B] hover:bg-[#ff4600] text-white py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition shadow-xs"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      <span>Crear Repuesto Nuevo</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-gray-900 dark:text-slate-200">
                          {quickRowProduct ? (
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate max-w-[320px] text-sm font-semibold">{quickRowProduct.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickRowProduct(null);
                                  setQuickRowSku('');
                                  quickRowSkuInputRef.current?.focus();
                                }}
                                className="text-gray-400 hover:text-red-500 cursor-pointer text-xs p-1"
                                title="Limpiar selección"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <span className="text-gray-400 dark:text-slate-500 italic text-xs">
                              {quickRowSku ? 'Selecciona coincidencia arriba...' : '⚡ Digita SKU o nombre continuo'}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {quickRowProduct ? (
                            quickRowProduct.supplierLogo ? (
                              <div
                                title={quickRowProduct.supplier || 'GENÉRICO'}
                                className="w-18 h-8 rounded-lg bg-white border border-gray-200 dark:border-[#28354D] p-1 flex items-center justify-center shadow-2xs hover:shadow-xs transition shrink-0 cursor-default"
                              >
                                <img
                                  src={quickRowProduct.supplierLogo}
                                  alt={quickRowProduct.supplier || 'Marca'}
                                  className="max-w-full max-h-full object-contain"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLElement).style.display = 'none';
                                    const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                                    if (fallback) fallback.style.display = 'inline-block';
                                  }}
                                />
                                <span className="hidden text-[10px] font-bold text-gray-700 truncate">{quickRowProduct.supplier || 'GENÉRICO'}</span>
                              </div>
                            ) : (
                              <span
                                title={quickRowProduct.supplier || 'GENÉRICO'}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#0E1422] text-gray-800 dark:text-slate-200 shadow-2xs cursor-default"
                              >
                                <Tag className="w-3.5 h-3.5 text-[#FF5C1B] shrink-0" />
                                <span className="truncate max-w-[100px]">{quickRowProduct.supplier || 'GENÉRICO'}</span>
                              </span>
                            )
                          ) : (
                            <span className="text-gray-400 dark:text-slate-500 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <input
                            ref={quickRowQtyInputRef}
                            type="number"
                            min="1"
                            value={quickRowQty}
                            onChange={(e) => setQuickRowQty(Math.max(1, parseInt(e.target.value) || 1))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleCommitQuickRow();
                              }
                            }}
                            className="w-24 text-center border border-gray-200 dark:border-[#28354D] rounded-lg py-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 bg-white dark:bg-[#0E1422] focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={quickRowCost}
                            onChange={(e) => setQuickRowCost(Math.max(0, parseFloat(e.target.value) || 0))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleCommitQuickRow();
                              }
                            }}
                            className="w-28 text-right border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-sm font-mono tabular-nums font-medium bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-mono tabular-nums font-bold text-sm text-gray-900 dark:text-white">
                            ${(quickRowQty * quickRowCost).toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={quickRowPrice}
                            onChange={(e) => setQuickRowPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleCommitQuickRow();
                              }
                            }}
                            className="w-28 text-right border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-sm font-bold text-gray-900 dark:text-white bg-white dark:bg-[#0E1422] focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={handleCommitQuickRow}
                            className="bg-[#FF5C1B] hover:bg-[#ff4600] text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ml-auto cursor-pointer transition shadow-xs"
                            title="Añadir repuesto al lote [Enter]"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Añadir</span>
                          </button>
                        </td>
                      </tr>

                      {receiptItems.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-gray-400 dark:text-slate-500 italic">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <Boxes className="w-8 h-8 text-gray-300 dark:text-slate-600" />
                              <span className="font-medium text-sm text-gray-600 dark:text-slate-400">
                                No hay repuestos en este lote todavía
                              </span>
                              <span className="text-xs text-gray-400 dark:text-slate-500">
                                Usa la fila rápida superior o el buscador de repuestos para añadir ítems al lote de entrada.
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        receiptItems.map((item, idx) => (
                          <tr key={`${item.productId}-${idx}`} className="hover:bg-gray-50/70 dark:hover:bg-[#161F33]/50 transition">
                            <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-sm text-[#FF5C1B]">{item.sku}</td>
                            <td className="py-3.5 px-4 font-semibold text-sm text-gray-900 dark:text-slate-100">{item.name}</td>
                            <td className="py-3.5 px-4">
                              {item.brandLogo ? (
                                <div
                                  title={item.brand || 'GENÉRICO'}
                                  className="w-18 h-8 rounded-lg bg-white border border-gray-200 dark:border-[#28354D] p-1 flex items-center justify-center shadow-2xs hover:shadow-xs transition shrink-0 cursor-default"
                                >
                                  <img
                                    src={item.brandLogo}
                                    alt={item.brand || 'Marca'}
                                    className="max-w-full max-h-full object-contain"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = 'none';
                                      const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                                      if (fallback) fallback.style.display = 'inline-block';
                                    }}
                                  />
                                  <span className="hidden text-[10px] font-bold text-gray-700 truncate">{item.brand || 'GENÉRICO'}</span>
                                </div>
                              ) : (
                                <span
                                  title={item.brand || 'GENÉRICO'}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-gray-800 dark:text-slate-200 shadow-2xs cursor-default"
                                >
                                  <Tag className="w-3.5 h-3.5 text-[#FF5C1B] shrink-0" />
                                  <span className="truncate max-w-[110px]">{item.brand || 'GENÉRICO'}</span>
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.qtyToEnter}
                                onChange={(e) => {
                                  const val = Math.max(1, parseInt(e.target.value) || 1);
                                  setReceiptItems(prev =>
                                    prev.map((r, i) => (i === idx ? { ...r, qtyToEnter: val } : r))
                                  );
                                }}
                                className="w-24 text-center border border-gray-200 dark:border-[#28354D] rounded-lg py-2 text-sm font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/40 focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                              />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <input
                                type="number"
                                min="0"
                                step="0.1"
                                value={item.unitCost}
                                onChange={(e) => {
                                  const val = Math.max(0, parseFloat(e.target.value) || 0);
                                  setReceiptItems(prev =>
                                    prev.map((r, i) => (i === idx ? { ...r, unitCost: val } : r))
                                  );
                                }}
                                className="w-28 text-right border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-sm font-mono tabular-nums font-medium bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                              />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <span className="font-mono tabular-nums font-bold text-sm text-gray-900 dark:text-white">
                                ${(item.qtyToEnter * item.unitCost).toFixed(2)}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={item.newPrice}
                                onChange={(e) => {
                                  const val = Math.max(0, parseFloat(e.target.value) || 0);
                                  setReceiptItems(prev =>
                                    prev.map((r, i) => (i === idx ? { ...r, newPrice: val } : r))
                                  );
                                }}
                                className="w-28 text-right border border-gray-200 dark:border-[#28354D] rounded-lg px-3 py-2 text-sm font-mono tabular-nums font-bold text-gray-900 dark:text-white bg-white dark:bg-[#161F33] focus:outline-none focus:ring-2 focus:ring-[#FF5C1B] transition shadow-2xs"
                              />
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setReceiptItems(prev => prev.filter((_, i) => i !== idx))
                                }
                                className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                                title="Quitar repuesto de la lista"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Barra de Totales y Resumen del Lote Actual */}
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-gray-500 dark:text-slate-400">
                    Renglones en Lote: <strong className="text-gray-900 dark:text-white font-mono tabular-nums text-sm">{receiptItems.length}</strong>
                  </span>
                  <span className="text-gray-300 dark:text-[#28354D]">|</span>
                  <span className="text-gray-500 dark:text-slate-400">
                    Total Unidades: <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums text-sm">+{receiptItems.reduce((acc, i) => acc + i.qtyToEnter, 0)} und</strong>
                  </span>
                  <label className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-[#28354D] cursor-pointer text-[11px] font-medium text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={updateCatalogOnReceipt}
                      onChange={(e) => setUpdateCatalogOnReceipt(e.target.checked)}
                      className="rounded accent-[#FF5C1B] cursor-pointer"
                    />
                    <span>Actualizar costo y precio mayorista en catálogo</span>
                  </label>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-gray-400 dark:text-slate-500 block text-[11px] text-right">Inversión Total del Lote:</span>
                    <span className="font-mono tabular-nums font-bold text-base text-gray-900 dark:text-white">
                      ${receiptItems.reduce((acc, i) => acc + (i.qtyToEnter * i.unitCost), 0).toFixed(2)} USD
                    </span>
                    <span className="text-[11px] text-gray-400 dark:text-slate-500 font-mono tabular-nums ml-2">
                      (Bs. {(receiptItems.reduce((acc, i) => acc + (i.qtyToEnter * i.unitCost), 0) * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Historial de Recepciones Anteriores */}
            <div className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-slate-200 dark:border-[#1E293B] shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 flex items-center gap-2">
                  <History className="w-4 h-4 text-[#FF5C1B]" />
                  <span>Historial de Lotes Ingresados en Almacén</span>
                </h3>
                <span className="text-[11px] font-mono tabular-nums font-semibold text-gray-400 dark:text-slate-500">
                  {filteredReceipts.length} de {receipts.length} {receipts.length === 1 ? 'lote' : 'lotes'}
                </span>
              </div>

              {receipts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-[#1E293B]">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Buscar lote, proveedor, factura o SKU..."
                      aria-label="Buscar en historial de lotes"
                      className="w-full h-8 pl-8 pr-8 text-xs rounded-lg border border-slate-200 dark:border-[#28354D] bg-slate-50/70 dark:bg-[#161F33] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#FF5C1B] focus:bg-white dark:focus:bg-[#161F33] transition"
                    />
                    {historySearch && (
                      <button
                        type="button"
                        onClick={() => setHistorySearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                        title="Limpiar búsqueda"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="date"
                      value={historyDateFrom}
                      onChange={(e) => setHistoryDateFrom(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
                      title="Fecha desde"
                    />
                    <span>–</span>
                    <input
                      type="date"
                      value={historyDateTo}
                      onChange={(e) => setHistoryDateTo(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
                      title="Fecha hasta"
                    />
                  </div>

                  {hasHistoryFilters && (
                    <button
                      type="button"
                      onClick={handleClearHistoryFilters}
                      className="btn-secondary h-8 px-2.5 text-xs"
                    >
                      <X className="w-3 h-3" />
                      <span>Limpiar</span>
                    </button>
                  )}

                  {historyDateFrom && historyDateTo && historyDateFrom > historyDateTo && (
                    <p className="w-full text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                      La fecha "desde" es posterior a la fecha "hasta".
                    </p>
                  )}
                </div>
              )}

              <div className="divide-y divide-gray-100 dark:divide-[#1E293B] text-xs max-h-96 overflow-y-auto pr-1">
                {receipts.length === 0 ? (
                  <div className="py-8 text-center text-gray-400 dark:text-slate-500">
                    <Boxes className="w-7 h-7 mx-auto mb-2 text-gray-300 dark:text-slate-600" />
                    <p className="font-medium text-xs text-gray-600 dark:text-slate-400">
                      No hay lotes de repuestos ingresados.
                    </p>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
                      Los lotes recibidos mediante el formulario superior quedarán archivados aquí.
                    </p>
                  </div>
                ) : filteredReceipts.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 dark:text-slate-500">
                    <Search className="w-6 h-6 mx-auto mb-2 opacity-50" />
                    <p className="font-medium text-xs text-slate-600 dark:text-slate-300">
                      No se encontraron lotes con los filtros aplicados
                    </p>
                    <button
                      type="button"
                      onClick={handleClearHistoryFilters}
                      className="btn-secondary h-7 px-2.5 text-[11px] mt-2"
                    >
                      <X className="w-3 h-3" />
                      <span>Limpiar filtros</span>
                    </button>
                  </div>
                ) : (
                  filteredReceipts.map(r => {
                    const isExpanded = expandedReceiptId === r.id;
                    const items = r.items || [];

                    return (
                      <div key={r.id} className="py-1">
                        <button
                          type="button"
                          onClick={() => setExpandedReceiptId(isExpanded ? null : r.id)}
                          aria-expanded={isExpanded}
                          className="w-full py-2.5 px-2 -mx-1 rounded-lg hover:bg-slate-50 dark:hover:bg-[#161F33]/60 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#FF5C1B] shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white mr-2">
                                {r.id}
                              </span>
                              <span className="text-slate-700 dark:text-slate-300 font-medium">
                                {r.supplier}
                              </span>
                              <span className="ml-2 text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                                ({r.invoiceRef})
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 ml-6 sm:ml-0">
                            <span className="text-emerald-700 dark:text-emerald-400 font-mono tabular-nums font-semibold">
                              +{r.totalUnits} und.
                            </span>
                            <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                              Costo: ${formatUsd(r.totalCostUsd)}
                            </span>
                            <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                              {r.date}
                            </span>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="mt-1 mb-2 ml-6 rounded-lg border border-slate-200 dark:border-[#28354D] bg-slate-50/70 dark:bg-[#12192B] overflow-hidden">
                            {items.length === 0 ? (
                              <div className="px-4 py-3 text-[11px] text-slate-500 dark:text-slate-400 italic">
                                Este lote no tiene el desglose de repuestos registrado.
                              </div>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-[11px]">
                                  <thead>
                                    <tr className="border-b border-slate-200 dark:border-[#28354D] text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                      <th className="py-2 px-3">SKU</th>
                                      <th className="py-2 px-3">Repuesto</th>
                                      <th className="py-2 px-3">Marca</th>
                                      <th className="py-2 px-3 text-right">Cant.</th>
                                      <th className="py-2 px-3 text-right">Costo Unit.</th>
                                      <th className="py-2 px-3 text-right">Subtotal</th>
                                      <th className="py-2 px-3 text-right">Precio Mayor</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200/60 dark:divide-[#1E293B]">
                                    {items.map((item, idx) => (
                                      <tr key={`${item.productId}-${idx}`}>
                                        <td className="py-2 px-3 font-mono tabular-nums font-bold text-[#FF5C1B] whitespace-nowrap">
                                          {item.sku}
                                        </td>
                                        <td className="py-2 px-3 text-slate-800 dark:text-slate-200 font-medium">
                                          {item.name}
                                        </td>
                                        <td className="py-2 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                          {item.brand || '—'}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                                          +{item.qtyToEnter}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                                          ${formatUsd(item.unitCost)}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                                          ${formatUsd(item.qtyToEnter * item.unitCost)}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                                          ${formatUsd(item.newPrice)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </main>
  );
};

export default ReceivingModule;
