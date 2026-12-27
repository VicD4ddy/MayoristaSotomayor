import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Layers,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Sliders,
  Store,
  X,
} from 'lucide-react';
import type { ModuleId, Product } from '../types';
import { getProductSystem } from '../lib/supabase';

export interface InventoryModuleProps {
  products: Product[];
  filteredProducts: Product[];
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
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
  activeRateLabel: string;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setEditingWholesaleProduct: React.Dispatch<React.SetStateAction<Product | null>>;
  handleToggleWholesale: (product: Product, e?: React.MouseEvent) => void;
  handleSendToInvoice: (product: Product) => void;
  handleExportCsv: () => void;
}

const InventoryModule: React.FC<InventoryModuleProps> = ({
  products,
  filteredProducts,
  searchQuery,
  setSearchQuery,
  searchInputRef,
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
  activeRateLabel,
  setActiveModule,
  setEditingWholesaleProduct,
  handleToggleWholesale,
  handleSendToInvoice,
  handleExportCsv,
}) => {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const colCount = catalogFilterMode === 'all' ? 10 : 9;

  const wholesaleCount = useMemo(
    () => products.filter(p => p.isWholesale).length,
    [products]
  );

  const criticalCount = useMemo(
    () =>
      products.filter(
        p => (catalogFilterMode === 'all' || p.isWholesale) && p.stock <= p.minStock
      ).length,
    [products, catalogFilterMode]
  );

  type InventorySortKey = 'default' | 'supplier' | 'name' | 'sku' | 'stock' | 'cost' | 'price';
  const [sortBy, setSortBy] = useState<InventorySortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: Exclude<InventorySortKey, 'default'>) => {
    if (sortBy === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else {
        setSortBy('default');
        setSortDir('asc');
      }
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (key: Exclude<InventorySortKey, 'default'>) => {
    if (sortBy !== key) return <ArrowUpDown className="w-3 h-3 text-slate-400" />;
    return sortDir === 'asc'
      ? <ArrowUp className="w-3 h-3 text-[#FF5C1B]" />
      : <ArrowDown className="w-3 h-3 text-[#FF5C1B]" />;
  };

  const sortedProducts = useMemo(() => {
    if (sortBy === 'default') return filteredProducts;
    const list = [...filteredProducts];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      switch (sortBy) {
        case 'supplier':
          return dir * (a.supplier || '').localeCompare(b.supplier || '', 'es', { sensitivity: 'base' });
        case 'name':
          return dir * (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' });
        case 'sku':
          return dir * (a.sku || '').localeCompare(b.sku || '', 'es', { sensitivity: 'base', numeric: true });
        case 'stock':
          return dir * ((a.wholesaleStock ?? a.stock) - (b.wholesaleStock ?? b.stock));
        case 'cost': {
          const costA = catalogFilterMode === 'all' ? (a.retailCost ?? a.cost ?? 0) : (a.wholesaleCost ?? a.cost ?? 0);
          const costB = catalogFilterMode === 'all' ? (b.retailCost ?? b.cost ?? 0) : (b.wholesaleCost ?? b.cost ?? 0);
          return dir * (costA - costB);
        }
        case 'price':
          return dir * ((a.wholesalePrice ?? a.price ?? 0) - (b.wholesalePrice ?? b.price ?? 0));
        default:
          return 0;
      }
    });
    return list;
  }, [filteredProducts, sortBy, sortDir, catalogFilterMode]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategoryTab !== 'Todos' ||
    selectedSupplier !== 'Todos' ||
    selectedStockLevel !== 'Todos' ||
    selectedCategory !== 'Todas' ||
    sortBy !== 'default';

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveCategoryTab('Todos');
    setSelectedSupplier('Todos');
    setSelectedStockLevel('Todos');
    setSelectedCategory('Todas');
    setSortBy('default');
    setSortDir('asc');
  };

  const rowVirtualizer = useVirtualizer({
    count: sortedProducts.length,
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
  }, [sortedProducts]);

  return (
          <main className="flex-1 flex flex-col px-8 py-6 overflow-y-auto">
            {/* Cabecera Limpia del Módulo de Inventario */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Catálogo e Inventario Mayorista
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Control de existencias bicanal, precios al mayor en USD y equivalentes ({activeRateLabel})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModule('invoicing')}
                  className="btn-secondary"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nueva Factura</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModule('receiving')}
                  className="btn-primary"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ingresar Mercancía</span>
                </button>
              </div>
            </div>

            {/* Segmented Control: Solo Mayorista vs Catálogo General */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#12192B] rounded-lg border border-slate-200/80 dark:border-[#1E293B] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setCatalogFilterMode('wholesale')}
                  className={`h-8 px-3 rounded-md flex items-center gap-2 transition-all duration-150 cursor-pointer ${
                    catalogFilterMode === 'wholesale'
                      ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-[#28354D]'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-transparent'
                  }`}
                  title="Ver únicamente los repuestos marcados como disponibles en mayorista"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Disponibles en Mayorista</span>
                  <span className={`px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[10px] leading-none font-semibold ${
                    catalogFilterMode === 'wholesale'
                      ? 'bg-[#FF5C1B] text-white'
                      : 'bg-slate-200/80 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
                  }`}>
                    {wholesaleCount.toLocaleString()}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCatalogFilterMode('all')}
                  className={`h-8 px-3 rounded-md flex items-center gap-2 transition-all duration-150 cursor-pointer ${
                    catalogFilterMode === 'all'
                      ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-[#28354D]'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-transparent'
                  }`}
                  title="Ver todos los repuestos del Cotizador para habilitar piezas al canal mayorista"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Catálogo General Sotomayor</span>
                  <span className={`px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[10px] leading-none font-semibold ${
                    catalogFilterMode === 'all'
                      ? 'bg-[#FF5C1B] text-white'
                      : 'bg-slate-200/80 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
                  }`}>
                    {products.length.toLocaleString()}
                  </span>
                </button>
              </div>
            </div>

            {/* Pills de Categorías con Stock Crítico destacado */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3.5 text-xs">
              {categoryTabs.map(
                (tab) => {
                  const isActive = activeCategoryTab === tab;
                  const isCritical = tab === 'Stock Crítico';

                  if (isCritical) {
                    return (
                      <button
                        type="button"
                        key={tab}
                        onClick={() => setActiveCategoryTab(tab)}
                        className={`h-7 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all duration-150 active:scale-[0.98] cursor-pointer shrink-0 ${
                          isActive
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/50 hover:bg-rose-100/80 dark:hover:bg-rose-900/50'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>Stock Crítico</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-mono tabular-nums font-semibold ${
                          isActive ? 'bg-black/20 text-white' : 'bg-rose-200/70 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200'
                        }`}>
                          {criticalCount}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <button
                      type="button"
                      key={tab}
                      onClick={() => setActiveCategoryTab(tab)}
                      className={`h-7 px-3 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.98] cursor-pointer border shrink-0 ${
                        isActive
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white font-semibold'
                          : 'bg-white dark:bg-[#0E1422] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#1E293B] hover:border-slate-300 dark:hover:border-[#28354D] hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                }
              )}
            </div>

            {/* Barra de Filtros Secundaria */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {/* Buscador de Inventario */}
                <div className="relative flex items-center w-full sm:w-64 lg:w-80">
                  <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    data-module-search="true"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar repuesto, OEM, marca, categoría..."
                    aria-label="Buscar repuesto en inventario"
                    className="w-full h-8 pl-8 pr-9 text-xs rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 hover:border-slate-300 dark:hover:border-slate-600 focus:border-[#FF5C1B] dark:focus:border-[#FF5C1B] focus:outline-none transition shadow-2xs"
                  />
                  <div className="absolute right-2 flex items-center">
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          searchInputRef.current?.focus();
                        }}
                        className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer transition"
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
                  </div>
                </div>

                {/* Filtro Marca */}
                <select
                  value={selectedSupplier}
                  onChange={(e) => setSelectedSupplier(e.target.value)}
                  className="h-8 text-xs border border-slate-200 dark:border-[#1E293B] rounded-lg px-2.5 bg-white dark:bg-[#0E1422] text-slate-700 dark:text-slate-300 font-medium hover:border-slate-300 dark:hover:border-[#28354D] focus:outline-none focus:border-[#FF5C1B] cursor-pointer shadow-2xs transition"
                >
                  {suppliersList.map(sup => (
                    <option key={sup} value={sup} className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">
                      {sup === 'Todos' ? 'Marca: Todas las Marcas' : `Marca: ${sup}`}
                    </option>
                  ))}
                </select>

                {/* Filtro Nivel de Stock */}
                <select
                  value={selectedStockLevel}
                  onChange={(e) => setSelectedStockLevel(e.target.value)}
                  className="h-8 text-xs border border-slate-200 dark:border-[#1E293B] rounded-lg px-2.5 bg-white dark:bg-[#0E1422] text-slate-700 dark:text-slate-300 font-medium hover:border-slate-300 dark:hover:border-[#28354D] focus:outline-none focus:border-[#FF5C1B] cursor-pointer shadow-2xs transition"
                >
                  <option value="Todos" className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">Nivel de Stock: Todos</option>
                  <option value="Alto" className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">Nivel de Stock: Óptimo</option>
                  <option value="Bajo" className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">Nivel de Stock: Bajo / Crítico</option>
                  <option value="Agotado" className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">Nivel de Stock: Agotado</option>
                </select>

                {/* Filtro Categoría */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-8 text-xs border border-slate-200 dark:border-[#1E293B] rounded-lg px-2.5 bg-white dark:bg-[#0E1422] text-slate-700 dark:text-slate-300 font-medium hover:border-slate-300 dark:hover:border-[#28354D] focus:outline-none focus:border-[#FF5C1B] cursor-pointer shadow-2xs transition"
                >
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat} className="bg-white dark:bg-[#0E1422] text-slate-900 dark:text-slate-200">
                      {cat === 'Todas' ? 'Categoría: Todas' : `Categoría: ${cat}`}
                    </option>
                  ))}
                </select>

                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium ml-1.5">
                  Mostrando <b className="font-mono tabular-nums text-slate-700 dark:text-slate-200">{sortedProducts.length.toLocaleString()}</b> repuestos
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn-secondary h-8 px-2.5 text-xs"
                    title="Restablecer búsqueda, filtros y orden"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpiar filtros</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn-secondary h-8 px-3"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar CSV</span>
                </button>
              </div>
            </div>

            {/* TABLA PRINCIPAL DE INVENTARIO */}
            <div className="border border-gray-200 dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#0E1422] shadow-xs overflow-hidden transition-colors">
              <div ref={tableContainerRef} className="overflow-auto max-h-[calc(100vh-330px)] min-h-[420px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-[#12192B]">
                    <tr className="border-b border-gray-200 dark:border-[#1E293B] bg-gray-50/70 dark:bg-[#12192B] text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="py-3.5 pl-4 pr-3">
                        <button
                          type="button"
                          onClick={() => handleSort('supplier')}
                          className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                          title="Ordenar por marca"
                        >
                          <span>MARCA</span>
                          {renderSortIcon('supplier')}
                        </button>
                      </th>
                      <th className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleSort('name')}
                          className="flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                          title="Ordenar por descripción"
                        >
                          <span>REPUESTO / DESCRIPCIÓN</span>
                          {renderSortIcon('name')}
                        </button>
                      </th>
                      <th className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleSort('sku')}
                          className="flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                          title="Ordenar por SKU / OEM"
                        >
                          <span>SKU / OEM</span>
                          {renderSortIcon('sku')}
                        </button>
                      </th>
                      <th className="py-3.5 px-3">CATEGORÍA</th>
                      <th className="py-3.5 px-3 text-center" title="Habilitar o deshabilitar repuesto para el canal mayorista">
                        CANAL MAYORISTA
                      </th>
                      <th className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleSort('stock')}
                          className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                          title="Ordenar por stock mayorista"
                        >
                          <span>STOCK MAYORISTA</span>
                          {renderSortIcon('stock')}
                        </button>
                      </th>
                      {catalogFilterMode === 'all' ? (
                        <>
                          <th className="py-3.5 px-3">
                            <button
                              type="button"
                              onClick={() => handleSort('cost')}
                              className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition text-left"
                              title="Ordenar por costo"
                            >
                              <span>COSTO EN EL COTIZADOR</span>
                              {renderSortIcon('cost')}
                            </button>
                          </th>
                          <th className="py-3.5 px-3">PRECIO DE VENTA AL DETAL</th>
                        </>
                      ) : (
                        <th className="py-3.5 px-3">
                          <button
                            type="button"
                            onClick={() => handleSort('cost')}
                            className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                            title="Ordenar por costo mayorista"
                          >
                            <span>COSTO MAYORISTA</span>
                            {renderSortIcon('cost')}
                          </button>
                        </th>
                      )}
                      <th className="py-3.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleSort('price')}
                          className="ml-auto flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                          title="Ordenar por precio mayorista"
                        >
                          <span>PRECIO MAYORISTA</span>
                          {renderSortIcon('price')}
                        </button>
                      </th>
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
                    ) : sortedProducts.length === 0 ? (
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
                          const product = sortedProducts[virtualRow.index];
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
                                  <>
                                    <img
                                      src={product.imageUrl}
                                      alt={product.name}
                                      className="w-10 h-10 rounded-xl object-cover border border-gray-200 dark:border-[#28354D] shrink-0 bg-white dark:bg-[#161F33]"
                                      onError={(e) => {
                                        const img = e.currentTarget as HTMLElement;
                                        img.style.display = 'none';
                                        const fallback = img.nextElementSibling as HTMLElement | null;
                                        if (fallback) fallback.style.display = 'flex';
                                      }}
                                    />
                                    <div
                                      style={{ display: 'none' }}
                                      className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D] items-center justify-center shrink-0 text-gray-700 dark:text-orange-400 font-bold text-xs font-mono tabular-nums"
                                    >
                                      {product.sku.slice(0, 3)}
                                    </div>
                                  </>
                                ) : (
                                  <div
                                    className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D] flex items-center justify-center shrink-0 text-gray-700 dark:text-orange-400 font-bold text-xs font-mono tabular-nums"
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
                              <div className="font-mono tabular-nums font-bold text-xs text-gray-800 dark:text-orange-400">
                                {product.sku}
                              </div>
                            </td>

                            {/* Columna 4: Categoría */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="soft-badge-blue rounded-md">
                                {product.category}
                              </span>
                            </td>

                            {/* Columna 5: SWITCH DISPONIBLE EN MAYORISTA */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => handleToggleWholesale(product, e)}
                                className={`transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                                  product.isWholesale
                                    ? 'soft-badge-emerald hover:brightness-95'
                                    : 'soft-badge-neutral hover:brightness-95'
                                }`}
                                title={product.isWholesale ? 'Habilitado en Mayorista (Clic para desactivar)' : 'Solo en Detal (Clic para habilitar al Mayor)'}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${product.isWholesale ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-500'}`} />
                                <span>{product.isWholesale ? 'Mayorista' : 'Solo Detal'}</span>
                              </button>
                            </td>

                            {/* Columna 6: Stock Mayorista (soft-pill badge) */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex flex-col gap-0.5">
                                <span
                                  className={`font-mono tabular-nums w-fit ${
                                    wStock === 0
                                      ? 'soft-badge-rose'
                                      : wStock <= product.minStock
                                      ? 'soft-badge-amber'
                                      : 'soft-badge-emerald'
                                  }`}
                                >
                                  <AlertTriangle className={`w-3 h-3 shrink-0 ${wStock > product.minStock ? 'hidden' : ''}`} />
                                  {wStock} unds. ({wStock === 0 ? 'Agotado' : wStock <= product.minStock ? 'Bajo' : 'Óptimo'})
                                </span>
                                {catalogFilterMode === 'all' && (
                                  <div className="text-[10px] text-slate-400 dark:text-slate-400 pl-1">
                                    Detal: <b className="font-mono tabular-nums text-slate-600 dark:text-slate-300">{product.retailStock ?? 0}</b> unds.
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* Columnas Dinámicas: Catálogo General vs Disponibles en Mayorista */}
                            {catalogFilterMode === 'all' ? (
                              <>
                                {/* Columna: Costo en el Cotizador */}
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span className="font-mono tabular-nums font-semibold text-xs text-slate-800 dark:text-slate-200">
                                    ${(product.retailCost ?? product.cost ?? 0).toFixed(2)}
                                  </span>
                                </td>

                                {/* Columna: Precio de Venta al Detal */}
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span className="font-mono tabular-nums font-semibold text-xs text-emerald-700 dark:text-emerald-400">
                                    ${(product.retailPrice ?? product.price ?? 0).toFixed(2)}
                                  </span>
                                </td>
                              </>
                            ) : (
                              /* Columna: Costo Mayorista */
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span className={`font-mono tabular-nums font-semibold text-xs ${wCost > 0 && wPrice <= wCost ? 'text-amber-600 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                  ${wCost.toFixed(2)}
                                </span>
                              </td>
                            )}

                            {/* Columna 8: Precio Mayorista Dual con Comparativa Detal */}
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {wCost > 0 && wPrice <= wCost && (
                                  <span
                                    title={`Margen negativo: Precio ($${wPrice.toFixed(2)}) menor o igual al Costo ($${wCost.toFixed(2)})`}
                                    className="soft-badge-rose text-[10px] py-0.5 px-1.5"
                                  >
                                    <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                    Pérdida
                                  </span>
                                )}
                                <div className={`font-mono tabular-nums font-semibold text-[13px] ${wCost > 0 && wPrice <= wCost ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                                  ${wPrice.toFixed(2)}
                                </div>
                              </div>
                              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                                Bs. {(wPrice * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                            </td>

                            {/* Columna 9: Acciones Rápidas (minimal square icon buttons) */}
                            <td className="py-3 pl-2 pr-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {/* Configurar Mayorista */}
                                <button
                                  type="button"
                                  onClick={() => setEditingWholesaleProduct(product)}
                                  className="btn-icon"
                                  title="Configurar Precios, Stock y Parámetros Mayoristas"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                </button>

                                {/* Agregar a Factura */}
                                <button
                                  type="button"
                                  onClick={() => handleSendToInvoice(product)}
                                  className="btn-icon"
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
