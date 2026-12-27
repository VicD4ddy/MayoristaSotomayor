import React, { useDeferredValue, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Download, Pencil, Plus, Search, Trash2, TrendingUp, Users, X } from 'lucide-react';
import type { Invoice, Seller } from '../types';
import {
  downloadCsvFile,
  formatUsd,
  getInvoicePendingUsd,
  getTodayLocalDateStr,
  isInvoiceOverdue,
  isQuoteInvoice,
  normalizeSearchText,
} from '../lib/formatters';

export interface CommissionsModuleProps {
  sellers: Seller[];
  invoices: Invoice[];
  bcvRate: number;
  activeRateLabel: string;
  commissionFilterSeller: string;
  setCommissionFilterSeller: React.Dispatch<React.SetStateAction<string>>;
  commissionFilterStatus: string;
  setCommissionFilterStatus: React.Dispatch<React.SetStateAction<string>>;
  handleRequestDeleteSeller: (seller: Seller) => void;
  handleToggleSellerActive: (sellerId: string) => void;
  handleToggleCommissionPaid: (inv: Invoice) => void;
  onOpenNewSeller: () => void;
  onEditSeller: (seller: Seller) => void;
  setSellerSalesHistoryModal: React.Dispatch<React.SetStateAction<Seller | null>>;
  setSellerSalesSearch: React.Dispatch<React.SetStateAction<string>>;
  setSellerSalesStatusFilter: React.Dispatch<React.SetStateAction<'Todas' | 'PorPagar' | 'Pagada' | 'Credito'>>;
  showToast: (msg: string) => void;
}

