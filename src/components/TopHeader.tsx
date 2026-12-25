import React from 'react';
import UseAnimations from 'react-useanimations';
import searchToXAnimation from 'react-useanimations/lib/searchToX';
import chevronDownAnimation from 'react-useanimations/lib/chevronDown';
import rotateCcwAnimation from 'react-useanimations/lib/rotateCcw';
import { Bell, BookOpen, ChevronDown, Database, DollarSign, RefreshCw, X } from 'lucide-react';
import type { ModuleId, Product } from '../types';
import { BinanceIcon } from './BrandIcons';

export interface TopHeaderProps {
  activeModule: ModuleId;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  moduleTitles: Record<ModuleId, string>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  cxcSearch: string;
  setCxcSearch: React.Dispatch<React.SetStateAction<string>>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  isDarkMode: boolean;
  supabaseSyncStatus: 'online' | 'syncing' | 'offline';
  onRefreshSync: () => void;
  setTutorialModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  rateMode: 'binance' | 'bcv' | 'manual';
  bcvRate: number;
  bcvOfficialRate: number;
  binanceRate: number;
  binanceBidRate: number;
  manualRate: number;
  manualInputVal: string;
  setManualInputVal: React.Dispatch<React.SetStateAction<string>>;
  rateDropdownOpen: boolean;
  setRateDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  rateLoading: boolean;
  bcvLastUpdated: string;
  binanceLastUpdated: string;
  fetchAllRates: (notify?: boolean) => void;
  handleSelectRateMode: (mode: 'binance' | 'bcv' | 'manual', customManual?: number) => void;
  setActiveCategoryTab: React.Dispatch<React.SetStateAction<string>>;
  products: Product[];
}

