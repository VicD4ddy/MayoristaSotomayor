import React, { useDeferredValue, useMemo, useState } from 'react';
import {
  Download,
  FileText,
  History,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { Client, Invoice, ModuleId, Seller } from '../types';
import {
  downloadCsvFile,
  formatUsd,
  getInvoicePendingUsd,
  getTodayLocalDateStr,
  getValidClientPhone,
  isInvoiceOverdue,
  normalizeSearchText,
} from '../lib/formatters';

export interface ClientsModuleProps {
  clients: Client[];
  sellers: Seller[];
  invoices: Invoice[];
  handleRequestDeleteClient: (client: Client) => void;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setClientHistoryModal: React.Dispatch<React.SetStateAction<Client | null>>;
  onOpenNewClient: () => void;
  onEditClient: (client: Client) => void;
  setSelectedClientId: React.Dispatch<React.SetStateAction<string>>;
  showToast: (msg: string) => void;
}

const ClientsModule: React.FC<ClientsModuleProps> = ({
  clients,
  sellers,
  invoices,
  handleRequestDeleteClient,
  setActiveModule,
  setClientHistoryModal,
  onOpenNewClient,
  onEditClient,
  setSelectedClientId,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<'todos' | 'con_deuda' | 'vencidos' | 'solventes'>('todos');
  const [sellerFilter, setSellerFilter] = useState<string>('Todos');
  const [cityFilter, setCityFilter] = useState<string>('Todas');
  const [sortBy, setSortBy] = useState<'name_asc' | 'debt_desc' | 'invoices_desc' | 'billed_desc'>('name_asc');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const activeClients = useMemo(
    () => clients.filter((c) => !c.isDeleted),
    [clients]
  );

  const sellersMap = useMemo(() => {
    const map = new Map<string, Seller>();
    for (const s of sellers) map.set(s.id, s);
    return map;
  }, [sellers]);

  const citiesList = useMemo(() => {
    const cities = Array.from(
      new Set(activeClients.map((c) => (c.city || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
    return ['Todas', ...cities];
  }, [activeClients]);

  const clientRows = useMemo(() => {
    const todayStr = getTodayLocalDateStr();
    return activeClients.map((c) => {
      const cRifNorm = (c.rif || '').toLowerCase().trim();
      const cNameNorm = (c.name || '').toLowerCase().trim();

      const clientInvoices = invoices.filter((inv) => {
        if (inv.clientId && inv.clientId === c.id) return true;
        if (cRifNorm && (inv.clientRif || '').toLowerCase().trim() === cRifNorm) return true;
        if (cNameNorm && (inv.clientName || '').toLowerCase().trim() === cNameNorm) return true;
        return false;
      });

      let totalBilled = 0;
      let totalPending = 0;
      let hasOverdue = false;

      for (const inv of clientInvoices) {
        totalBilled += inv.totalUsd || 0;
        const pending = getInvoicePendingUsd(inv);
        totalPending += pending;
        if (!hasOverdue && isInvoiceOverdue(inv, todayStr)) {
          hasOverdue = true;
        }
      }

      const seller = c.sellerId ? sellersMap.get(c.sellerId) : undefined;
      const sellerName = seller?.name || (c.sellerId ? 'Asignado' : '');
      const validPhone = getValidClientPhone(c.phone);

      return {
        client: c,
        invoiceCount: clientInvoices.length,
        totalBilled,
        totalPending,
        hasOverdue,
        sellerName,
        validPhone,
      };
    });
  }, [activeClients, invoices, sellersMap]);

  const filteredClients = useMemo(() => {
    const q = normalizeSearchText(deferredSearch.trim());

    const list = clientRows.filter((row) => {
      const { client: c, totalPending, hasOverdue, sellerName, validPhone } = row;

      if (statusFilter === 'con_deuda' && totalPending <= 0.009) return false;
      if (statusFilter === 'vencidos' && !hasOverdue) return false;
      if (statusFilter === 'solventes' && totalPending > 0.009) return false;

      if (sellerFilter === 'SinAsesor' && c.sellerId) return false;
      if (sellerFilter !== 'Todos' && sellerFilter !== 'SinAsesor' && c.sellerId !== sellerFilter) return false;

      if (cityFilter !== 'Todas' && (c.city || '').trim() !== cityFilter) return false;

      if (!q) return true;

      return (
        normalizeSearchText(c.name).includes(q) ||
        normalizeSearchText(c.rif).includes(q) ||
        normalizeSearchText(c.city).includes(q) ||
        normalizeSearchText(validPhone).includes(q) ||
        normalizeSearchText(sellerName).includes(q)
      );
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'debt_desc':
          return b.totalPending - a.totalPending || a.client.name.localeCompare(b.client.name, 'es', { sensitivity: 'base' });
        case 'invoices_desc':
          return b.invoiceCount - a.invoiceCount || a.client.name.localeCompare(b.client.name, 'es', { sensitivity: 'base' });
        case 'billed_desc':
          return b.totalBilled - a.totalBilled || a.client.name.localeCompare(b.client.name, 'es', { sensitivity: 'base' });
        case 'name_asc':
        default:
          return a.client.name.localeCompare(b.client.name, 'es', { sensitivity: 'base' });
      }
    });

    return list;
  }, [clientRows, deferredSearch, statusFilter, sellerFilter, cityFilter, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'todos' ||
    sellerFilter !== 'Todos' ||
    cityFilter !== 'Todas' ||
    sortBy !== 'name_asc';

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('todos');
    setSellerFilter('Todos');
    setCityFilter('Todas');
    setSortBy('name_asc');
  };

  const handleExportClientsCsv = () => {
    if (filteredClients.length === 0) {
      showToast('No hay clientes para exportar con los filtros actuales');
      return;
    }
    const headers = [
      'Razón Social',
      'RIF',
      'Ciudad',
      'Teléfono',
      'Dirección',
      'Asesor Comercial',
      'Descuento (%)',
      'Límite Crédito (USD)',
      'Días Crédito',
      'Facturas Emitidas',
      'Total Facturado (USD)',
      'Saldo Pendiente (USD)',
      'Estado',
    ];
    const rows = filteredClients.map(({ client: c, invoiceCount, totalBilled, totalPending, hasOverdue, sellerName, validPhone }) => [
      c.name,
      c.rif,
      c.city || '',
      validPhone || 'Sin teléfono',
      c.address || '',
      sellerName || 'Sin asignar',
      c.discount ?? 0,
      (c.creditLimit ?? 0).toFixed(2),
      c.creditDays ?? 0,
      invoiceCount,
      totalBilled.toFixed(2),
      totalPending.toFixed(2),
      totalPending > 0.009 ? (hasOverdue ? 'Con vencidas' : 'Con deuda') : 'Solvente',
    ]);
    downloadCsvFile(`cartera_clientes_sotomayor_${getTodayLocalDateStr()}.csv`, headers, rows);
    showToast(`Se exportaron ${filteredClients.length} clientes a CSV exitosamente`);
  };

  return (
    <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Cartera de Clientes y Aliados Comerciales
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Talleres, distribuidores y casas de repuestos afiliadas a Repuestos Sotomayor, C.A.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeClients.length > 0 && (
            <button
              type="button"
              onClick={handleExportClientsCsv}
              className="btn-secondary"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewClient}
            className="btn-primary"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Cliente Mayorista</span>
          </button>
        </div>
      </div>

      {activeClients.length === 0 ? (
        <div className="bg-white dark:bg-[#0E1422] p-12 rounded-xl border border-dashed border-slate-300 dark:border-[#28354D] text-center max-w-lg mx-auto my-12 shadow-2xs">
          <div className="w-14 h-14 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF5C1B] flex items-center justify-center mx-auto mb-4 border border-orange-200 dark:border-orange-800/40">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
            Cartera de Clientes Lista y Limpia
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
            La base de datos en Supabase está preparada. Comienza registrando tu primer cliente o aliado comercial mayorista.
          </p>
          <button
            type="button"
            onClick={onOpenNewClient}
            className="btn-primary px-5 py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Primer Cliente Mayorista</span>
          </button>
        </div>
      ) : (
        <>
          {/* Barra de búsqueda, filtros, ordenamiento y selector de vista */}
          <div className="bg-white dark:bg-[#0E1422] p-3.5 rounded-xl border border-slate-200 dark:border-[#1E293B] shadow-2xs mb-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
              <div className="relative flex items-center w-full sm:w-72 lg:w-80">
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
                <input
                  data-module-search="true"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar cliente, RIF, ciudad, teléfono o asesor..."
                  aria-label="Buscar cliente"
                  className="w-full h-8 pl-8 pr-9 text-xs rounded-lg border border-slate-200 dark:border-[#28354D] bg-slate-50/70 dark:bg-[#161F33] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 hover:border-slate-300 dark:hover:border-slate-600 focus:border-[#FF5C1B] focus:bg-white dark:focus:bg-[#161F33] focus:outline-none transition"
                />
                <div className="absolute right-2 flex items-center">
                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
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

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="h-8 text-xs border border-slate-200 dark:border-[#28354D] rounded-lg px-2.5 bg-white dark:bg-[#161F33] text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                aria-label="Filtrar por estado de saldo"
              >
                <option value="todos">Estado: Todos</option>
                <option value="con_deuda">Con deuda</option>
                <option value="vencidos">Con vencidas</option>
                <option value="solventes">Solventes</option>
              </select>

              <select
                value={sellerFilter}
                onChange={(e) => setSellerFilter(e.target.value)}
                className="h-8 text-xs border border-slate-200 dark:border-[#28354D] rounded-lg px-2.5 bg-white dark:bg-[#161F33] text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:border-[#FF5C1B] cursor-pointer max-w-[190px]"
                aria-label="Filtrar por asesor"
              >
                <option value="Todos">Asesor: Todos</option>
                <option value="SinAsesor">Sin asesor asignado</option>
                {sellers
                  .filter((s) => !s.isDeleted)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>

              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="h-8 text-xs border border-slate-200 dark:border-[#28354D] rounded-lg px-2.5 bg-white dark:bg-[#161F33] text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:border-[#FF5C1B] cursor-pointer max-w-[170px]"
                aria-label="Filtrar por ciudad"
              >
                {citiesList.map((city) => (
                  <option key={city} value={city}>
                    {city === 'Todas' ? 'Ciudad: Todas' : city}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-8 text-xs border border-slate-200 dark:border-[#28354D] rounded-lg px-2.5 bg-white dark:bg-[#161F33] text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                aria-label="Ordenar clientes"
              >
                <option value="name_asc">Ordenar: Nombre A–Z</option>
                <option value="debt_desc">Ordenar: Mayor deuda</option>
                <option value="invoices_desc">Ordenar: Más facturas</option>
                <option value="billed_desc">Ordenar: Mayor facturación</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="btn-secondary h-8 px-2.5 text-xs"
                >
                  <X className="w-3 h-3" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Mostrando{' '}
                <b className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {filteredClients.length}
                </b>{' '}
                de{' '}
                <b className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {activeClients.length}
                </b>
              </span>

              <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-[#161F33] rounded-lg border border-slate-200 dark:border-[#28354D]">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  title="Vista en tarjetas"
                  aria-label="Vista en tarjetas"
                  className={`h-7 px-2.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                    viewMode === 'cards'
                      ? 'bg-white dark:bg-[#0E1422] text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tarjetas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  title="Vista en tabla compacta"
                  aria-label="Vista en tabla compacta"
                  className={`h-7 px-2.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                    viewMode === 'table'
                      ? 'bg-white dark:bg-[#0E1422] text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tabla</span>
                </button>
              </div>
            </div>
          </div>

          {filteredClients.length === 0 ? (
            <div className="bg-white dark:bg-[#0E1422] p-10 rounded-xl border border-slate-200 dark:border-[#1E293B] text-center shadow-2xs">
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">
                No se encontraron clientes con estos filtros
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                Prueba ajustando el texto de búsqueda, el estado, la ciudad o el asesor comercial.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn-secondary"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpiar filtros</span>
              </button>
            </div>
          ) : viewMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredClients.map(({ client: c, invoiceCount, totalPending, hasOverdue, sellerName, validPhone }) => (
                <div
                  key={c.id}
                  className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-slate-200 dark:border-[#1E293B] shadow-2xs hover:border-slate-300 dark:hover:border-[#28354D] transition flex flex-col justify-between gap-4 group"
                >
                  {/* Header de la tarjeta con nombre, datos y botón eliminar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate" title={c.name}>
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                        RIF: {c.rif} • {c.city}
                      </p>
                      {sellerName && (
                        <div className="mt-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#161F33] px-2 py-0.5 rounded-md border border-slate-200 dark:border-[#28354D]">
                            <span>Asesor:</span>
                            <b className="text-slate-800 dark:text-slate-200 font-bold">{sellerName}</b>
                          </span>
                        </div>
                      )}
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums mt-0.5">
                        {validPhone ? `Tel: ${validPhone}` : <span className="italic font-sans">Sin teléfono</span>}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditClient(c)}
                        title="Editar cliente"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#FF5C1B] hover:bg-orange-50 dark:hover:bg-orange-950/40 transition cursor-pointer shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestDeleteClient(c)}
                        title="Eliminar cliente"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Resumen de facturación del cliente y botones de acción */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-3 border-t border-slate-100 dark:border-[#1E293B]">
                    <div className="flex items-center gap-2">
                      <span className="soft-badge-blue font-mono tabular-nums">
                        {invoiceCount} {invoiceCount === 1 ? 'Factura' : 'Facturas'}
                      </span>
                      {totalPending > 0.009 ? (
                        <span className={hasOverdue ? 'soft-badge-rose font-mono tabular-nums' : 'soft-badge-amber font-mono tabular-nums'}>
                          {hasOverdue ? 'Vencida' : 'Deuda'}: ${formatUsd(totalPending)}
                        </span>
                      ) : (
                        <span className="soft-badge-emerald">Solvente</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setClientHistoryModal(c)}
                        className="btn-secondary h-8 px-3 text-xs"
                        title="Ver expediente e historial de facturas emitidas"
                      >
                        <History className="w-3.5 h-3.5 text-[#FF5C1B]" />
                        <span className="font-mono tabular-nums">Historial ({invoiceCount})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClientId(c.id);
                          setActiveModule('invoicing');
                        }}
                        className="btn-primary h-8 px-3 text-xs"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Facturar</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#0E1422] rounded-xl border border-slate-200 dark:border-[#1E293B] shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1E293B] bg-slate-50 dark:bg-[#12192B] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3 pl-4 pr-3">Cliente / RIF</th>
                      <th className="py-3 px-3">Ciudad / Teléfono</th>
                      <th className="py-3 px-3">Asesor</th>
                      <th className="py-3 px-3 text-center">Facturas</th>
                      <th className="py-3 px-3 text-right">Saldo Pendiente</th>
                      <th className="py-3 px-3 text-center">Estado</th>
                      <th className="py-3 pl-2 pr-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                    {filteredClients.map(({ client: c, invoiceCount, totalPending, hasOverdue, sellerName, validPhone }) => (
                      <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-[#161F33]/40 transition">
                        <td className="py-3 pl-4 pr-3">
                          <div className="font-semibold text-slate-900 dark:text-white max-w-[260px] truncate" title={c.name}>
                            {c.name}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {c.rif}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="text-slate-700 dark:text-slate-200">{c.city || '—'}</div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                            {validPhone || <span className="italic font-sans">Sin teléfono</span>}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {sellerName || <span className="text-slate-400 italic">Sin asignar</span>}
                        </td>
                        <td className="py-3 px-3 text-center font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                          {invoiceCount}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold">
                          <span className={totalPending > 0.009 ? (hasOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400') : 'text-slate-400 dark:text-slate-500'}>
                            ${formatUsd(totalPending)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {totalPending > 0.009 ? (
                            <span className={hasOverdue ? 'soft-badge-rose' : 'soft-badge-amber'}>
                              {hasOverdue ? 'Vencida' : 'Con deuda'}
                            </span>
                          ) : (
                            <span className="soft-badge-emerald">Solvente</span>
                          )}
                        </td>
                        <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditClient(c)}
                              className="btn-icon hover:text-[#FF5C1B]"
                              title="Editar cliente"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setClientHistoryModal(c)}
                              className="btn-icon"
                              title="Ver expediente e historial"
                            >
                              <History className="w-3.5 h-3.5 text-[#FF5C1B]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedClientId(c.id);
                                setActiveModule('invoicing');
                              }}
                              className="btn-primary h-7 px-2.5 text-[11px]"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Facturar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRequestDeleteClient(c)}
                              className="btn-icon text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                              title="Eliminar cliente"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default ClientsModule;