const CommissionsModule: React.FC<CommissionsModuleProps> = ({
  sellers,
  invoices,
  bcvRate,
  activeRateLabel,
  commissionFilterSeller,
  setCommissionFilterSeller,
  commissionFilterStatus,
  setCommissionFilterStatus,
  handleRequestDeleteSeller,
  handleToggleSellerActive,
  handleToggleCommissionPaid,
  onOpenNewSeller,
  onEditSeller,
  setSellerSalesHistoryModal,
  setSellerSalesSearch,
  setSellerSalesStatusFilter,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [commissionPayoutFilter, setCommissionPayoutFilter] = useState<'Todas' | 'PorPagar' | 'Pagada'>('Todas');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredCommissionInvoices = useMemo(() => {
    const q = normalizeSearchText(deferredSearch.trim());
    return invoices
      .filter((inv) => {
        if (isQuoteInvoice(inv)) return false;
        if (commissionFilterSeller !== 'Todos' && inv.sellerId !== commissionFilterSeller) {
          return false;
        }

        const pending = getInvoicePendingUsd(inv);
        const isPaidInvoice = pending <= 0.009 || inv.status === 'Cobrada';
        if (commissionFilterStatus === 'Cobrada' && !isPaidInvoice) return false;
        if ((commissionFilterStatus === 'PorCobrar' || commissionFilterStatus === 'Pendiente') && isPaidInvoice) return false;
        if (commissionFilterStatus === 'Vencida' && !isInvoiceOverdue(inv)) return false;

        if (commissionPayoutFilter === 'Pagada' && !inv.commissionPaid) return false;
        if (commissionPayoutFilter === 'PorPagar' && inv.commissionPaid) return false;

        if (dateFrom && (inv.date || '') < dateFrom) return false;
        if (dateTo && (inv.date || '') > dateTo) return false;

        if (!q) return true;
        return (
          normalizeSearchText(inv.id).includes(q) ||
          normalizeSearchText(inv.clientName).includes(q) ||
          normalizeSearchText(inv.clientRif).includes(q) ||
          normalizeSearchText(inv.sellerName).includes(q)
        );
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id));
  }, [
    invoices,
    commissionFilterSeller,
    commissionFilterStatus,
    commissionPayoutFilter,
    dateFrom,
    dateTo,
    deferredSearch,
  ]);

  const activeSellers = useMemo(() => {
    const base = sellers.filter((s) => !s.isDeleted);
    const q = normalizeSearchText(deferredSearch.trim());
    if (!q) return base;
    const sellerIdsWithMatchedInvoices = new Set(filteredCommissionInvoices.map((inv) => inv.sellerId));
    return base.filter(
      (s) =>
        normalizeSearchText(s.name).includes(q) ||
        normalizeSearchText(s.zone).includes(q) ||
        normalizeSearchText(s.cedula).includes(q) ||
        sellerIdsWithMatchedInvoices.has(s.id)
    );
  }, [sellers, deferredSearch, filteredCommissionInvoices]);

  const hasActiveFilters =
    search.trim() !== '' ||
    commissionFilterSeller !== 'Todos' ||
    commissionFilterStatus !== 'Todas' ||
    commissionPayoutFilter !== 'Todas' ||
    dateFrom !== '' ||
    dateTo !== '';

  const handleClearFilters = () => {
    setSearch('');
    setCommissionFilterSeller('Todos');
    setCommissionFilterStatus('Todas');
    setCommissionPayoutFilter('Todas');
    setDateFrom('');
    setDateTo('');
  };

  const handleExportCommissionsCsv = () => {
    if (filteredCommissionInvoices.length === 0) {
      showToast('No hay comisiones para exportar con los filtros actuales');
      return;
    }

    const headers = [
      'Factura',
      'Fecha',
      'Cliente Mayorista',
      'RIF',
      'Vendedor',
      'Monto Venta (USD)',
      '% Comisión',
      'Comisión (USD)',
      `Comisión Bs (${activeRateLabel})`,
      'Estado Cobranza',
      'Comisión Pagada',
      'Fecha Pago Comisión',
    ];

    const rows = filteredCommissionInvoices.map((inv) => {
      const pending = getInvoicePendingUsd(inv);
      const overdue = isInvoiceOverdue(inv);
      const isPaidInv = pending <= 0.009 || inv.status === 'Cobrada';
      const isPartial = !isPaidInv && (inv.amountPaidUsd || 0) > 0.009;
      const collectionLabel = isPaidInv
        ? 'Cobrada'
        : overdue
        ? 'Vencida'
        : isPartial
        ? 'Abono Parcial'
        : 'Crédito Pendiente';

      return [
        inv.id,
        inv.date,
        inv.clientName,
        inv.clientRif,
        inv.sellerName,
        (inv.totalUsd || 0).toFixed(2),
        inv.commissionRate ?? 0,
        (inv.commissionUsd || 0).toFixed(2),
        ((inv.commissionUsd || 0) * bcvRate).toFixed(2),
        collectionLabel,
        inv.commissionPaid ? 'Pagada' : 'Por Pagar',
        inv.commissionPaidAt || '',
      ];
    });

    downloadCsvFile(`corte_comisiones_sotomayor_${getTodayLocalDateStr()}.csv`, headers, rows);
    showToast(`Corte de ${filteredCommissionInvoices.length} comisiones exportado a CSV`);
  };

  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="font-display text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                  Liquidación y Cálculo de Comisiones de Vendedores
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Control automático de comisiones por ventas mayoristas cobradas y pendientes en USD ($) y Bolívares ({activeRateLabel}).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenNewSeller}
                  className="btn-primary"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Vendedor</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCommissionsCsv}
                  className="btn-secondary"
                >
                  <Download className="w-3.5 h-3.5 text-[#FF5C1B]" />
                  <span>Exportar Corte CSV</span>
                </button>
              </div>
            </div>

            {/* Tarjetas de Resumen por Vendedor */}
            {sellers.filter(s => !s.isDeleted).length === 0 ? (
              <div className="bg-white dark:bg-[#0E1422] p-8 rounded-2xl border border-dashed border-gray-300 dark:border-[#28354D] text-center max-w-md mx-auto mb-6 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF5C1B] flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-1">
                  Sin Asesores Registrados en Supabase
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
                  Registra el primer asesor comercial para liquidar comisiones y asociar ventas mayoristas.
                </p>
                <button
                  type="button"
                  onClick={onOpenNewSeller}
                  className="btn-primary"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Asesor Comercial</span>
                </button>
              </div>
            ) : activeSellers.length === 0 ? (
              <div className="bg-white dark:bg-[#0E1422] p-6 rounded-xl border border-slate-200 dark:border-[#1E293B] text-center mb-6 text-xs text-slate-500 dark:text-slate-400">
                No hay asesores que coincidan con "{search}".
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {activeSellers.map(seller => {
                const sellerInvoices = invoices.filter(i => !isQuoteInvoice(i) && i.sellerId === seller.id);
                const totalSales = sellerInvoices.reduce((acc, i) => acc + i.totalUsd, 0);

                // Comisiones ya pagadas/desembolsadas al vendedor
                const commissionAlreadyPaid = sellerInvoices
                  .filter(i => i.commissionPaid)
                  .reduce((acc, i) => acc + (i.commissionUsd || 0), 0);

                // Comisiones cobradas al cliente pendientes de transferir al vendedor
                const commissionToPay = sellerInvoices
                  .filter(i => !i.commissionPaid && i.status === 'Cobrada')
                  .reduce((acc, i) => acc + (i.commissionUsd || 0), 0);

                // Comisiones en facturas a crédito pendientes de cobro
                const commissionInCredit = sellerInvoices
                  .filter(i => !i.commissionPaid && i.status !== 'Cobrada')
                  .reduce((acc, i) => acc + (i.commissionUsd || 0), 0);

                return (
                  <div
                    key={seller.id}
                    className={`bg-white dark:bg-[#0E1422] p-4 rounded-xl border shadow-2xs flex flex-col justify-between transition ${
                      seller.isActive === false
                        ? 'opacity-70 border-dashed border-gray-300 dark:border-gray-700'
                        : 'border-gray-200 dark:border-[#1E293B]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-950/60 text-[#FF5C1B] font-bold text-xs flex items-center justify-center shrink-0">
                            {seller.avatar}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="text-xs font-bold text-gray-900 dark:text-white">{seller.name}</h3>
                              {seller.cedula && (
                                <span className="text-[10px] text-gray-400 font-mono tabular-nums">({seller.cedula})</span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-400 dark:text-slate-500">{seller.zone}</p>
                          </div>
                        </div>

                        {/* Controles: Toggle Activo / Inactivo y Botón Eliminar */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleSellerActive(seller.id)}
                            title={seller.isActive !== false ? 'Clic para inactivar asesor' : 'Clic para activar asesor'}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition cursor-pointer border ${
                              seller.isActive !== false
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-100'
                                : 'bg-gray-100 dark:bg-[#1E293B] text-gray-500 dark:text-slate-400 border-gray-200 dark:border-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {seller.isActive !== false ? '✓ Activo' : '✕ Inactivo'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditSeller(seller)}
                            title="Editar asesor comercial"
                            className="p-1 rounded-full text-gray-400 hover:text-[#FF5C1B] hover:bg-orange-50 dark:hover:bg-orange-950/40 transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRequestDeleteSeller(seller)}
                            title="Eliminar asesor comercial"
                            className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs border-t border-gray-100 dark:border-[#1E293B] pt-3">
                        <div className="flex justify-between text-gray-500 dark:text-slate-400">
                          <span>Ventas Concretadas:</span>
                          <span className="font-semibold text-gray-800 dark:text-white font-mono tabular-nums">
                            ${totalSales.toFixed(2)}
                            <span className="text-[11px] text-gray-400 dark:text-slate-500 ml-1 font-sans">
                              ({sellerInvoices.length} {sellerInvoices.length === 1 ? 'venta' : 'ventas'})
                            </span>
                          </span>
                        </div>
                        <div className="flex justify-between text-amber-600 dark:text-amber-400 font-bold">
                          <span>Comisión Por Pagar:</span>
                          <span className="font-mono tabular-nums">${commissionToPay.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                          <span>Comisión Ya Pagada:</span>
                          <span className="font-mono tabular-nums">${commissionAlreadyPaid.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500 dark:text-slate-400 text-[11px]">
                          <span>En facturas a crédito:</span>
                          <span className="font-mono tabular-nums">${commissionInCredit.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-[#1E293B] flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                        <span>Equiv. Por Pagar ({activeRateLabel}):</span>
                        <span className="font-bold text-gray-800 dark:text-amber-400 font-mono tabular-nums">
                          Bs. {(commissionToPay * bcvRate).toFixed(2)}
                        </span>
                      </div>

                      {/* Botón Ver Ventas Concretadas */}
                      <button
                        type="button"
                        onClick={() => {
                          setSellerSalesHistoryModal(seller);
                          setSellerSalesSearch('');
                          setSellerSalesStatusFilter('Todas');
                        }}
                        className="w-full py-1.5 px-3 rounded-lg bg-gray-50 hover:bg-orange-50 dark:bg-[#161F33] dark:hover:bg-orange-950/40 border border-gray-200 dark:border-[#28354D] hover:border-orange-300 dark:hover:border-orange-800/60 text-gray-700 hover:text-[#FF5C1B] dark:text-slate-200 dark:hover:text-[#FF5C1B] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer group"
                        title={`Ver todas las ventas concretadas por ${seller.name}`}
                      >
                        <TrendingUp className="w-3.5 h-3.5 text-[#FF5C1B] group-hover:scale-110 transition-transform" />
                        <span>Ver Ventas Concretadas ({sellerInvoices.length})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            )}

            {/* Tabla Detallada de Facturas y Comisiones Generadas */}
            <div className="bg-white dark:bg-[#0E1422] rounded-xl border border-slate-200 dark:border-[#1E293B] shadow-2xs overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-[#1E293B] flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400">
                    Desglose de Comisiones por Factura Emitida
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Mostrando{' '}
                    <b className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {filteredCommissionInvoices.length}
                    </b>{' '}
                    {filteredCommissionInvoices.length === 1 ? 'factura' : 'facturas'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex items-center w-full sm:w-64 lg:w-72">
                    <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
                    <input
                      data-module-search="true"
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar factura, cliente, RIF o vendedor..."
                      aria-label="Buscar en comisiones"
                      className="w-full h-8 pl-8 pr-8 text-xs border border-slate-200 dark:border-[#28354D] bg-slate-50/70 dark:bg-[#161F33] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-lg focus:outline-none focus:border-[#FF5C1B] focus:bg-white dark:focus:bg-[#161F33] transition"
                    />
                    <div className="absolute right-2 flex items-center">
                      {search ? (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                          title="Limpiar búsqueda"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-[#28354D] rounded pointer-events-none">
                          /
                        </kbd>
                      )}
                    </div>
                  </div>

                  <select
                    value={commissionFilterSeller}
                    onChange={(e) => setCommissionFilterSeller(e.target.value)}
                    className="h-8 text-xs border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-800 dark:text-white rounded-lg px-2.5 cursor-pointer"
                  >
                    <option value="Todos" className="dark:bg-[#0E1422]">Todos los Vendedores</option>
                    {sellers.filter(s => !s.isDeleted).map(s => (
                      <option key={s.id} value={s.id} className="dark:bg-[#0E1422]">{s.name}</option>
                    ))}
                  </select>

                  <select
                    value={commissionFilterStatus === 'Pendiente' ? 'PorCobrar' : commissionFilterStatus}
                    onChange={(e) => setCommissionFilterStatus(e.target.value)}
                    className="h-8 text-xs border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-800 dark:text-white rounded-lg px-2.5 cursor-pointer"
                  >
                    <option value="Todas" className="dark:bg-[#0E1422]">Todos los Estados</option>
                    <option value="Cobrada" className="dark:bg-[#0E1422]">Cobradas (Liquidables)</option>
                    <option value="PorCobrar" className="dark:bg-[#0E1422]">Por Cobrar (Pend., Parc., Venc.)</option>
                    <option value="Vencida" className="dark:bg-[#0E1422]">Solo Vencidas</option>
                  </select>

                  <select
                    value={commissionPayoutFilter}
                    onChange={(e) => setCommissionPayoutFilter(e.target.value as typeof commissionPayoutFilter)}
                    className="h-8 text-xs border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-slate-800 dark:text-white rounded-lg px-2.5 cursor-pointer"
                  >
                    <option value="Todas" className="dark:bg-[#0E1422]">Comisión: Todas</option>
                    <option value="PorPagar" className="dark:bg-[#0E1422]">Comisión: Por Pagar</option>
                    <option value="Pagada" className="dark:bg-[#0E1422]">Comisión: Pagada</option>
                  </select>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
                      title="Fecha desde"
                    />
                    <span>–</span>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#FF5C1B]"
                      title="Fecha hasta"
                    />
                  </div>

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

                {dateFrom && dateTo && dateFrom > dateTo && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                    La fecha "desde" es posterior a la fecha "hasta". Ajusta el rango para ver resultados.
                  </p>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#12192B] text-[11px] text-gray-500 dark:text-slate-400 uppercase">
                      <th className="py-3 px-4">Factura</th>
                      <th className="py-3 px-3">Fecha</th>
                      <th className="py-3 px-3">Cliente Mayorista</th>
                      <th className="py-3 px-3">Vendedor</th>
                      <th className="py-3 px-3 text-right">Monto Venta ($)</th>
                      <th className="py-3 px-3 text-center">% Com.</th>
                      <th className="py-3 px-3 text-right">Comisión ($)</th>
                      <th className="py-3 px-3 text-center">Estado Cobranza</th>
                      <th className="py-3 px-4 text-center">Pago Comisión</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                    {filteredCommissionInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-slate-400 dark:text-slate-500">
                          <Search className="w-7 h-7 mx-auto mb-2 opacity-50" />
                          <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">
                            No se encontraron facturas con los filtros aplicados
                          </p>
                          <p className="text-xs text-slate-400 mt-1 mb-3">
                            Ajusta el texto de búsqueda, el vendedor, los estados o el rango de fechas.
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={handleClearFilters}
                              className="btn-secondary"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Limpiar filtros</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredCommissionInvoices.map(inv => (
                        <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-[#161F33]/40 transition">
                          <td className="py-3 px-4 font-mono tabular-nums font-bold text-[#FF5C1B]">{inv.id}</td>
                          <td className="py-3 px-3 font-mono tabular-nums text-gray-500 dark:text-slate-400">{inv.date}</td>
                          <td className="py-3 px-3 font-medium text-gray-800 dark:text-slate-200">{inv.clientName}</td>
                          <td className="py-3 px-3 font-semibold text-gray-900 dark:text-white">{inv.sellerName}</td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-gray-900 dark:text-white">
                            ${formatUsd(inv.totalUsd)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="bg-gray-100 dark:bg-[#161F33] text-gray-700 dark:text-slate-300 border border-transparent dark:border-[#28354D] px-2 py-0.5 rounded font-mono tabular-nums">
                              {inv.commissionRate}%
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[#FF5C1B]">
                            ${formatUsd(inv.commissionUsd)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {(() => {
                              const pending = getInvoicePendingUsd(inv);
                              const overdue = isInvoiceOverdue(inv);
                              const isPaid = pending <= 0.009 || inv.status === 'Cobrada';
                              const isPartial = !isPaid && (inv.amountPaidUsd || 0) > 0.009;
                              const badgeClass = isPaid
                                ? 'soft-badge-emerald'
                                : overdue
                                ? 'soft-badge-rose'
                                : isPartial
                                ? 'soft-badge-blue'
                                : 'soft-badge-amber';
                              const label = isPaid
                                ? 'Cobrada (Liquidable)'
                                : overdue
                                ? 'Vencida'
                                : isPartial
                                ? 'Abono Parcial'
                                : 'Crédito Pendiente';
                              return (
                                <span
                                  className={badgeClass}
                                  title="Registra abonos o cobros desde el módulo Cuentas por Cobrar (CxC)"
                                >
                                  {label}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleCommissionPaid(inv)}
                              title={
                                inv.commissionPaid
                                  ? `Pagada el ${inv.commissionPaidAt || '—'}. Clic para revertir.`
                                  : 'Clic para marcar comisión como pagada al vendedor'
                              }
                              className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition ${
                                inv.commissionPaid
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                                  : 'bg-[#FF5C1B] hover:bg-[#ff4600] text-white shadow-2xs'
                              }`}
                            >
                              {inv.commissionPaid && <CheckCircle2 className="w-3 h-3" />}
                              <span>{inv.commissionPaid ? 'Pagada' : 'Pagar'}</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
  );
};

export default CommissionsModule;
