import React from 'react';
import UseAnimations from 'react-useanimations';
import packageAnimation from 'react-useanimations/lib/package';
import fileTextAnimation from 'react-useanimations/lib/fileText';
import truckAnimation from 'react-useanimations/lib/truck';
import usersAnimation from 'react-useanimations/lib/users';
import shoppingBagAnimation from 'react-useanimations/lib/shoppingBag';
import clipboardAnimation from 'react-useanimations/lib/clipboard';
import activityAnimation from 'react-useanimations/lib/activity';
import { History, Moon, Palette, Plus, Sun } from 'lucide-react';
import type { ModuleId, ThemeConfig, ThemeId } from '../types';

export interface SidebarProps {
  activeModule: ModuleId;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  isDarkMode: boolean;
  activeTheme: ThemeConfig;
  setThemeModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setCurrentThemeId: React.Dispatch<React.SetStateAction<ThemeId>>;
  showToast: (msg: string) => void;
  productsCount: number;
  invoiceCartCount: number;
  invoicesCount: number;
  pendingInvoicesCount: number;
  clientsCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  isDarkMode,
  activeTheme,
  setThemeModalOpen,
  setCurrentThemeId,
  showToast,
  productsCount,
  invoiceCartCount,
  invoicesCount,
  pendingInvoicesCount,
  clientsCount,
}) => {
  return (
      <div className="w-64 shrink-0 relative z-30">
        <aside
          id="sidebar"
          className="fixed top-0 bottom-0 left-0 w-64 px-3 bg-white dark:bg-[#0E1422] border-r border-slate-200 dark:border-[#1E293B] flex flex-col justify-between py-4 z-40 transition-colors"
        >
          <div className="flex flex-col gap-3.5 w-full">
            {/* Logo Oficial Repuestos Sotomayor Mayorista */}
            <div
              onClick={() => setActiveModule('inventory')}
              className={`flex items-center justify-center cursor-pointer group py-2 px-3 rounded-lg transition ${
                isDarkMode
                  ? 'bg-[#F8FAFC] border border-slate-200/80 shadow-xs hover:bg-white'
                  : 'hover:bg-slate-50'
              }`}
              title="Repuestos Sotomayor, C.A. - Ir a Inventario"
            >
              <img
                src="/SOTOMAYORmayoristasinfondo.png"
                alt="Repuestos Sotomayor Mayorista"
                className="h-14 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>

            {/* Botón Principal de Acción Rápida: Nueva Factura */}
            <button
              type="button"
              onClick={() => setActiveModule('invoicing')}
              title="Iniciar Nueva Factura"
              className="btn-primary w-full justify-start px-3"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">Nueva Factura</span>
            </button>

            {/* Iconos de Navegación Animados */}
            <nav className="flex flex-col gap-1.5 w-full mt-1">
              {/* Inventario */}
              <UseAnimations
                animation={packageAnimation}
                size={22}
                strokeColor={activeModule === 'inventory' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('inventory');
                    }}
                    title="Inventario Mayorista"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-between border ${
                      activeModule === 'inventory'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 flex items-center justify-center">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Inventario y Stock
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-[#1E293B] text-slate-700 dark:text-slate-300">
                      {productsCount.toLocaleString()}
                    </span>
                  </button>
                )}
              />

              {/* Facturación */}
              <UseAnimations
                animation={fileTextAnimation}
                size={22}
                strokeColor={activeModule === 'invoicing' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('invoicing');
                    }}
                    title="Emitir Facturas / Notas Mayoristas"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] relative cursor-pointer px-3 justify-between border ${
                      activeModule === 'invoicing'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 relative flex items-center justify-center transition-transform duration-200 ">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Facturación Mayorista
                      </span>
                    </div>
                    {invoiceCartCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-[#FF5C1B]">
                        {invoiceCartCount} ítems
                      </span>
                    )}
                  </button>
                )}
              />

              {/* Historial de Facturas Emitidas */}
              <button
                type="button"
                onClick={() => setActiveModule('invoices_history')}
                title="Historial de Facturas Emitidas"
                className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-between border ${
                  activeModule === 'invoices_history'
                    ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                    : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-[22px] shrink-0 flex items-center justify-center">
                    <History className="w-[18px] h-[18px]" />
                  </div>
                  <span className="text-xs truncate transition-colors">
                    Historial de Facturas
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-[#1E293B] text-slate-700 dark:text-slate-300">
                  {invoicesCount.toLocaleString()}
                </span>
              </button>

              {/* Recepción de Mercancía */}
              <UseAnimations
                animation={truckAnimation}
                size={22}
                strokeColor={activeModule === 'receiving' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('receiving');
                    }}
                    title="Ingreso de Mercancía / Compras"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-start border ${
                      activeModule === 'receiving'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 ">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Recepción de Lotes
                      </span>
                    </div>
                  </button>
                )}
              />

              {/* Cuentas por Cobrar (CxC) */}
              <UseAnimations
                animation={clipboardAnimation}
                size={22}
                strokeColor={activeModule === 'cxc' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('cxc');
                    }}
                    title="Cuentas por Cobrar & Abonos"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] relative cursor-pointer px-3 justify-between border ${
                      activeModule === 'cxc'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 relative flex items-center justify-center">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Cuentas por Cobrar
                      </span>
                    </div>
                    {pendingInvoicesCount > 0 && (
                      <span className="soft-badge-rose font-mono tabular-nums text-[10px] py-0.5 px-1.5">
                        {pendingInvoicesCount} pend.
                      </span>
                    )}
                  </button>
                )}
              />

              {/* Comisiones */}
              <UseAnimations
                animation={usersAnimation}
                size={22}
                strokeColor={activeModule === 'commissions' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('commissions');
                    }}
                    title="Comisiones de Vendedores"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-start border ${
                      activeModule === 'commissions'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 ">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Comisiones Vendedores
                      </span>
                    </div>
                  </button>
                )}
              />

              {/* Estadísticas y Analítica */}
              <UseAnimations
                animation={activityAnimation}
                size={22}
                strokeColor={activeModule === 'analytics' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('analytics');
                    }}
                    title="Estadísticas y Analítica de Negocio"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-start border ${
                      activeModule === 'analytics'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 ">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Estadísticas y Analítica
                      </span>
                    </div>
                  </button>
                )}
              />

              {/* Clientes */}
              <UseAnimations
                animation={shoppingBagAnimation}
                size={22}
                strokeColor={activeModule === 'clients' ? (isDarkMode ? '#FFFFFF' : '#111827') : (isDarkMode ? '#8B9BB4' : '#6B7280')}
                interaction="hover-replay"
                render={(eventProps, animationProps) => (
                  <button
                    {...eventProps}
                    onClick={(e) => {
                      eventProps.onClick?.(e);
                      setActiveModule('clients');
                    }}
                    title="Cartera de Clientes Mayoristas"
                    className={`group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-between border ${
                      activeModule === 'clients'
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
                        : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 flex items-center justify-center">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs truncate transition-colors">
                        Cartera de Clientes
                      </span>
                    </div>
                    <span className="soft-badge-blue font-mono tabular-nums text-[10px] py-0.5 px-1.5">
                      {clientsCount}
                    </span>
                  </button>
                )}
              />
            </nav>
          </div>

          {/* Iconos y Opciones Inferiores */}
          <div className="flex flex-col gap-2 w-full pt-3 border-t border-slate-100 dark:border-[#1E293B]">
            {/* Botón para Abrir Selector de 6 Temas */}
            <button
              type="button"
              onClick={() => setThemeModalOpen(true)}
              title="Personalizar Tema (6 temas disponibles)"
              className="group h-11 rounded-lg flex items-center transition-all duration-150 active:scale-[0.98] cursor-pointer w-full px-3 gap-2.5 justify-start bg-slate-50/90 dark:bg-[#161F33] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-[#28354D]"
            >
              <div className="shrink-0 flex items-center justify-center">
                <Palette className="w-4 h-4 text-[#FF5C1B]" />
              </div>
              <div className="flex items-center justify-between w-full min-w-0">
                <div className="flex flex-col text-left truncate">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    Temas del Sistema
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {activeTheme.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#28354D] text-slate-600 dark:text-slate-300">
                  6
                </span>
              </div>
            </button>

            {/* Interruptor Físico (Toggle Switch) de Modo Claro / Oscuro */}
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              onClick={() => {
                if (activeTheme.isDark) {
                  setCurrentThemeId('nordic-ice');
                  showToast('Cambiado a Modo Claro (Nordic Ice)');
                } else {
                  setCurrentThemeId('deep-cobalt');
                  showToast('Cambiado a Modo Oscuro (Deep Cobalt)');
                }
              }}
              title={isDarkMode ? 'Cambiar a Modo Claro (Nordic Ice)' : 'Cambiar a Modo Oscuro (Deep Cobalt)'}
              className="group h-9 rounded-lg flex items-center justify-between transition-all duration-150 cursor-pointer w-full px-3 gap-2.5 bg-slate-50/90 dark:bg-[#161F33] hover:bg-slate-100 dark:hover:bg-[#1E293B] border border-slate-200 dark:border-[#28354D]"
            >
              <div className="flex items-center gap-2 min-w-0">
                {isDarkMode ? (
                  <Moon className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 text-slate-600 shrink-0" />
                )}
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {isDarkMode ? 'Modo Oscuro' : 'Modo Claro'}
                </span>
              </div>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 ${
                  isDarkMode
                    ? 'bg-[#FF5C1B] border-transparent'
                    : 'bg-slate-300/80 border-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transform transition-transform duration-200 mt-[1px] ${
                    isDarkMode ? 'translate-x-[17px]' : 'translate-x-[1px]'
                  }`}
                />
              </span>
            </button>

            {/* Pie de Firma */}
            <div className="mt-1 pt-2 border-t border-slate-100 dark:border-[#1E293B] px-2 text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
              <span className="font-mono tabular-nums">J-07590371-4</span>
              <span>Valencia, VE</span>
            </div>
          </div>
        </aside>
      </div>

  );
};

export default React.memo(Sidebar);
