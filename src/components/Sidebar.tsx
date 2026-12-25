import React from 'react';
import UseAnimations from 'react-useanimations';
import packageAnimation from 'react-useanimations/lib/package';
import fileTextAnimation from 'react-useanimations/lib/fileText';
import truckAnimation from 'react-useanimations/lib/truck';
import usersAnimation from 'react-useanimations/lib/users';
import shoppingBagAnimation from 'react-useanimations/lib/shoppingBag';
import clipboardAnimation from 'react-useanimations/lib/clipboard';
import activityAnimation from 'react-useanimations/lib/activity';
import { Moon, Palette, Sun } from 'lucide-react';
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
  pendingInvoicesCount,
  clientsCount,
}) => {
  return (
      <div className="w-64 shrink-0 relative z-30">
        <aside
          className="fixed top-0 bottom-0 left-0 w-64 px-3 bg-white dark:bg-[#0E1422] border-r border-gray-200 dark:border-[#1E293B] flex flex-col justify-between py-4 z-40 transition-colors"
        >
          <div className="flex flex-col gap-4 w-full">
            {/* Logo Oficial Repuestos Sotomayor Mayorista */}
            <div
              onClick={() => setActiveModule('inventory')}
              className={`flex items-center justify-center cursor-pointer group py-2 px-3 rounded-xl transition ${
                isDarkMode
                  ? 'bg-[#F8FAFC] border border-slate-200/80 shadow-xs hover:bg-white'
                  : 'hover:bg-gray-50'
              }`}
              title="Repuestos Sotomayor, C.A. - Ir a Inventario"
            >
              <img
                src="/SOTOMAYORmayoristasinfondo.png"
                alt="Repuestos Sotomayor Mayorista"
                className="h-14 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>

            {/* Botón Naranja de Acción Rápida: Iniciar Nueva Factura */}
            <UseAnimations
              animation={fileTextAnimation}
              size={18}
              strokeColor="#FFFFFF"
              interaction="hover-replay"
              render={(eventProps, animationProps) => (
                <button
                  {...eventProps}
                  onClick={(e) => {
                    eventProps.onClick?.(e);
                    setActiveModule('invoicing');
                  }}
                  title="Iniciar Nueva Factura"
                  className="group h-10 rounded-xl bg-[#FF5C1B] hover:bg-[#ff4600] text-white flex items-center transition-all duration-200 shadow-md shadow-orange-500/20 transform active:scale-95 cursor-pointer w-full px-3 gap-2.5 justify-start"
                >
                  <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                    <span {...animationProps} />
                  </div>
                  <span className="text-xs font-bold whitespace-nowrap">
                    Nueva Factura
                  </span>
                </button>
              )}
            />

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
                    className={`group w-full h-10 rounded-xl flex items-center transition cursor-pointer px-3 justify-between ${
                      activeModule === 'inventory'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                        Inventario y Stock
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-200 dark:bg-[#1E293B] text-gray-700 dark:text-slate-300">
                      {productsCount}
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
                    className={`group w-full h-10 rounded-xl flex items-center transition relative cursor-pointer px-3 justify-between ${
                      activeModule === 'invoicing'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 relative flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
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
                    className={`group w-full h-10 rounded-xl flex items-center transition cursor-pointer px-3 justify-start ${
                      activeModule === 'receiving'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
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
                    className={`group w-full h-10 rounded-xl flex items-center transition relative cursor-pointer px-3 justify-between ${
                      activeModule === 'cxc'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 relative flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                        Cuentas por Cobrar
                      </span>
                    </div>
                    {pendingInvoicesCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400">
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
                    className={`group w-full h-10 rounded-xl flex items-center transition cursor-pointer px-3 justify-start ${
                      activeModule === 'commissions'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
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
                    className={`group w-full h-10 rounded-xl flex items-center transition cursor-pointer px-3 justify-start ${
                      activeModule === 'analytics'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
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
                    className={`group w-full h-10 rounded-xl flex items-center transition cursor-pointer px-3 justify-between ${
                      activeModule === 'clients'
                        ? 'bg-gray-100 dark:bg-[#161F33] text-gray-900 dark:text-white border border-transparent dark:border-[#28354D] font-bold shadow-2xs'
                        : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#161F33]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                        <span {...animationProps} />
                      </div>
                      <span className="text-xs font-semibold truncate group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                        Cartera de Clientes
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-[#1E293B] text-gray-600 dark:text-slate-300">
                      {clientsCount}
                    </span>
                  </button>
                )}
              />
            </nav>
          </div>

          {/* Iconos y Opciones Inferiores */}
          <div className="flex flex-col gap-2 w-full pt-3 border-t border-gray-100 dark:border-[#1E293B]">
            {/* Botón para Abrir Selector de 6 Temas */}
            <button
              onClick={() => setThemeModalOpen(true)}
              title="Personalizar Tema (6 temas disponibles)"
              className="group h-10 rounded-xl flex items-center transition cursor-pointer w-full px-3 gap-2.5 justify-start bg-gray-100 dark:bg-[#161F33] text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-[#1c2842] border border-gray-200 dark:border-[#28354D]"
            >
              <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                <Palette className="w-4 h-4 text-[#FF5C1B]" />
              </div>
              <div className="flex items-center justify-between w-full min-w-0">
                <div className="flex flex-col text-left truncate">
                  <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 truncate">
                    Temas del Sistema
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-slate-400 font-mono truncate">
                    {activeTheme.name}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-200 dark:bg-[#1E293B] text-gray-700 dark:text-[#FF5C1B]">
                  6
                </span>
              </div>
            </button>

            {/* Selector Rápido de Modo Oscuro / Modo Claro */}
            <button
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
              className={`group h-10 rounded-xl flex items-center transition cursor-pointer w-full px-3 gap-2.5 justify-start ${
                isDarkMode
                  ? 'bg-[#161F33] text-amber-400 border border-[#28354D] hover:bg-[#1c2842]'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
                {isDarkMode ? (
                  <Moon className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <div className="flex items-center justify-between w-full min-w-0">
                <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 truncate">
                  {isDarkMode ? 'Modo Oscuro' : 'Modo Claro'}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-200 dark:bg-[#1E293B] text-gray-700 dark:text-amber-400">
                  {isDarkMode ? 'ON' : 'OFF'}
                </span>
              </div>
            </button>

            {/* Pie de Firma */}
            <div className="mt-1 pt-2 border-t border-gray-100 dark:border-[#1E293B] px-2 text-[10px] text-gray-400 dark:text-slate-500 flex items-center justify-between">
              <span className="font-mono">J-07590371-4</span>
              <span>Valencia, VE</span>
            </div>
          </div>
        </aside>
      </div>

  );
};

export default React.memo(Sidebar);
