import React from 'react';
import { Bell, BookOpen, ChevronDown, Database, DollarSign, Menu, RefreshCw } from 'lucide-react';
import type { ModuleId, Product } from '../types';
import { BinanceIcon } from './BrandIcons';

export interface TopHeaderProps {
  activeModule: ModuleId;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  onOpenMobileMenu: () => void;
  moduleTitles: Record<ModuleId, string>;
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
  onOpenMobileMenu,
  moduleTitles,
  supabaseSyncStatus,
  onRefreshSync,
  setTutorialModalOpen,
  rateMode,
  bcvRate,
  bcvOfficialRate,
  binanceRate,
  binanceBidRate,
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
        <header className="h-14 border-b border-gray-200 dark:border-[#1E293B] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 bg-white/95 dark:bg-[#0E1422]/95 backdrop-blur-md sticky top-0 z-20 transition-colors">
          {/* Menú móvil + Breadcrumb Izquierdo */}
          <div className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden btn-icon shrink-0"
              title="Abrir menú"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('inventory')}
              className="hidden sm:inline-flex items-center gap-1 font-semibold text-gray-700 dark:text-slate-300 cursor-pointer hover:text-black dark:hover:text-white truncate"
            >
              <span>Repuestos Sotomayor, C.A.</span>
            </button>
            <span className="hidden sm:inline text-gray-300 dark:text-slate-600">/</span>
            <span className="font-bold text-gray-900 dark:text-[#FF5C1B] truncate">{moduleTitles[activeModule]}</span>
          </div>

          {/* Acciones Derechas: Badge Supabase + Botón Tutorial + Tasa Activa + Notificaciones */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
              className={`hidden sm:flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-all duration-150 active:scale-[0.98] shadow-2xs cursor-pointer select-none ${
                supabaseSyncStatus === 'online'
                  ? 'bg-emerald-50 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/60'
                  : supabaseSyncStatus === 'syncing'
                  ? 'bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/40 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border-amber-200/90 dark:border-amber-800/60 animate-pulse'
                  : 'bg-rose-50 hover:bg-rose-100/80 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border-rose-200/90 dark:border-rose-800/60'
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
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-amber-50/90 hover:bg-amber-100/80 dark:bg-amber-950/40 dark:hover:bg-amber-900/60 border border-amber-200/90 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-semibold transition-all duration-150 active:scale-[0.98] shadow-2xs cursor-pointer"
              title="Abrir Tutorial y Guía Interactiva del Sistema"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Tutorial</span>
              <span className="hidden md:inline-block text-[10px] bg-amber-100/90 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-medium leading-none">
                Guía
              </span>
            </button>

            {/* CONMUTADOR INTELIGENTE DE TASA CAMBIARIA (BINANCE P2P / BCV / MANUAL) */}
            <div className="relative">
              <div className="flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border transition shadow-2xs bg-slate-50/90 hover:bg-slate-100/80 dark:bg-[#161F33] dark:hover:bg-[#1E293B] border-slate-200 dark:border-[#28354D]">
                <button
                  type="button"
                  onClick={() => setRateDropdownOpen(!rateDropdownOpen)}
                  className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                  title="Haz clic para cambiar entre Binance P2P, BCV o Tasa Manual"
                >
                  <span className={`w-2 h-2 rounded-full animate-pulse ${
                    rateMode === 'binance' ? 'bg-amber-500' : rateMode === 'bcv' ? 'bg-emerald-500' : 'bg-orange-500'
                  }`} />
                  
                  {rateMode === 'binance' && (
                    <span className="font-mono tabular-nums font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                      <BinanceIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="hidden sm:inline">P2P Binance: </span>
                      <span>Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}
                  {rateMode === 'bcv' && (
                    <span className="font-mono tabular-nums font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1">
                      <span className="hidden sm:inline">BCV: </span>
                      <span>Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}
                  {rateMode === 'manual' && (
                    <span className="font-mono tabular-nums font-bold text-orange-900 dark:text-orange-300 flex items-center gap-1">
                      <span className="hidden sm:inline">Manual: </span>
                      <span>Bs. {bcvRate.toFixed(2)}</span>
                    </span>
                  )}

                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-slate-400 ml-0.5" />
                </button>

                <div className="h-3 w-px bg-gray-300 dark:bg-slate-700 mx-0.5" />

                <button
                  type="button"
                  onClick={() => fetchAllRates(true)}
                  disabled={rateLoading}
                  title="Actualizar tasas en vivo (Binance P2P y BCV)"
                  className="text-gray-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-300 cursor-pointer flex items-center p-0.5 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${rateLoading ? 'animate-spin text-amber-500' : ''}`} />
                </button>
              </div>

              {/* DROPDOWN FLOTANTE DEL CONMUTADOR */}
              {rateDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRateDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#121929] border border-gray-200 dark:border-[#1E293B] rounded-xl shadow-2xl p-3 z-50">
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
                          min="0.01"
                          step="0.01"
                          value={manualInputVal}
                          onChange={(e) => setManualInputVal(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const parsed = parseFloat(manualInputVal);
                              if (Number.isFinite(parsed) && parsed > 0) {
                                handleSelectRateMode('manual', parsed);
                              }
                            }
                          }}
                          placeholder="Ej. 1020.00"
                          className="flex-1 text-xs font-mono tabular-nums font-bold px-2.5 py-1 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-[#0E1422] text-gray-900 dark:text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSelectRateMode('manual', parseFloat(manualInputVal))}
                          className="px-3 py-1 text-xs font-bold rounded-lg bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-xs transition"
                        >
                          Aplicar
                        </button>
                      </div>
                    </div>

                    {/* Footer con Brecha Cambiaria */}
                    <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-gray-400 dark:text-slate-400 px-1">
                      <span>
                        Brecha P2P vs BCV:{' '}
                        <b className="font-mono tabular-nums text-amber-500">
                          {bcvOfficialRate > 0
                            ? (() => {
                                const diffPct = ((binanceRate - bcvOfficialRate) / bcvOfficialRate) * 100;
                                return `${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}%`;
                              })()
                            : '—'}
                        </b>
                      </span>
                      <span>{rateMode === 'binance' ? (binanceLastUpdated || 'P2P Binance') : (bcvLastUpdated || 'BCV Oficial')}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveCategoryTab('Stock Crítico');
                setActiveModule('inventory');
              }}
              className="btn-icon relative"
              title="Ver Alertas de Stock Bajo Mayorista"
            >
              <Bell className="w-4 h-4 text-gray-600 dark:text-slate-300" />
              {products.some(p => p.isWholesale && (p.wholesaleStock ?? p.stock) <= p.minStock) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF5C1B] rounded-full animate-pulse" />
              )}
            </button>
          </div>
        </header>
  );
};

export default TopHeader;
