import React, { useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  AlertTriangle,
  ArrowUpDown,
  Boxes,
  Download,
  FilePlus,
  Layers,
  Plus,
  ShoppingCart,
  Sliders,
  Store,
} from 'lucide-react';
import type { ModuleId, Product } from '../types';
import { getProductSystem } from '../lib/supabase';

export interface InventoryModuleProps {
  products: Product[];
  filteredProducts: Product[];
  catalogFilterMode: 'wholesale' | 'all';
  setCatalogFilterMode: React.Dispatch<React.SetStateAction<'wholesale' | 'all'>>;
  activeCategoryTab: string;
  setActiveCategoryTab: React.Dispatch<React.SetStateAction<string>>;
  categoryTabs: string[];
  selectedSupplier: string;
  setSelectedSupplier: React.Dispatch<React.SetStateAction<string>>;
  suppliersList: string[];
  selectedStockLevel: string;
  setSelectedStockLevel: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  categoriesList: string[];
  isLoadingSupabase: boolean;
  bcvRate: number;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setEditingWholesaleProduct: React.Dispatch<React.SetStateAction<Product | null>>;
  handleToggleWholesale: (product: Product, e?: React.MouseEvent) => void;
  handleSendToInvoice: (product: Product) => void;
  handleExportCsv: () => void;
}