const TopHeader: React.FC<TopHeaderProps> = ({
  activeModule,
  setActiveModule,
  moduleTitles,
  searchQuery,
  setSearchQuery,
  cxcSearch,
  setCxcSearch,
  searchInputRef,
  isDarkMode,
  supabaseSyncStatus,
  onRefreshSync,
  setTutorialModalOpen,
  rateMode,
  bcvRate,
  bcvOfficialRate,
  binanceRate,
  binanceBidRate,
  manualRate,
  manualInputVal,
  setManualInputVal,
  rateDropdownOpen,
  setRateDropdownOpen,
  rateLoading,
  bcvLastUpdated,
  binanceLastUpdated,
  fetchAllRates,
  handleSelectRateMode,
  setActiveCategoryTab,
  products,
}) => {
  return (
        <header className="h-14 border-b border-gray-200 dark:border-[#1E293B] px-6 flex items-center justify-between gap-4 bg-white/95 dark:bg-[#0E1422]/95 backdrop-blur-md sticky top-0 z-20 transition-colors">
          {/* Breadcrumb Izquierdo */}
          <div className="flex items-center gap-2 text-sm">
            <div
              onClick={() => setActiveModule('inventory')}
              className="flex items-center gap-1.5 font-semibold text-gray-700 dark:text-slate-300 cursor-pointer hover:text-black dark:hover:text-white group"
            >
              <span>Repuestos Sotomayor, C.A.</span>
              <UseAnimations
                animation={chevronDownAnimation}
                size={16}
                strokeColor={isDarkMode ? '#8B9BB4' : '#9CA3AF'}
                interaction="hover"
              />
            </div>
            <span className="text-gray-300 dark:text-slate-600">/</span>
            <span className="font-bold text-gray-900 dark:text-[#FF5C1B]">{moduleTitles[activeModule]}</span>
          </div>

          {/* Buscador Central Estilo Comando Contextual */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative flex items-center">
              <div className="absolute left-3.5 pointer-events-none flex items-center">
                <UseAnimations
                  animation={searchToXAnimation}
                  size={16}
                  strokeColor={isDarkMode ? '#8B9BB4' : '#9CA3AF'}
                />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                value={activeModule === 'cxc' ? cxcSearch : searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  if (activeModule === 'cxc') {
                    setCxcSearch(val);
                  } else {
                    setSearchQuery(val);
                    if (activeModule !== 'inventory') setActiveModule('inventory');
                  }
                }}
                placeholder={
                  activeModule === 'cxc'
                    ? "Buscar por cliente, RIF, N° factura, vendedor o repuesto en CxC..."
                    : "Buscar repuesto, OEM, marca, categoría..."
                }
                className="w-full bg-gray-100/90 dark:bg-[#161F33] hover:bg-gray-100 dark:hover:bg-[#1a253d] focus:bg-white dark:focus:bg-[#161F33] text-xs text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 pl-9 pr-12 py-2 rounded-full border border-transparent dark:border-[#28354D] focus:border-[#FF5C1B] dark:focus:border-[#FF5C1B] focus:outline-none transition shadow-2xs"
              />
              <div className="absolute right-3 flex items-center gap-1.5">
                {(activeModule === 'cxc' ? cxcSearch : searchQuery) ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeModule === 'cxc') setCxcSearch('');
                      else setSearchQuery('');
                    }}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X size={12} />
                  </button>
                ) : (
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-gray-400 dark:text-slate-400 bg-gray-200 dark:bg-[#1E293B] border border-gray-300 dark:border-[#28354D] rounded pointer-events-none">
                    /
                  </kbd>
                )}
              </div>
            </div>
          </div>

          {/* Acciones Derechas: Badge Supabase + Botón Tutorial + Tasa BCV + Notificaciones + Avatar */}
          <div className="flex items-center gap-3">
            {/* BADGE DE CONEXIÓN EN VIVO A SUPABASE */}
            <div
              onClick={onRefreshSync}
              title={
                supabaseSyncStatus === 'online'
                  ? 'Base de datos Supabase conectada y en línea. Haz clic para refrescar.'
                  : supabaseSyncStatus === 'syncing'
                  ? 'Sincronizando operaciones con Supabase...'
                  : 'Modo local (sin conexión a Supabase). Haz clic para reintentar.'
              }
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition shadow-2xs cursor-pointer select-none ${
                supabaseSyncStatus === 'online'
                  ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                  : supabaseSyncStatus === 'syncing'
                  ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60 animate-pulse'
                  : 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  supabaseSyncStatus === 'online'
                    ? 'bg-emerald-500'
                    : supabaseSyncStatus === 'syncing'
                    ? 'bg-amber-500 animate-ping'
                    : 'bg-rose-500'
                }`}
              />
              <Database className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {supabaseSyncStatus === 'online'
                  ? 'Supabase En Línea'
                  : supabaseSyncStatus === 'syncing'
                  ? 'Sincronizando...'
                  : 'Modo Local'}
              </span>
            </div>

            {/* BOTÓN DE TUTORIAL Y GUÍA DEL SISTEMA */}
            <button
              type="button"
              onClick={() => setTutorialModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/40 dark:hover:bg-orange-900/60 border border-orange-200 dark:border-orange-800/60 text-[#FF5C1B] hover:text-[#ff4600] text-xs font-bold transition shadow-2xs hover:shadow-xs cursor-pointer group"
              title="Abrir Tutorial y Guía Interactiva del Sistema"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#FF5C1B] group-hover:scale-110 transition-transform" />
              <span>Tutorial</span>
              <span className="hidden md:inline-block text-[10px] bg-orange-100 dark:bg-orange-900/60 text-[#FF5C1B] px-1.5 py-0.2 rounded-full font-mono">
                Guía
              </span>
            </button>

            {/* CONMUTADOR INTELIGENTE DE TASA CAMBIARIA (BINANCE P2P / BCV / MANUAL) */}
            <div className="relative">
              <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border transition shadow-xs ${
                rateMode === 'binance'
                  ? 'bg-amber-50 dark:bg-[#1C180A] hover:bg-amber-100/70 dark:hover:bg-[#2A230F] border-amber-300 dark:border-amber-500/40'
                  : rateMode === 'bcv'
                  ? 'bg-emerald-50 dark:bg-[#0D241E] hover:bg-emerald-100/70 dark:hover:bg-[#102e26] border-emerald-300 dark:border-emerald-500/40'
                  : 'bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-100/70 dark:hover:bg-orange-900/40 border-orange-300 dark:border-orange-500/40'
              }`}>
                <button
                  onClick={() => setRateDropdownOpen(!rateDropdownOpen)}
                  className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                  title="Haz clic para cambiar entre Binance P2P, BCV o Tasa Manual"
                >
                  <span className={`w-2 h-2 rounded-full animate-pulse ${
                    rateMode === 'binance' ? 'bg-amber-500' : rateMode === 'bcv' ? 'bg-emerald-500' : 'bg-orange-500'
                  }`} />
                  
                  {rateMode === 'binance' && (
                    <span className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                      <BinanceIcon className="w-3.5 h-3.5 text-amber-500" />
                      <span>P2P Binance: Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}
                  {rateMode === 'bcv' && (
                    <span className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1">
                      <span>🇻🇪 BCV: Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}
                  {rateMode === 'manual' && (
                    <span className="font-bold text-orange-900 dark:text-orange-300 flex items-center gap-1">
                      <span>✏️ Manual: Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}

                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-slate-400 ml-0.5" />
                </button>

                <div className="h-3 w-px bg-gray-300 dark:bg-slate-700 mx-0.5" />

                <button
                  onClick={() => fetchAllRates(true)}
                  disabled={rateLoading}
                  title="Actualizar tasas en vivo (Binance P2P y BCV)"
                  className="text-gray-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-300 cursor-pointer flex items-center p-0.5 transition"
                >
                  <div className={rateLoading ? 'animate-spin' : ''}>
                    <UseAnimations
                      animation={rotateCcwAnimation}
                      size={14}
                      strokeColor={rateLoading ? '#F59E0B' : (isDarkMode ? '#CBD5E1' : '#6B7280')}
                      interaction="hover-replay"
                    />
                  </div>
                </button>
              </div>

              {/* DROPDOWN FLOTANTE DEL CONMUTADOR */}
              {rateDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRateDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-84 bg-white dark:bg-[#121929] border border-gray-200 dark:border-[#1E293B] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800 dark:text-white">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        <span>Conmutador de Tasa ($/Bs.)</span>
                      </div>
                      <button
                        onClick={() => fetchAllRates(true)}
                        disabled={rateLoading}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${rateLoading ? 'animate-spin' : ''}`} />
                        <span>Refrescar</span>
                      </button>
                    </div>

                    {/* Opción 1: Binance P2P USDT */}
                    <button
                      onClick={() => handleSelectRateMode('binance')}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-start justify-between mb-1.5 cursor-pointer border ${
                        rateMode === 'binance'
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-200'
                          : 'hover:bg-gray-50 dark:hover:bg-slate-800/60 border-transparent text-gray-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500 mt-0.5">
                          <BinanceIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold">Binance P2P USDT</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400">
                              Mercado
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                            Promedio compra en tiempo real
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500 dark:text-slate-400">
                            <span>Compra: <b>Bs. {binanceRate.toFixed(2)}</b></span>
                            {binanceBidRate > 0 && <span>• Venta: <b>Bs. {binanceBidRate.toFixed(2)}</b></span>}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-gray-900 dark:text-white block">
                          Bs. {binanceRate.toFixed(2)}
                        </span>
                        {rateMode === 'binance' && (
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">✓ Activa</span>
                        )}
                      </div>
                    </button>

                    {/* Opción 2: BCV Oficial */}
                    <button
                      onClick={() => handleSelectRateMode('bcv')}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-start justify-between mb-1.5 cursor-pointer border ${
                        rateMode === 'bcv'
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-200'
                          : 'hover:bg-gray-50 dark:hover:bg-slate-800/60 border-transparent text-gray-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-500 mt-0.5 text-xs font-bold flex items-center justify-center w-7 h-7">
                          🇻🇪
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold">Tasa Oficial BCV</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                              Fiscal
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                            Banco Central de Venezuela
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-gray-900 dark:text-white block">
                          Bs. {bcvOfficialRate.toFixed(2)}
                        </span>
                        {rateMode === 'bcv' && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">✓ Activa</span>
                        )}
                      </div>
                    </button>

                    {/* Opción 3: Tasa Manual */}
                    <div className={`p-2.5 rounded-xl border transition ${
                      rateMode === 'manual'
                        ? 'bg-orange-500/10 border-orange-500/40'
                        : 'border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/40'
                    }`}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
                          <span>✏️ Tasa Personalizada</span>
                        </span>
                        {rateMode === 'manual' && (
                          <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400">✓ Activa</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.01"
                          value={manualInputVal}
                          onChange={(e) => setManualInputVal(e.target.value)}
                          placeholder="Ej. 1020.00"
                          className="flex-1 text-xs font-mono font-bold px-2.5 py-1 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          onClick={() => handleSelectRateMode('manual', parseFloat(manualInputVal) || manualRate)}
                          className="px-3 py-1 text-xs font-bold rounded-lg bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-xs transition"
                        >
                          Aplicar
                        </button>
                      </div>
                    </div>

                    {/* Footer con Brecha Cambiaria */}
                    <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-gray-400 dark:text-slate-400 px-1">
                      <span>
                        Brecha P2P vs BCV: <b className="text-amber-500">+{(((binanceRate - bcvOfficialRate) / bcvOfficialRate) * 100).toFixed(1)}%</b>
                      </span>
                      <span>{rateMode === 'binance' ? (binanceLastUpdated || 'P2P Binance') : (bcvLastUpdated || 'BCV Oficial')}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => {
                setActiveCategoryTab('Stock Crítico');
                setActiveModule('inventory');
              }}
              className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#161F33] hover:bg-gray-200 dark:hover:bg-[#1e2a44] border border-transparent dark:border-[#28354D] flex items-center justify-center text-gray-500 dark:text-slate-300 relative transition cursor-pointer"
              title="Ver Alertas de Stock Bajo"
            >
              <Bell className="w-4 h-4 text-gray-600 dark:text-slate-300" />
              {products.some(p => p.stock <= p.minStock) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF5C1B] rounded-full animate-pulse" />
              )}
            </button>
          </div>
        </header>
  );
};

export default TopHeader;
