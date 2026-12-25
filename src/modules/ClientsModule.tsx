import React from 'react';
import UseAnimations from 'react-useanimations';
import fileTextAnimation from 'react-useanimations/lib/fileText';
import plusToXAnimation from 'react-useanimations/lib/plusToX';
import { History, Plus, Trash2, Users } from 'lucide-react';
import type { Client, Invoice, ModuleId, Seller } from '../types';

export interface ClientsModuleProps {
  clients: Client[];
  sellers: Seller[];
  invoices: Invoice[];
  handleRequestDeleteClient: (client: Client) => void;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setClientHistoryModal: React.Dispatch<React.SetStateAction<Client | null>>;
  setNewClientModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedClientId: React.Dispatch<React.SetStateAction<string>>;
}

const ClientsModule: React.FC<ClientsModuleProps> = ({
  clients,
  sellers,
  invoices,
  handleRequestDeleteClient,
  setActiveModule,
  setClientHistoryModal,
  setNewClientModalOpen,
  setSelectedClientId,
}) => {
  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Cartera de Clientes y Aliados Comerciales
                </h1>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Talleres, distribuidores y casas de repuestos afiliadas a Repuestos Sotomayor, C.A.
                </p>
              </div>
              <button
                onClick={() => setNewClientModalOpen(true)}
                className="bg-[#FF5C1B] hover:bg-[#ff4600] text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs group transition"
              >
                <UseAnimations
                  animation={plusToXAnimation}
                  size={16}
                  strokeColor="#FFFFFF"
                  interaction="hover-replay"
                />
                <span>Nuevo Cliente Mayorista</span>
              </button>
            </div>

            {clients.filter(c => !c.isDeleted).length === 0 ? (
              <div className="bg-white dark:bg-[#0E1422] p-12 rounded-2xl border border-dashed border-gray-300 dark:border-[#28354D] text-center max-w-lg mx-auto my-12 shadow-2xs">
                <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-[#FF5C1B] flex items-center justify-center mx-auto mb-4 border border-orange-200 dark:border-orange-800/40">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
                  Cartera de Clientes Lista y Limpia
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                  La base de datos en Supabase está preparada. Comienza registrando tu primer cliente o aliado comercial mayorista.
                </p>
                <button
                  type="button"
                  onClick={() => setNewClientModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar Primer Cliente Mayorista</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {clients.filter(c => !c.isDeleted).map(c => {
                  const clientInvoices = invoices.filter(inv =>
                    inv.clientId === c.id ||
                    inv.clientRif.toLowerCase().trim() === c.rif.toLowerCase().trim() ||
                    inv.clientName.toLowerCase().trim() === c.name.toLowerCase().trim()
                  );
                  const totalPending = clientInvoices.reduce((sum, inv) => {
                    const p = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : (inv.status === 'Cobrada' ? 0 : inv.totalUsd);
                    return sum + p;
                  }, 0);

                  return (
                    <div
                      key={c.id}
                      className="bg-white dark:bg-[#0E1422] p-5 rounded-xl border border-gray-200 dark:border-[#1E293B] shadow-2xs hover:border-gray-300 dark:hover:border-[#28354D] transition flex flex-col justify-between gap-4 group"
                    >
                      {/* Header de la tarjeta con nombre, datos y botón eliminar */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate" title={c.name}>
                            {c.name}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-slate-400 font-mono mt-0.5">
                            RIF: {c.rif} • {c.city}
                          </p>
                          {c.sellerId && (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-[#161F33] px-2 py-0.5 rounded-md border border-gray-200 dark:border-[#28354D]">
                                <span>Asesor:</span>
                                <b className="text-gray-800 dark:text-slate-200 font-bold">{sellers.find(s => s.id === c.sellerId)?.name || 'Asignado'}</b>
                              </span>
                            </div>
                          )}
                          {c.phone && (
                            <p className="text-[11px] text-gray-400 dark:text-slate-500 font-mono mt-0.5">
                              Tel: {c.phone}
                            </p>
                          )}
                        </div>

                        {/* Botón de Papelera Roja para eliminar cliente */}
                        <button
                          type="button"
                          onClick={() => handleRequestDeleteClient(c)}
                          title="Eliminar cliente"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Resumen de facturación del cliente y botones de acción */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 text-[11px] border border-blue-200 dark:border-blue-900/40">
                            {clientInvoices.length} {clientInvoices.length === 1 ? 'Factura emitida' : 'Facturas emitidas'}
                          </span>
                          {totalPending > 0.009 ? (
                            <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                              Deuda: ${totalPending.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              Solvente
                            </span>
                          )}
                        </div>

                        {/* Botones de Acción */}
                        <div className="flex items-center gap-2">
                          {/* Botón Ver Historial */}
                          <button
                            type="button"
                            onClick={() => setClientHistoryModal(c)}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-[#161F33] text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
                            title="Ver expediente e historial de facturas emitidas"
                          >
                            <History className="w-3.5 h-3.5 text-[#FF5C1B]" />
                            <span>Historial ({clientInvoices.length})</span>
                          </button>

                          {/* Botón Facturar a Cliente */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedClientId(c.id);
                              setActiveModule('invoicing');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-semibold cursor-pointer transition shadow-xs flex items-center gap-1.5"
                          >
                            <UseAnimations
                              animation={fileTextAnimation}
                              size={14}
                              strokeColor="#FFFFFF"
                              interaction="hover-replay"
                            />
                            <span>Facturar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
  );
};

export default ClientsModule;
