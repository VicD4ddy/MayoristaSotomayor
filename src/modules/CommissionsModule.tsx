import React from 'react';
import UseAnimations from 'react-useanimations';
import activityAnimation from 'react-useanimations/lib/activity';
import { Plus, Trash2, TrendingUp, Users } from 'lucide-react';
import type { Invoice, Seller } from '../types';

export interface CommissionsModuleProps {
  sellers: Seller[];
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  bcvRate: number;
  commissionFilterSeller: string;
  setCommissionFilterSeller: React.Dispatch<React.SetStateAction<string>>;
  commissionFilterStatus: string;
  setCommissionFilterStatus: React.Dispatch<React.SetStateAction<string>>;
  handleRequestDeleteSeller: (seller: Seller) => void;
  handleToggleSellerActive: (sellerId: string) => void;
  setNewSellerModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSellerSalesHistoryModal: React.Dispatch<React.SetStateAction<Seller | null>>;
  setSellerSalesSearch: React.Dispatch<React.SetStateAction<string>>;
  setSellerSalesStatusFilter: React.Dispatch<React.SetStateAction<'Todas' | 'PorPagar' | 'Pagada' | 'Credito'>>;
  showToast: (msg: string) => void;
}

const CommissionsModule: React.FC<CommissionsModuleProps> = ({
  sellers,
  invoices,
  setInvoices,
  bcvRate,
  commissionFilterSeller,
  setCommissionFilterSeller,
  commissionFilterStatus,
  setCommissionFilterStatus,
  handleRequestDeleteSeller,
  handleToggleSellerActive,
  setNewSellerModalOpen,
  setSellerSalesHistoryModal,
  setSellerSalesSearch,
  setSellerSalesStatusFilter,
  showToast,
}) => {
  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Liquidación y Cálculo de Comisiones de Vendedores
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Control automático de comisiones por ventas mayoristas cobradas y pendientes en USD ($) y Bolívares (BCV).
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setNewSellerModalOpen(true)}
                  className="bg-[#FF5C1B] hover:bg-[#ff4600] text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs group transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Vendedor</span>
                </button>
                <button
                  onClick={() => showToast('Reporte de corte de comisiones exportado correctamente')}
                  className="bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs border border-transparent dark:border-[#28354D] group transition"
                >
                  <UseAnimations
                    animation={activityAnimation}
                    size={18}
                    strokeColor="#FF5C1B"
                    interaction="hover-replay"
                  />
                  <span>Liquidar / Exportar Corte</span>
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
                  onClick={() => setNewSellerModalOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Asesor Comercial</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {sellers.filter(s => !s.isDeleted).map(seller => {
                const sellerInvoices = invoices.filter(i => i.sellerId === seller.id);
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
                                <span className="text-[10px] text-gray-400 font-mono">({seller.cedula})</span>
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
                          <span className="font-semibold text-gray-800 dark:text-white font-mono">
                            ${totalSales.toFixed(2)}
                            <span className="text-[11px] text-gray-400 dark:text-slate-500 ml-1 font-sans">
                              ({sellerInvoices.length} {sellerInvoices.length === 1 ? 'venta' : 'ventas'})
                            </span>
                          </span>
                        </div>
                        <div className="flex justify-between text-amber-600 dark:text-amber-400 font-bold">
                          <span>Comisión Por Pagar:</span>
                          <span className="font-mono">${commissionToPay.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                          <span>Comisión Ya Pagada:</span>
                          <span className="font-mono">${commissionAlreadyPaid.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500 dark:text-slate-400 text-[11px]">
                          <span>En facturas a crédito:</span>
                          <span className="font-mono">${commissionInCredit.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-[#1E293B] flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                        <span>Equiv. Por Pagar BCV:</span>
                        <span className="font-bold text-gray-800 dark:text-amber-400 font-mono">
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
            <div className="bg-white dark:bg-[#0E1422] rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400">
                  Desglose de Comisiones por Factura Emitida
                </h3>
                <div className="flex items-center gap-2">
                  <select
                    value={commissionFilterSeller}
                    onChange={(e) => setCommissionFilterSeller(e.target.value)}
                    className="text-xs border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-gray-800 dark:text-white rounded-lg px-2.5 py-1.5 cursor-pointer"
                  >
                    <option value="Todos" className="dark:bg-[#0E1422]">Todos los Vendedores</option>
                    {sellers.filter(s => !s.isDeleted).map(s => (
                      <option key={s.id} value={s.id} className="dark:bg-[#0E1422]">{s.name}</option>
                    ))}
                  </select>

                  <select
                    value={commissionFilterStatus}
                    onChange={(e) => setCommissionFilterStatus(e.target.value)}
                    className="text-xs border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-gray-800 dark:text-white rounded-lg px-2.5 py-1.5 cursor-pointer"
                  >
                    <option value="Todas" className="dark:bg-[#0E1422]">Todos los Estados</option>
                    <option value="Cobrada" className="dark:bg-[#0E1422]">Cobradas (Liquidables)</option>
                    <option value="Pendiente" className="dark:bg-[#0E1422]">Pendientes de Cobro</option>
                  </select>
                </div>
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
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                    {invoices
                      .filter(
                        inv =>
                          (commissionFilterSeller === 'Todos' || inv.sellerId === commissionFilterSeller) &&
                          (commissionFilterStatus === 'Todas' || inv.status === commissionFilterStatus)
                      )
                      .map(inv => (
                        <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-[#161F33]/40 transition">
                          <td className="py-3 px-4 font-mono font-bold text-[#FF5C1B]">{inv.id}</td>
                          <td className="py-3 px-3 text-gray-500 dark:text-slate-400">{inv.date}</td>
                          <td className="py-3 px-3 font-medium text-gray-800 dark:text-slate-200">{inv.clientName}</td>
                          <td className="py-3 px-3 font-semibold text-gray-900 dark:text-white">{inv.sellerName}</td>
                          <td className="py-3 px-3 text-right font-semibold text-gray-900 dark:text-white">
                            ${inv.totalUsd.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="bg-gray-100 dark:bg-[#161F33] text-gray-700 dark:text-slate-300 border border-transparent dark:border-[#28354D] px-2 py-0.5 rounded font-mono">
                              {inv.commissionRate}%
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-[#FF5C1B]">
                            ${inv.commissionUsd.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              onClick={() => {
                                setInvoices(prev =>
                                  prev.map(item =>
                                    item.id === inv.id
                                      ? {
                                          ...item,
                                          status: item.status === 'Cobrada' ? 'Pendiente' : 'Cobrada'
                                        }
                                      : item
                                  )
                                );
                                showToast(`Estado de factura ${inv.id} actualizado`);
                              }}
                              title="Haz clic para alternar entre Cobrada / Pendiente"
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition ${
                                inv.status === 'Cobrada'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40'
                              }`}
                            >
                              {inv.status === 'Cobrada' ? '✓ Cobrada (Liquidable)' : '⏳ Crédito Pendiente'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
  );
};

export default CommissionsModule;
