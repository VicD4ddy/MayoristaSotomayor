import React, { useDeferredValue, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Copy,
  Download,
  FileText,
  History,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Invoice, ModuleId, Seller } from '../types';
import {
  buildInvoiceWhatsAppText,
  formatInvoiceDisplayNumber,
  getDocumentTitle,
  getTodayLocalDateStr,
  isInvoiceOverdue,
  isQuoteInvoice,
  normalizeSearchText,
  sendWhatsApp,
} from '../lib/formatters';
import { WhatsAppIcon } from '../components/BrandIcons';

export interface InvoicesHistoryModuleProps {
  invoices: Invoice[];
  sellers: Seller[];
  bcvRate: number;
  activeRateLabel: string;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setPreviewInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
  onDeleteInvoice: (invoice: Invoice, restoreStock: boolean) => Promise<void>;
  onDuplicateInvoice: (invoice: Invoice) => void;
  showToast: (msg: string) => void;
}

const InvoicesHistoryModule: React.FC<InvoicesHistoryModuleProps> = ({
  invoices,
  sellers,
  bcvRate,
  activeRateLabel,
  setActiveModule,
  setPreviewInvoice,
  onDeleteInvoice,
  onDuplicateInvoice,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<'Todas' | 'Cobrada' | 'Pendiente' | 'Parcial' | 'Vencida'>('Todas');
  const [docTypeFilter, setDocTypeFilter] = useState<'Todos' | 'Nota De Entrega' | 'Cotización' | 'Factura'>('Todos');
  const [sellerFilter, setSellerFilter] = useState<string>('Todos');
  const [conditionFilter, setConditionFilter] = useState<'Todas' | 'Contado' | 'Crédito'>('Todas');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'id' | 'client' | 'total'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Estado del modal de confirmación para anular/eliminar factura
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
  const [restoreStockOnDelete, setRestoreStockOnDelete] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSort = (key: 'date' | 'id' | 'client' | 'total') => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'client' || key === 'id' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (key: 'date' | 'id' | 'client' | 'total') => {
    if (sortBy !== key) return <ArrowUpDown className="w-3 h-3 text-slate-400" />;
    return sortDir === 'asc'
      ? <ArrowUp className="w-3 h-3 text-[#FF5C1B]" />
      : <ArrowDown className="w-3 h-3 text-[#FF5C1B]" />;
  };

  const filteredInvoices = useMemo(() => {
    const q = normalizeSearchText(deferredSearch.trim());
    const todayStr = getTodayLocalDateStr();
    const dir = sortDir === 'asc' ? 1 : -1;

    return [...invoices]
      .filter((inv) => {
        const effectiveStatus = isInvoiceOverdue(inv, todayStr) ? 'Vencida' : inv.status;
        if (statusFilter !== 'Todas' && effectiveStatus !== statusFilter) {
          return false;
        }

        if (docTypeFilter !== 'Todos' && getDocumentTitle(inv.documentType) !== docTypeFilter) {
          return false;
        }

        if (sellerFilter !== 'Todos' && inv.sellerId !== sellerFilter) {
          return false;
        }

        if (conditionFilter !== 'Todas') {
          const condNorm = normalizeSearchText(inv.paymentCondition);
          const isCredit = condNorm.includes('credit') || condNorm.includes('dias');
          if (conditionFilter === 'Crédito' && !isCredit) return false;
          if (conditionFilter === 'Contado' && isCredit) return false;
        }

        if (dateFrom && inv.date < dateFrom) {
          return false;
        }

        if (dateTo && inv.date > dateTo) {
          return false;
        }

        if (!q) return true;

        const displayNum = formatInvoiceDisplayNumber(inv.id);
        const docTitle = getDocumentTitle(inv.documentType);
        const matchHeader =
          normalizeSearchText(inv.id).includes(q) ||
          normalizeSearchText(displayNum).includes(q) ||
          normalizeSearchText(inv.clientName).includes(q) ||
          normalizeSearchText(inv.clientRif).includes(q) ||
          normalizeSearchText(inv.sellerName).includes(q) ||
          normalizeSearchText(inv.paymentCondition).includes(q) ||
          normalizeSearchText(docTitle).includes(q);

        if (matchHeader) return true;

        if (inv.lines && inv.lines.length > 0) {
          return inv.lines.some(
            (l) =>
              normalizeSearchText(l.sku).includes(q) ||
              normalizeSearchText(l.name).includes(q)
          );
        }

        return false;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'id':
            return dir * formatInvoiceDisplayNumber(a.id).localeCompare(formatInvoiceDisplayNumber(b.id), 'es', { numeric: true });
          case 'client':
            return dir * (a.clientName || '').localeCompare(b.clientName || '', 'es', { sensitivity: 'base' });
          case 'total':
            return dir * ((a.totalUsd || 0) - (b.totalUsd || 0));
          case 'date':
          default: {
            const dateCmp = (a.date || '').localeCompare(b.date || '');
            if (dateCmp !== 0) return dir * dateCmp;
            return dir * formatInvoiceDisplayNumber(a.id).localeCompare(formatInvoiceDisplayNumber(b.id), 'es', { numeric: true });
          }
        }
      });
  }, [invoices, deferredSearch, statusFilter, docTypeFilter, sellerFilter, conditionFilter, dateFrom, dateTo, sortBy, sortDir]);

  const kpis = useMemo(() => {
    let totalUsd = 0;
    let totalCollectedUsd = 0;
    let totalPendingUsd = 0;
    let totalUnits = 0;

    for (const inv of filteredInvoices) {
      const total = inv.totalUsd || 0;
      const isQuote = isQuoteInvoice(inv);
      const pending = isQuote
        ? 0
        : inv.balancePendingUsd !== undefined
        ? inv.balancePendingUsd
        : inv.status === 'Cobrada'
        ? 0
        : total;
      const paid = isQuote
        ? 0
        : inv.amountPaidUsd !== undefined
        ? inv.amountPaidUsd
        : Math.max(0, total - pending);

      totalUsd += total;
      totalCollectedUsd += paid;
      totalPendingUsd += pending;
      totalUnits += inv.itemsCount || (inv.lines ? inv.lines.reduce((s, l) => s + l.qty, 0) : 0);
    }

    return { totalUsd, totalCollectedUsd, totalPendingUsd, totalUnits };
  }, [filteredInvoices]);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'Todas' ||
    docTypeFilter !== 'Todos' ||
    sellerFilter !== 'Todos' ||
    conditionFilter !== 'Todas' ||
    dateFrom !== '' ||
    dateTo !== '';

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('Todas');
    setDocTypeFilter('Todos');
    setSellerFilter('Todos');
    setConditionFilter('Todas');
    setDateFrom('');
    setDateTo('');
  };

  const handleExportCsv = () => {
    if (filteredInvoices.length === 0) {
      showToast('No hay facturas para exportar con los filtros actuales');
      return;
    }

    const headers = [
      'N° Documento',
      'Fecha',
      'Vencimiento',
      'Tipo',
      'Cliente',
      'RIF',
      'Vendedor',
      'Condición',
      'Ítems',
      'Subtotal USD',
      'Descuento USD',
      'IVA USD',
      'Total USD',
      'Total Bs',
      'Pagado USD',
      'Saldo Pendiente USD',
      'Estado',
      'Comisión USD',
    ];

    const escapeCsv = (val: string | number | undefined) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredInvoices.map((inv) => {
      const total = inv.totalUsd || 0;
      const pending =
        inv.balancePendingUsd !== undefined
          ? inv.balancePendingUsd
          : inv.status === 'Cobrada'
          ? 0
          : total;
      const paid =
        inv.amountPaidUsd !== undefined
          ? inv.amountPaidUsd
          : Math.max(0, total - pending);

      return [
        escapeCsv(formatInvoiceDisplayNumber(inv.id)),
        escapeCsv(inv.date),
        escapeCsv(inv.dueDate || inv.date),
        escapeCsv(getDocumentTitle(inv.documentType)),
        escapeCsv(inv.clientName),
        escapeCsv(inv.clientRif),
        escapeCsv(inv.sellerName),
        escapeCsv(inv.paymentCondition),
        inv.itemsCount || 0,
        (inv.subtotalUsd || 0).toFixed(2),
        (inv.discountUsd || 0).toFixed(2),
        (inv.taxUsd || 0).toFixed(2),
        total.toFixed(2),
        (total * bcvRate).toFixed(2),
        paid.toFixed(2),
        pending.toFixed(2),
        escapeCsv(inv.status),
        (inv.commissionUsd || 0).toFixed(2),
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Historial_Facturas_Sotomayor_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exportadas ${filteredInvoices.length} facturas a CSV`);
  };

  const handleConfirmDelete = async () => {
    if (!invoiceToDelete) return;
    setIsDeleting(true);
    try {
      const canRestore = Boolean(invoiceToDelete.lines && invoiceToDelete.lines.length > 0);
      await onDeleteInvoice(invoiceToDelete, canRestore && restoreStockOnDelete);
      setInvoiceToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
      {/* Cabecera Limpia */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Historial de Facturas Emitidas
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Consulta, filtra, reimprime, envía por WhatsApp o anula cualquier factura, nota de entrega o cotización emitida.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-secondary"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('invoicing')}
            className="btn-primary"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Factura</span>
          </button>
        </div>
      </div>

      {/* KPIs Compactos Dinámicos sobre el Resultado Filtrado */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] shadow-2xs">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
            Documentos Filtrados
          </span>
          <div className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white mt-1">
            {filteredInvoices.length.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums font-semibold">{kpis.totalUnits.toLocaleString()}</span> unidades totales
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] shadow-2xs">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
            Total Facturado ($)
          </span>
          <div className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white mt-1">
            ${kpis.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Bs. {(kpis.totalUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] shadow-2xs">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
            Total Cobrado ($)
          </span>
          <div className="font-mono tabular-nums text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            ${kpis.totalCollectedUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Ingresos efectivos
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] shadow-2xs">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
            Saldo Pendiente ($)
          </span>
          <div className="font-mono tabular-nums text-xl font-bold text-amber-700 dark:text-amber-400 mt-1">
            ${kpis.totalPendingUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Por cobrar en créditos
          </span>
        </div>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-3.5 mb-4 shadow-2xs flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            data-module-search="true"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por N° doc, cliente, RIF, vendedor o SKU..."
            className="w-full h-9 pl-9 pr-9 rounded-lg border border-slate-200 dark:border-[#28354D] bg-slate-50/70 dark:bg-[#161F33] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#FF5C1B] focus:bg-white dark:focus:bg-[#161F33] transition"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              title="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#28354D] rounded pointer-events-none">
              /
            </kbd>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
          aria-label="Filtrar por estado"
        >
          <option value="Todas">Estado: Todos</option>
          <option value="Cobrada">Cobrada</option>
          <option value="Pendiente">Pendiente</option>
          <option value="Parcial">Parcial</option>
          <option value="Vencida">Vencida</option>
        </select>

        <select
          value={docTypeFilter}
          onChange={(e) => setDocTypeFilter(e.target.value as typeof docTypeFilter)}
          className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
          aria-label="Filtrar por tipo de documento"
        >
          <option value="Todos">Tipo: Todos</option>
          <option value="Nota De Entrega">Nota de Entrega</option>
          <option value="Cotización">Cotización</option>
          <option value="Factura">Factura</option>
        </select>

        <select
          value={sellerFilter}
          onChange={(e) => setSellerFilter(e.target.value)}
          className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B] cursor-pointer max-w-[180px]"
          aria-label="Filtrar por vendedor"
        >
          <option value="Todos">Vendedor: Todos</option>
          {sellers
            .filter((s) => !s.isDeleted)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>

        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value as typeof conditionFilter)}
          className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
          aria-label="Filtrar por condición de pago"
        >
          <option value="Todas">Condición: Todas</option>
          <option value="Contado">Contado</option>
          <option value="Crédito">Crédito</option>
        </select>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-9 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
            title="Fecha desde"
          />
          <span>–</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-9 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
            title="Fecha hasta"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-secondary h-9 px-2.5 text-xs"
          >
            <X className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        )}

        {dateFrom && dateTo && dateFrom > dateTo && (
          <p className="w-full text-[11px] text-amber-600 dark:text-amber-400 font-medium">
            La fecha "desde" es posterior a la fecha "hasta". Ajusta el rango para ver resultados.
          </p>
        )}
      </div>

      {/* Tabla Completa de Facturas Emitidas */}
      <div className="border border-slate-200 dark:border-[#1E293B] rounded-2xl bg-white dark:bg-[#0E1422] shadow-sm overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#12192B] border-b border-slate-200 dark:border-[#1E293B] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 pl-4 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('id')}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                  >
                    <span>N° Doc.</span>
                    {renderSortIcon('id')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('date')}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                  >
                    <span>Fecha</span>
                    {renderSortIcon('date')}
                  </button>
                </th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('client')}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                  >
                    <span>Cliente Mayorista</span>
                    {renderSortIcon('client')}
                  </button>
                </th>
                <th className="py-3 px-3">Vendedor</th>
                <th className="py-3 px-3">Condición</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('total')}
                    className="ml-auto flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer transition"
                  >
                    <span>Total ($)</span>
                    {renderSortIcon('total')}
                  </button>
                </th>
                <th className="py-3 px-3 text-center">Estado</th>
                <th className="py-3 pl-2 pr-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1A2338]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400 dark:text-slate-500">
                    <History className="w-9 h-9 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">
                      {invoices.length === 0
                        ? 'Aún no hay facturas emitidas'
                        : 'No se encontraron documentos con estos filtros'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {invoices.length === 0
                        ? 'Emite tu primera factura o nota de entrega desde el módulo de Facturación.'
                        : 'Prueba ajustando el texto de búsqueda, el tipo o el rango de fechas.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const docTitle = getDocumentTitle(inv.documentType);
                  const isQuote = isQuoteInvoice(inv);
                  const pending = isQuote
                    ? 0
                    : inv.balancePendingUsd !== undefined
                    ? inv.balancePendingUsd
                    : inv.status === 'Cobrada'
                    ? 0
                    : inv.totalUsd;
                  const displayStatus = isQuote
                    ? 'Cotización'
                    : isInvoiceOverdue(inv)
                    ? 'Vencida'
                    : inv.status;
                  const statusBadgeClass = isQuote
                    ? 'soft-badge-neutral'
                    : displayStatus === 'Cobrada'
                    ? 'soft-badge-emerald'
                    : displayStatus === 'Vencida'
                    ? 'soft-badge-rose'
                    : 'soft-badge-amber';

                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#161F33]/60 transition"
                    >
                      <td className="py-3 pl-4 pr-3 whitespace-nowrap">
                        <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                          {formatInvoiceDisplayNumber(inv.id)}
                        </span>
                        <div className="text-[10px] font-mono tabular-nums text-slate-400">
                          {inv.itemsCount || (inv.lines?.reduce((s, l) => s + l.qty, 0) ?? 0)} unds.
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
                          {inv.date}
                        </div>
                        {inv.dueDate && inv.dueDate !== inv.date && (
                          <div className="text-[10px] font-mono tabular-nums text-slate-400">
                            Vence: {inv.dueDate}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`rounded-md ${
                            docTitle === 'Factura'
                              ? 'soft-badge-blue'
                              : docTitle === 'Cotización'
                              ? 'soft-badge-amber'
                              : 'soft-badge-neutral'
                          }`}
                        >
                          <FileText className="w-3 h-3 shrink-0" />
                          <span>{docTitle}</span>
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white max-w-[240px] truncate" title={inv.clientName}>
                          {inv.clientName}
                        </div>
                        <div className="text-[10.5px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {inv.clientRif}
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-slate-700 dark:text-slate-200 font-medium max-w-[160px] truncate" title={inv.sellerName}>
                          {inv.sellerName || '—'}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-400">
                          Com: {inv.commissionRate ?? 0}% (${(inv.commissionUsd || 0).toFixed(2)})
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {inv.paymentCondition}
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-mono tabular-nums font-semibold text-[13px] text-slate-900 dark:text-white">
                          ${(inv.totalUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10.5px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          Bs. {((inv.totalUsd || 0) * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className={statusBadgeClass}>{displayStatus}</span>
                        {pending > 0.009 && inv.status === 'Parcial' && (
                          <div className="text-[10px] font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-0.5">
                            Debe ${pending.toFixed(2)}
                          </div>
                        )}
                      </td>

                      <td className="py-3 pl-2 pr-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onDuplicateInvoice(inv)}
                            className="btn-icon hover:text-[#FF5C1B]"
                            title={
                              isQuote
                                ? 'Convertir cotización a Factura / Nota de Entrega'
                                : 'Duplicar documento en Facturación'
                            }
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewInvoice(inv)}
                            className="btn-icon"
                            title="Ver vista previa / Imprimir PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const text = buildInvoiceWhatsAppText(
                                inv,
                                bcvRate,
                                (inv.documentType || '').toLowerCase().includes('cotiz'),
                                activeRateLabel
                              );
                              sendWhatsApp(text, inv.clientPhone);
                              showToast(`Documento ${formatInvoiceDisplayNumber(inv.id)} abierto en WhatsApp`);
                            }}
                            className="btn-icon hover:text-emerald-600 dark:hover:text-emerald-400"
                            title="Enviar documento por WhatsApp"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setRestoreStockOnDelete(Boolean(inv.lines && inv.lines.length > 0));
                              setInvoiceToDelete(inv);
                            }}
                            className="btn-icon hover:text-rose-600 dark:hover:text-rose-400"
                            title="Eliminar / Anular factura"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pie informativo */}
        {filteredInvoices.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 border-t border-slate-200 dark:border-[#1E293B] bg-slate-50/70 dark:bg-[#12192B] text-xs text-slate-500 dark:text-slate-400">
            <span>
              Mostrando{' '}
              <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {filteredInvoices.length}
              </strong>{' '}
              de{' '}
              <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {invoices.length}
              </strong>{' '}
              documentos emitidos
            </span>
            <span className="font-mono tabular-nums text-[11px]">
              {activeRateLabel}: Bs. {bcvRate.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Modal de Confirmación de Anulación / Eliminación */}
      {invoiceToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Anular Factura #{formatInvoiceDisplayNumber(invoiceToDelete.id)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Estás por eliminar el documento de{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{invoiceToDelete.clientName}</strong>{' '}
                  por{' '}
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                    ${(invoiceToDelete.totalUsd || 0).toFixed(2)} USD
                  </strong>
                  . Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            {!isQuoteInvoice(invoiceToDelete) && invoiceToDelete.lines && invoiceToDelete.lines.length > 0 && (
              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-[#161F33] border border-slate-200 dark:border-[#28354D] cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={restoreStockOnDelete}
                  onChange={(e) => setRestoreStockOnDelete(e.target.checked)}
                  className="mt-0.5 rounded accent-rose-600 cursor-pointer"
                />
                <span className="text-slate-700 dark:text-slate-200 leading-snug">
                  <strong>Devolver las unidades facturadas al inventario mayorista</strong>{' '}
                  <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    ({invoiceToDelete.lines.reduce((s, l) => s + l.qty, 0)} unds. en {invoiceToDelete.lines.length} ítems)
                  </span>
                </span>
              </label>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1E293B]">
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                disabled={isDeleting}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Anulando...' : 'Confirmar Anulación'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default InvoicesHistoryModule;