const InventoryModule: React.FC<InventoryModuleProps> = ({
  products,
  filteredProducts,
  catalogFilterMode,
  setCatalogFilterMode,
  activeCategoryTab,
  setActiveCategoryTab,
  categoryTabs,
  selectedSupplier,
  setSelectedSupplier,
  suppliersList,
  selectedStockLevel,
  setSelectedStockLevel,
  selectedCategory,
  setSelectedCategory,
  categoriesList,
  isLoadingSupabase,
  bcvRate,
  setActiveModule,
  setEditingWholesaleProduct,
  handleToggleWholesale,
  handleSendToInvoice,
  handleExportCsv,
}) => {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const colCount = catalogFilterMode === 'all' ? 10 : 9;

  const rowVirtualizer = useVirtualizer({
    count: filteredProducts.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 68,
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0 ? totalSize - virtualItems[virtualItems.length - 1].end : 0;

  useEffect(() => {
    tableContainerRef.current?.scrollTo({ top: 0 });
  }, [filteredProducts]);

  return (
          <main className="flex-1 flex flex-col px-8 py-6 overflow-y-auto">
            {/* Cabecera del Módulo de Inventario */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[#FF5C1B] flex items-center justify-center shadow-xs">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">
                    Catálogo e Inventario Mayorista
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    Control de existencias bicanal, precios al mayor en USD y equivalentes BCV
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setActiveModule('invoicing')}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#28354D] hover:bg-gray-50 dark:hover:bg-[#161F33] bg-white dark:bg-[#0E1422] text-xs font-bold text-gray-700 dark:text-slate-200 flex items-center gap-2 transition shadow-2xs cursor-pointer group"
                >
                  <FilePlus className="w-4 h-4 text-gray-500 dark:text-slate-400 group-hover:text-[#FF5C1B] transition-colors" />
                  <span>Nueva Factura</span>
                </button>

                <button
                  onClick={() => setActiveModule('receiving')}
                  className="bg-[#FF5C1B] hover:bg-[#ff4600] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-orange-500/20 transition cursor-pointer group"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ingresar Mercancía</span>
                </button>
              </div>
            </div>

            {/* Selector de Canal: Solo Mayorista vs Catálogo General */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-[#0E1422] rounded-xl border border-transparent dark:border-[#1E293B] text-xs font-bold w-fit">
                <button
                  onClick={() => setCatalogFilterMode('wholesale')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition cursor-pointer ${
                    catalogFilterMode === 'wholesale'
                      ? 'bg-[#FF5C1B] text-white shadow-md shadow-orange-500/20'
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white'
                  }`}
                  title="Ver únicamente los repuestos marcados como disponibles en mayorista"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Disponibles en Mayorista</span>
                  <span className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
                    catalogFilterMode === 'wholesale' ? 'bg-black/25 text-white' : 'bg-gray-200 dark:bg-[#1E293B] text-gray-700 dark:text-slate-300'
                  }`}>
                    {products.filter(p => p.isWholesale).length.toLocaleString()}
                  </span>
                </button>

                <button
                  onClick={() => setCatalogFilterMode('all')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition cursor-pointer ${
                    catalogFilterMode === 'all'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white'
                  }`}
                  title="Ver todos los repuestos del Cotizador para habilitar piezas al canal mayorista"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Catálogo General Sotomayor</span>
                  <span className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
                    catalogFilterMode === 'all' ? 'bg-black/25 text-white' : 'bg-gray-200 dark:bg-[#1E293B] text-gray-700 dark:text-slate-300'
                  }`}>
                    {products.length.toLocaleString()}
                  </span>
                </button>
              </div>
            </div>

            {/* Pills de Categorías con Stock Crítico destacado */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 text-xs">
              {categoryTabs.map(
                (tab) => {
                  const isActive = activeCategoryTab === tab;
                  const isCritical = tab === 'Stock Crítico';
                  const criticalCount = products.filter(p => (catalogFilterMode === 'all' || p.isWholesale) && p.stock <= p.minStock).length;

                  if (isCritical) {
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveCategoryTab(tab)}
                        className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
                          isActive
                            ? 'bg-red-500 text-white border-red-500 shadow-sm'
                            : 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40 hover:bg-red-100 dark:hover:bg-red-900/40'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Stock Crítico</span>
                        <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                          isActive ? 'bg-black/25 text-white' : 'bg-red-200/60 dark:bg-red-900/60 text-red-700 dark:text-red-300'
                        }`}>
                          {criticalCount}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveCategoryTab(tab)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer border shrink-0 ${
                        isActive
                          ? 'bg-gray-900 dark:bg-[#161F33] text-white border-gray-900 dark:border-[#28354D] shadow-xs'
                          : 'bg-white dark:bg-[#161F33]/40 text-gray-600 dark:text-slate-400 border-gray-200 dark:border-[#1E293B] hover:bg-gray-50 dark:hover:bg-[#161F33] hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                }
              )}
            </div>

            {/* Barra de Filtros Secundaria */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                {/* Filtro Marca */}
                <select
                  value={selectedSupplier}
                  onChange={(e) => setSelectedSupplier(e.target.value)}
                  className="text-xs border border-gray-200 dark:border-[#1E293B] rounded-xl px-3 py-1.5 bg-white dark:bg-[#0E1422] text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-[#161F33] focus:outline-none focus:border-orange-500 cursor-pointer shadow-2xs"
                >
                  {suppliersList.map(sup => (
                    <option key={sup} value={sup} className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">
                      {sup === 'Todos' ? 'Marca: Todas las Marcas' : `Marca: ${sup}`}
                    </option>
                  ))}
                </select>

                {/* Filtro Nivel de Stock */}
                <select
                  value={selectedStockLevel}
                  onChange={(e) => setSelectedStockLevel(e.target.value)}
                  className="text-xs border border-gray-200 dark:border-[#1E293B] rounded-xl px-3 py-1.5 bg-white dark:bg-[#0E1422] text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-[#161F33] focus:outline-none focus:border-orange-500 cursor-pointer shadow-2xs"
                >
                  <option value="Todos" className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">Nivel de Stock: Todos</option>
                  <option value="Alto" className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">Nivel de Stock: Óptimo</option>
                  <option value="Bajo" className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">Nivel de Stock: Bajo / Crítico</option>
                  <option value="Agotado" className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">Nivel de Stock: Agotado</option>
                </select>

                {/* Filtro Categoría */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs border border-gray-200 dark:border-[#1E293B] rounded-xl px-3 py-1.5 bg-white dark:bg-[#0E1422] text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-[#161F33] focus:outline-none focus:border-orange-500 cursor-pointer shadow-2xs"
                >
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat} className="bg-white dark:bg-[#0E1422] text-gray-900 dark:text-slate-200">
                      {cat === 'Todas' ? 'Categoría: Todas' : `Categoría: ${cat}`}
                    </option>
                  ))}
                </select>

                <span className="text-xs text-gray-500 dark:text-slate-400 font-medium ml-2">
                  Mostrando <b>{filteredProducts.length.toLocaleString()}</b> repuestos
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCsv}
                  className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#0E1422] hover:bg-gray-50 dark:hover:bg-[#161F33] border border-gray-200 dark:border-[#1E293B] text-xs font-bold text-gray-700 dark:text-slate-200 flex items-center gap-2 transition cursor-pointer shadow-2xs group"
                >
                  <Download className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400 group-hover:text-[#FF5C1B] transition-colors" />
                  <span>Exportar CSV</span>
                </button>
              </div>
            </div>

            {/* TABLA PRINCIPAL DE INVENTARIO */}
            <div className="border border-gray-200 dark:border-[#1E293B] rounded-2xl bg-white dark:bg-[#0E1422] shadow-sm overflow-hidden transition-colors">
              <div ref={tableContainerRef} className="overflow-auto max-h-[calc(100vh-330px)] min-h-[420px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-[#12192B]">
                    <tr className="border-b border-gray-200 dark:border-[#1E293B] bg-gray-50/70 dark:bg-[#12192B] text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="py-3.5 pl-4 pr-3">MARCA</th>
                      <th className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span>REPUESTO / DESCRIPCIÓN</span>
                          <ArrowUpDown className="w-3 h-3 text-gray-400" />
                        </div>
                      </th>
                      <th className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span>SKU / OEM</span>
                          <ArrowUpDown className="w-3 h-3 text-gray-400" />
                        </div>
                      </th>
                      <th className="py-3.5 px-3">CATEGORÍA</th>
                      <th className="py-3.5 px-3 text-center" title="Habilitar o deshabilitar repuesto para el canal mayorista">
                        CANAL MAYORISTA
                      </th>
                      <th className="py-3.5 px-3">STOCK MAYORISTA</th>
                      {catalogFilterMode === 'all' ? (
                        <>
                          <th className="py-3.5 px-3">COSTO EN EL COTIZADOR</th>
                          <th className="py-3.5 px-3">PRECIO DE VENTA AL DETAL</th>
                        </>
                      ) : (
                        <th className="py-3.5 px-3">COSTO MAYORISTA</th>
                      )}
                      <th className="py-3.5 px-3 text-right">PRECIO MAYORISTA</th>
                      <th className="py-3.5 pl-2 pr-4 text-center">ACCIONES</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#1A2338] text-xs">
                    {isLoadingSupabase && products.length === 0 ? (
                      <tr>
                        <td colSpan={catalogFilterMode === 'all' ? 10 : 9} className="py-16 text-center text-gray-500 dark:text-slate-400">
                          <div className="flex flex-col items-center justify-center gap-3">
                            <div className="w-8 h-8 border-3 border-[#FF5C1B] border-t-transparent rounded-full animate-spin" />
                            <span className="font-semibold text-sm">Cargando catálogo oficial de repuestos desde Supabase...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={colCount} className="py-12 text-center text-gray-400 dark:text-slate-500">
                          <p className="font-semibold text-sm">No se encontraron repuestos con los filtros aplicados</p>
                          <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Prueba cambiando los términos de búsqueda o cambiando el selector a "Catálogo General".</p>
                        </td>
                      </tr>
                    ) : (
                      <>
                        {paddingTop > 0 && (
                          <tr aria-hidden="true">
                            <td colSpan={colCount} style={{ height: `${paddingTop}px`, padding: 0, border: 0 }} />
                          </tr>
                        )}
                        {virtualItems.map((virtualRow) => {
                          const product = filteredProducts[virtualRow.index];
                          if (!product) return null;
                          const wStock = product.wholesaleStock ?? product.stock;
                          const wCost = product.wholesaleCost ?? product.cost;
                          const wPrice = product.wholesalePrice ?? product.price;

                          return (
                            <tr
                              key={product.id}
                              data-index={virtualRow.index}
                              ref={rowVirtualizer.measureElement}
                              className="hover:bg-gray-50/80 dark:hover:bg-[#161F33]/80 transition group relative"
                            >
                            {/* Columna 1: Marca / Proveedor */}
                            <td className="py-3 pl-4 pr-3 whitespace-nowrap">
                              {product.supplierLogo ? (
                                <div
                                  title={product.supplier}
                                  className="w-16 h-7 rounded-md bg-white border border-gray-200 dark:border-[#28354D] p-1 flex items-center justify-center shadow-2xs hover:shadow-xs transition shrink-0 cursor-default"
                                >
                                  <img
                                    src={product.supplierLogo}
                                    alt={product.supplier}
                                    className="max-w-full max-h-full object-contain"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = 'none';
                                      const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                                      if (fallback) fallback.style.display = 'inline-block';
                                    }}
                                  />
                                  <span className="hidden text-[10px] font-bold text-gray-700 truncate">{product.supplier}</span>
                                </div>
                              ) : (
                                <div title={product.supplier} className="flex items-center gap-1.5 cursor-default">
                                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                  <span className="text-gray-800 dark:text-slate-200 font-semibold text-xs">{product.supplier}</span>
                                </div>
                              )}
                            </td>

                            {/* Columna 2: Miniatura + Nombre */}
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-3">
                                {product.imageUrl ? (
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="w-10 h-10 rounded-xl object-cover border border-gray-200 dark:border-[#28354D] shrink-0 bg-white dark:bg-[#161F33]"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <div
                                    className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D] flex items-center justify-center shrink-0 text-gray-700 dark:text-orange-400 font-bold text-xs font-mono"
                                  >
                                    {product.sku.slice(0, 3)}
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold text-gray-900 dark:text-white leading-snug">
                                    {product.name}
                                  </div>
                                  <div className="text-[11px] text-gray-400 dark:text-slate-400 mt-0.5 font-medium">
                                    <span>{getProductSystem(product)}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Columna 3: SKU */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-mono font-bold text-xs text-gray-800 dark:text-orange-400">
                                {product.sku}
                              </div>
                            </td>

                            {/* Columna 4: Categoría */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-[#161F33] border border-transparent dark:border-[#28354D] text-gray-700 dark:text-slate-300 font-medium text-[11px]">
                                {product.category}
                              </span>
                            </td>

                            {/* Columna 5: SWITCH DISPONIBLE EN MAYORISTA */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <button
                                onClick={(e) => handleToggleWholesale(product, e)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer shadow-2xs ${
                                  product.isWholesale
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                                    : 'bg-gray-100 dark:bg-[#161F33] text-gray-500 dark:text-slate-400 border-gray-200 dark:border-[#28354D] hover:bg-gray-200/80 dark:hover:bg-[#1e2a44]'
                                }`}
                                title={product.isWholesale ? 'Habilitado en Mayorista (Clic para desactivar)' : 'Solo en Detal (Clic para habilitar al Mayor)'}
                              >
                                <span className={`w-2 h-2 rounded-full ${product.isWholesale ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400 dark:bg-slate-500'}`} />
                                <span>{product.isWholesale ? 'Mayorista' : 'Solo Detal'}</span>
                              </button>
                            </td>

                            {/* Columna 6: Stock Mayorista */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5">
                                  <Boxes className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span
                                    className={`font-mono font-bold text-xs ${
                                      wStock === 0
                                        ? 'text-red-500'
                                        : wStock <= product.minStock
                                        ? 'text-amber-500'
                                        : 'text-emerald-500'
                                    }`}
                                  >
                                    {wStock} unds. ({wStock === 0 ? 'Agotado' : wStock <= product.minStock ? 'Bajo' : 'Óptimo'})
                                  </span>
                                </div>
                                {catalogFilterMode === 'all' && (
                                  <div className="text-[10px] text-gray-400 dark:text-slate-400 pl-5">
                                    Detal: <b className="font-mono text-gray-600 dark:text-slate-300">{product.retailStock ?? 0}</b> unds.
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* Columnas Dinámicas: Catálogo General vs Disponibles en Mayorista */}
                            {catalogFilterMode === 'all' ? (
                              <>
                                {/* Columna: Costo en el Cotizador */}
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span className="font-mono font-bold text-xs text-gray-900 dark:text-white">
                                    ${(product.retailCost ?? product.cost ?? 0).toFixed(2)}
                                  </span>
                                </td>

                                {/* Columna: Precio de Venta al Detal */}
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                                    ${(product.retailPrice ?? product.price ?? 0).toFixed(2)}
                                  </span>
                                </td>
                              </>
                            ) : (
                              /* Columna: Costo Mayorista */
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span className={`font-mono font-bold text-xs ${wCost > 0 && wPrice <= wCost ? 'text-amber-500 dark:text-amber-400 font-extrabold' : 'text-gray-900 dark:text-white'}`}>
                                  ${wCost.toFixed(2)}
                                </span>
                              </td>
                            )}

                            {/* Columna 8: Precio Mayorista Dual con Comparativa Detal */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {wCost > 0 && wPrice <= wCost && (
                                  <span
                                    title={`⚠️ Margen negativo: Precio ($${wPrice.toFixed(2)}) menor o igual al Costo ($${wCost.toFixed(2)})`}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-black bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-800 animate-pulse"
                                  >
                                    <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
                                    Pérdida
                                  </span>
                                )}
                                <div className={`font-black text-sm ${wCost > 0 && wPrice <= wCost ? 'text-rose-600 dark:text-rose-400' : 'text-gray-900 dark:text-white'}`}>
                                  ${wPrice.toFixed(2)}
                                </div>
                              </div>
                              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                                Bs. {(wPrice * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                            </td>

                            {/* Columna 9: Acciones Rápidas */}
                            <td className="py-3 pl-2 pr-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {/* Configurar Mayorista */}
                                <button
                                  onClick={() => setEditingWholesaleProduct(product)}
                                  className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-[#161F33] hover:bg-orange-50 dark:hover:bg-[#1E293B] border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:text-[#FF5C1B] dark:hover:text-[#FF5C1B] flex items-center justify-center transition cursor-pointer"
                                  title="Configurar Precios, Stock y Parámetros Mayoristas"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                </button>

                                {/* Agregar a Factura */}
                                <button
                                  onClick={() => handleSendToInvoice(product)}
                                  className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition cursor-pointer"
                                  title="Agregar a la Factura Mayorista"
                                >
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                        })}
                        {paddingBottom > 0 && (
                          <tr aria-hidden="true">
                            <td colSpan={colCount} style={{ height: `${paddingBottom}px`, padding: 0, border: 0 }} />
                          </tr>
                        )}
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PIE INFORMATIVO DE SCROLL VIRTUALIZADO */}
              {filteredProducts.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 border-t border-gray-200 dark:border-[#1E293B] bg-gray-50/70 dark:bg-[#12192B] text-xs text-gray-600 dark:text-slate-400">
                  <div className="font-medium">
                    Mostrando <b className="font-mono tabular-nums">{filteredProducts.length.toLocaleString()}</b> repuestos sincronizados
                  </div>
                  <div className="text-[11px] text-gray-400 dark:text-slate-500 font-medium">
                    Scroll continuo virtualizado (60 FPS)
                  </div>
                </div>
              )}
            </div>
          </main>
  );
};

export default InventoryModule;
