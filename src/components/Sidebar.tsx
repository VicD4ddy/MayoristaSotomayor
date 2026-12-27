import React from 'react';
import {
  BarChart3,
  FileText,
  History,
  LogOut,
  Moon,
  Package,
  Palette,
  Plus,
  Store,
  Sun,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { ModuleId, ThemeConfig, ThemeId } from '../types';
import { SYSTEM_THEMES } from '../lib/themes';

export interface SidebarProps {
  activeModule: ModuleId;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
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
  authUsername: string;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  mobileSidebarOpen,
  setMobileSidebarOpen,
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
  authUsername,
  onLogout,
}) => {
  const navigate = (mod: ModuleId) => {
    setActiveModule(mod);
    setMobileSidebarOpen(false);
  };

  const navItemClass = (isActive: boolean) =>
    `group w-full h-9 rounded-lg flex items-center transition-all duration-150 active:scale-[0.99] cursor-pointer px-3 justify-between border ${
      isActive
        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white border-slate-200/80 dark:border-[#28354D] font-semibold'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#161F33]/60 hover:text-slate-900 dark:hover:text-white border-transparent'
    }`;

  const iconClass = (isActive: boolean) =>
    `w-[18px] h-[18px] shrink-0 transition-colors ${
      isActive ? 'text-[#FF5C1B]' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
    }`;

  return (
    <>
      {/* Backdrop móvil (< 1024px) */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] z-30 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Spacer fijo únicamente en escritorio (>= 1024px) */}
      <div className="hidden lg:block w-64 shrink-0 relative z-30" />

      <aside
        id="sidebar"
        className={`fixed top-0 bottom-0 left-0 w-64 px-3 bg-white dark:bg-[#0E1422] border-r border-slate-200 dark:border-[#1E293B] flex flex-col justify-between py-4 z-40 transition-transform duration-200 lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-3.5 w-full overflow-y-auto">
          {/* Logo Oficial + botón cerrar en móvil */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate('inventory')}
              className={`flex-1 flex items-center justify-center cursor-pointer group py-2 px-3 rounded-lg transition ${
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
            </button>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden btn-icon shrink-0"
              title="Cerrar menú"
              aria-label="Cerrar menú"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Botón Principal de Acción Rápida: Nueva Factura */}
          <button
            type="button"
            onClick={() => navigate('invoicing')}
            title="Iniciar Nueva Factura"
            className="btn-primary w-full justify-start px-3"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Nueva Factura</span>
          </button>

          {/* Navegación Principal */}
          <nav className="flex flex-col gap-1.5 w-full mt-1">
            {/* Inventario */}
            <button
              type="button"
              onClick={() => navigate('inventory')}
              title="Inventario Mayorista"
              className={navItemClass(activeModule === 'inventory')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Package className={iconClass(activeModule === 'inventory')} />
                <span className="text-[13px] truncate">Inventario y Stock</span>
              </div>
              <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 font-semibold">
                {productsCount.toLocaleString()}
              </span>
            </button>

            {/* Facturación */}
            <button
              type="button"
              onClick={() => navigate('invoicing')}
              title="Facturación Mayorista"
              className={navItemClass(activeModule === 'invoicing')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className={iconClass(activeModule === 'invoicing')} />
                <span className="text-[13px] truncate">Facturación Mayorista</span>
              </div>
              {invoiceCartCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-semibold">
                  {invoiceCartCount}
                </span>
              )}
            </button>

            {/* Historial de Facturas */}
            <button
              type="button"
              onClick={() => navigate('invoices_history')}
              title="Historial de Facturas Emitidas"
              className={navItemClass(activeModule === 'invoices_history')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <History className={iconClass(activeModule === 'invoices_history')} />
                <span className="text-[13px] truncate">Historial de Facturas</span>
              </div>
              {invoicesCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 font-semibold">
                  {invoicesCount}
                </span>
              )}
            </button>

            {/* Recepción de Lotes */}
            <button
              type="button"
              onClick={() => navigate('receiving')}
              title="Recepción de Mercancía / Lotes"
              className={navItemClass(activeModule === 'receiving')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Truck className={iconClass(activeModule === 'receiving')} />
                <span className="text-[13px] truncate">Recepción de Lotes</span>
              </div>
            </button>

            {/* Cuentas por Cobrar */}
            <button
              type="button"
              onClick={() => navigate('cxc')}
              title="Cuentas por Cobrar (CxC)"
              className={navItemClass(activeModule === 'cxc')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Wallet className={iconClass(activeModule === 'cxc')} />
                <span className="text-[13px] truncate">Cuentas por Cobrar</span>
              </div>
              {pendingInvoicesCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 font-semibold">
                  {pendingInvoicesCount} pend.
                </span>
              )}
            </button>

            {/* Comisiones */}
            <button
              type="button"
              onClick={() => navigate('commissions')}
              title="Comisiones de Vendedores"
              className={navItemClass(activeModule === 'commissions')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Users className={iconClass(activeModule === 'commissions')} />
                <span className="text-[13px] truncate">Comisiones Vendedores</span>
              </div>
            </button>

            {/* Estadísticas y Analítica */}
            <button
              type="button"
              onClick={() => navigate('analytics')}
              title="Estadísticas y Analítica BI"
              className={navItemClass(activeModule === 'analytics')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BarChart3 className={iconClass(activeModule === 'analytics')} />
                <span className="text-[13px] truncate">Estadísticas y Analítica</span>
              </div>
            </button>

            {/* Cartera de Clientes */}
            <button
              type="button"
              onClick={() => navigate('clients')}
              title="Cartera de Clientes y Aliados"
              className={navItemClass(activeModule === 'clients')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Store className={iconClass(activeModule === 'clients')} />
                <span className="text-[13px] truncate">Cartera de Clientes</span>
              </div>
              <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 font-semibold">
                {clientsCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Opciones Inferiores */}
        <div className="flex flex-col gap-2 w-full pt-3 border-t border-slate-100 dark:border-[#1E293B]">
          {/* Botón para Abrir Selector de Temas */}
          <button
            type="button"
            onClick={() => setThemeModalOpen(true)}
            title={`Personalizar Tema (${SYSTEM_THEMES.length} temas disponibles)`}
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
                {SYSTEM_THEMES.length}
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
                setCurrentThemeId('accountant-green');
                showToast('Cambiado a Modo Claro (Accountant Ledger Green)');
              } else {
                setCurrentThemeId('deep-cobalt');
                showToast('Cambiado a Modo Oscuro (Deep Cobalt)');
              }
            }}
            title={isDarkMode ? 'Cambiar a Modo Claro (Accountant Ledger Green)' : 'Cambiar a Modo Oscuro (Deep Cobalt)'}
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

          {/* Tarjeta de Sesión Activa y Cierre de Sesión */}
          <div className="h-10 rounded-lg px-2.5 flex items-center justify-between gap-2 bg-slate-50/90 dark:bg-[#161F33] border border-slate-200 dark:border-[#28354D]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative shrink-0">
                <UserCheck className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#161F33]" />
              </div>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {authUsername}
              </span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Salir</span>
            </button>
          </div>

          <div className="flex items-center justify-between px-1 pt-0.5 text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
            <span>J-07590371-4</span>
            <span>Valencia, VE</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
