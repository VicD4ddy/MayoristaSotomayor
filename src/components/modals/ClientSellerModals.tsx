import React from 'react';
import { AlertTriangle, ExternalLink, FileText, History, Plus, Printer, RotateCcw, Save, Search, Trash2, Users, X } from 'lucide-react';
import type { Client, Invoice, ModuleId, Seller } from '../../types';
import { formatInvoiceDisplayNumber, getValidClientPhone, isInvoiceOverdue, isQuoteInvoice } from '../../lib/formatters';

export interface ClientFormState {
  name: string;
  rif: string;
  city: string;
  phone: string;
  address: string;
  sellerId: string;
  discount: string;
  creditLimit: string;
  creditDays: string;
}

export interface SellerFormState {
  name: string;
  zone: string;
  phone: string;
  cedula: string;
  commissionRate: string;
}

export interface ClientSellerModalsProps {
  newClientModalOpen: boolean;
  setNewClientModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editingClient: Client | null;
  setEditingClient: React.Dispatch<React.SetStateAction<Client | null>>;
  newClientForm: ClientFormState;
  setNewClientForm: React.Dispatch<React.SetStateAction<ClientFormState>>;
  handleCreateClient: (e: React.FormEvent) => void;
  sellers: Seller[];
  newSellerModalOpen: boolean;
  setNewSellerModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editingSeller: Seller | null;
  setEditingSeller: React.Dispatch<React.SetStateAction<Seller | null>>;
  newSellerForm: SellerFormState;
  setNewSellerForm: React.Dispatch<React.SetStateAction<SellerFormState>>;
  handleCreateSeller: (e: React.FormEvent) => void;
  getAvatarInitials: (fullName: string) => string;
  sellerToDelete: Seller | null;
  setSellerToDelete: React.Dispatch<React.SetStateAction<Seller | null>>;
  handleConfirmDeleteSeller: () => void;
  clientBlockedWarning: { client: Client; count: number; totalBilled: number; pendingDebt: number } | null;
  setClientBlockedWarning: React.Dispatch<React.SetStateAction<{ client: Client; count: number; totalBilled: number; pendingDebt: number } | null>>;
  clientToDelete: Client | null;
  setClientToDelete: React.Dispatch<React.SetStateAction<Client | null>>;
  handleConfirmDeleteClient: () => void;
  clientHistoryModal: Client | null;
  setClientHistoryModal: React.Dispatch<React.SetStateAction<Client | null>>;
  sellerSalesHistoryModal: Seller | null;
  setSellerSalesHistoryModal: React.Dispatch<React.SetStateAction<Seller | null>>;
  sellerSalesSearch: string;
  setSellerSalesSearch: React.Dispatch<React.SetStateAction<string>>;
  sellerSalesStatusFilter: 'Todas' | 'PorPagar' | 'Pagada' | 'Credito';
  setSellerSalesStatusFilter: React.Dispatch<React.SetStateAction<'Todas' | 'PorPagar' | 'Pagada' | 'Credito'>>;
  handleToggleCommissionPaid: (inv: Invoice) => void;
  invoices: Invoice[];
  bcvRate: number;
  activeRateLabel: string;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  setSelectedClientId: React.Dispatch<React.SetStateAction<string>>;
  setPreviewInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>;
}

const ClientSellerModals: React.FC<ClientSellerModalsProps> = ({
  newClientModalOpen,
  setNewClientModalOpen,
  editingClient,
  setEditingClient,
  newClientForm,
  setNewClientForm,
  handleCreateClient,
  sellers,
  newSellerModalOpen,
  setNewSellerModalOpen,
  editingSeller,
  setEditingSeller,
  newSellerForm,
  setNewSellerForm,
  handleCreateSeller,
  getAvatarInitials,
  sellerToDelete,
  setSellerToDelete,
  handleConfirmDeleteSeller,
  clientBlockedWarning,
  setClientBlockedWarning,
  clientToDelete,
  setClientToDelete,
  handleConfirmDeleteClient,
  clientHistoryModal,
  setClientHistoryModal,
  sellerSalesHistoryModal,
  setSellerSalesHistoryModal,
  sellerSalesSearch,
  setSellerSalesSearch,
  sellerSalesStatusFilter,
  setSellerSalesStatusFilter,
  handleToggleCommissionPaid,
  invoices,
  bcvRate,
  activeRateLabel,
  setActiveModule,
  setSelectedClientId,
  setPreviewInvoice,
}) => {
  return (
    <>
      {/* ============================================================
          MODAL DE CREAR / EDITAR CLIENTE
      ============================================================ */}
      {newClientModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0E1422] rounded-xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">
                {editingClient ? 'Editar Cliente Mayorista' : 'Registrar Nuevo Cliente Mayorista'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setNewClientModalOpen(false);
                  setEditingClient(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Razón Social / Nombre Comercial *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Distribuidora Automotriz Michelena, C.A."
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    RIF de la Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. J-12345678-9"
                    value={newClientForm.rif}
                    onChange={(e) => setNewClientForm({ ...newClientForm, rif: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums uppercase bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Ciudad / Estado *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Valencia, Carabobo"
                    value={newClientForm.city}
                    onChange={(e) => setNewClientForm({ ...newClientForm, city: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 0414-1234567"
                    value={newClientForm.phone}
                    onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Asesor Asignado
                  </label>
                  <select
                    value={newClientForm.sellerId}
                    onChange={(e) => setNewClientForm({ ...newClientForm, sellerId: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B] cursor-pointer"
                  >
                    <option value="">Sin asesor asignado</option>
                    {sellers.filter(s => !s.isDeleted).map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Dirección de Despacho
                </label>
                <input
                  type="text"
                  placeholder="Ej. Av. Bolívar Norte, Galpón 4, Valencia"
                  value={newClientForm.address}
                  onChange={(e) => setNewClientForm({ ...newClientForm, address: e.target.value })}
                  className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Descuento (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={newClientForm.discount}
                    onChange={(e) => setNewClientForm({ ...newClientForm, discount: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Límite Créd. ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={newClientForm.creditLimit}
                    onChange={(e) => setNewClientForm({ ...newClientForm, creditLimit: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Días Crédito
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={newClientForm.creditDays}
                    onChange={(e) => setNewClientForm({ ...newClientForm, creditDays: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => {
                    setNewClientModalOpen(false);
                    setEditingClient(null);
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {editingClient ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{editingClient ? 'Guardar Cambios' : 'Guardar Cliente'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE CREAR / EDITAR VENDEDOR / ASESOR COMERCIAL
      ============================================================ */}
      {newSellerModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF5C1B]/10 text-[#FF5C1B] flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">
                    {editingSeller ? 'Editar Asesor Comercial' : 'Registrar Nuevo Asesor Comercial'}
                  </h3>
                  <p className="text-[11px] text-gray-400 dark:text-slate-400">
                    Equipo de ventas y distribución mayorista
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewSellerModalOpen(false);
                  setEditingSeller(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSeller} className="space-y-3.5 text-xs">
              {/* Preview Dinámico del Avatar */}
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-[#161F33] p-3 rounded-xl border border-gray-100 dark:border-[#28354D]">
                <div className="w-11 h-11 rounded-full bg-orange-100 dark:bg-orange-950/70 text-[#FF5C1B] font-extrabold text-sm flex items-center justify-center shadow-xs border border-orange-200 dark:border-orange-900/60 shrink-0">
                  {getAvatarInitials(newSellerForm.name || 'Nuevo Asesor')}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-gray-400 dark:text-slate-400 uppercase font-bold block">
                    Previsualización de Avatar
                  </span>
                  <div className="font-bold text-gray-800 dark:text-white truncate">
                    {newSellerForm.name || 'Nombre del Asesor'}
                  </div>
                  <div className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                    {newSellerForm.zone || 'Zona comercial no asignada'}
                  </div>
                </div>
              </div>

              {/* Nombre Completo */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Nombre Completo del Asesor *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Pedro Pérez"
                  value={newSellerForm.name}
                  onChange={(e) => setNewSellerForm({ ...newSellerForm, name: e.target.value })}
                  className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Cédula */}
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Cédula / Identificación
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. V-14.892.120"
                    value={newSellerForm.cedula}
                    onChange={(e) => setNewSellerForm({ ...newSellerForm, cedula: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums uppercase bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                {/* Teléfono / WhatsApp */}
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 0414-1234567"
                    value={newSellerForm.phone}
                    onChange={(e) => setNewSellerForm({ ...newSellerForm, phone: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {/* Zona Comercial */}
                <div className="col-span-2">
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Zona / Ruta Comercial *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Valencia / Naguanagua"
                    value={newSellerForm.zone}
                    onChange={(e) => setNewSellerForm({ ...newSellerForm, zone: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>

                {/* Comisión Base (%) */}
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    % Com. Base
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={newSellerForm.commissionRate}
                    onChange={(e) => setNewSellerForm({ ...newSellerForm, commissionRate: e.target.value })}
                    className="w-full border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums bg-white dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => {
                    setNewSellerModalOpen(false);
                    setEditingSeller(null);
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {editingSeller ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{editingSeller ? 'Guardar Cambios' : 'Guardar Vendedor'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE CONFIRMACIÓN PARA ELIMINAR VENDEDOR
      ============================================================ */}
      {sellerToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                    ¿Eliminar Asesor Comercial?
                  </h3>
                  <p className="text-[11px] text-gray-400 dark:text-slate-400">
                    Confirmación de eliminación de vendedor
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSellerToDelete(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-100 dark:border-[#28354D] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400 font-medium">Nombre:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{sellerToDelete.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-slate-400 font-medium">Zona asignada:</span>
                  <span className="text-gray-800 dark:text-slate-200 font-semibold">{sellerToDelete.zone}</span>
                </div>
                {sellerToDelete.cedula && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 dark:text-slate-400 font-medium">Cédula:</span>
                    <span className="font-mono tabular-nums text-gray-800 dark:text-slate-200">{sellerToDelete.cedula}</span>
                  </div>
                )}
                {sellerToDelete.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 dark:text-slate-400 font-medium">Teléfono:</span>
                    <span className="font-mono tabular-nums text-gray-800 dark:text-slate-200">{sellerToDelete.phone}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-600 dark:text-slate-300">
                ¿Estás seguro de que deseas eliminar al asesor <strong>{sellerToDelete.name}</strong>? Esta acción lo removerá de la lista activa del sistema y de los selectores de facturación.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setSellerToDelete(null)}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] font-semibold cursor-pointer transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteSeller}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer transition shadow-xs flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Sí, eliminar asesor</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE ADVERTENCIA: CLIENTE BLOQUEADO PARA ELIMINACIÓN
      ============================================================ */}
      {clientBlockedWarning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold border border-amber-200 dark:border-amber-900/40">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                    Eliminación Bloqueada por Seguridad
                  </h3>
                  <span className="text-[11px] text-gray-500 dark:text-slate-400">
                    Integridad contable estricta
                  </span>
                </div>
              </div>
              <button
                onClick={() => setClientBlockedWarning(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs mb-4">
              <p className="text-gray-700 dark:text-slate-300 leading-relaxed">
                No es posible eliminar al cliente <strong className="text-gray-900 dark:text-white">{clientBlockedWarning.client.name}</strong> ({clientBlockedWarning.client.rif}) porque tiene <strong className="text-amber-600 dark:text-amber-400">{clientBlockedWarning.count} {clientBlockedWarning.count === 1 ? 'factura registrada' : 'facturas registradas'}</strong> en el sistema.
              </p>

              <div className="p-3 bg-amber-50/60 dark:bg-[#161F33] rounded-xl border border-amber-200 dark:border-[#28354D] space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-slate-300">
                  <span>Total Facturado Histórico:</span>
                  <span className="font-mono tabular-nums font-bold text-gray-900 dark:text-white">
                    ${clientBlockedWarning.totalBilled.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-slate-300">
                  <span>Saldo Pendiente por Cobrar:</span>
                  <span className={`font-mono tabular-nums font-bold ${clientBlockedWarning.pendingDebt > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    ${clientBlockedWarning.pendingDebt.toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-relaxed">
                Para garantizar la trazabilidad contable, fiscal y de auditoría de Repuestos Sotomayor, C.A., los clientes con facturas emitidas no pueden eliminarse físicamente del sistema.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
              <button
                type="button"
                onClick={() => {
                  const targetClient = clientBlockedWarning.client;
                  setClientBlockedWarning(null);
                  setClientHistoryModal(targetClient);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white font-semibold text-xs cursor-pointer transition shadow-xs flex items-center gap-1.5"
              >
                <History className="w-3.5 h-3.5" />
                <span>Ver Expediente de Facturas</span>
              </button>
              <button
                type="button"
                onClick={() => setClientBlockedWarning(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] font-semibold text-xs cursor-pointer transition"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE CONFIRMACIÓN: ELIMINAR CLIENTE SIN FACTURAS
      ============================================================ */}
      {clientToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1E293B] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold border border-red-200 dark:border-red-900/40">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                    Confirmar Eliminación de Cliente
                  </h3>
                  <span className="text-[11px] text-gray-500 dark:text-slate-400">
                    Acción permanente
                  </span>
                </div>
              </div>
              <button
                onClick={() => setClientToDelete(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs mb-4">
              <p className="text-gray-700 dark:text-slate-300">
                ¿Estás seguro de que deseas eliminar a <strong className="text-gray-900 dark:text-white">{clientToDelete.name}</strong> de la cartera de clientes?
              </p>

              <div className="p-3 bg-gray-50 dark:bg-[#161F33] rounded-lg border border-slate-200 dark:border-[#28354D] space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-slate-400">RIF:</span>
                  <span className="font-mono tabular-nums font-semibold text-gray-800 dark:text-slate-200">{clientToDelete.rif}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Ciudad:</span>
                  <span className="font-medium text-gray-800 dark:text-slate-200">{clientToDelete.city}</span>
                </div>
                {clientToDelete.phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-slate-400">Teléfono:</span>
                    <span className="font-mono tabular-nums text-gray-800 dark:text-slate-200">{clientToDelete.phone}</span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-gray-500 dark:text-slate-400">
                Este cliente no registra facturas emitidas. Será removido de forma segura de los selectores de facturación y de la base de datos.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-[#1E293B]">
              <button
                type="button"
                onClick={() => setClientToDelete(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-[#161F33] font-semibold cursor-pointer transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteClient}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer transition shadow-xs flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sí, eliminar cliente</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL EXPEDIENTE & HISTORIAL DE FACTURAS POR CLIENTE
      ============================================================ */}
      {clientHistoryModal && (() => {
        const c = clientHistoryModal;
        const clientInvoices = invoices.filter(inv =>
          inv.clientId === c.id ||
          inv.clientRif.toLowerCase().trim() === c.rif.toLowerCase().trim() ||
          inv.clientName.toLowerCase().trim() === c.name.toLowerCase().trim()
        );

        const totalBilled = clientInvoices.reduce((sum, inv) => sum + (inv.totalUsd || 0), 0);
        const totalPaid = clientInvoices.reduce((sum, inv) => sum + (inv.amountPaidUsd || 0), 0);
        const totalPending = clientInvoices.reduce((sum, inv) => {
          const p = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : (inv.status === 'Cobrada' ? 0 : inv.totalUsd);
          return sum + p;
        }, 0);
        const overdueCount = clientInvoices.filter(inv => isInvoiceOverdue(inv)).length;

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] flex flex-col max-h-[90vh]">
              {/* Header del Expediente */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B] mb-4 shrink-0">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#FF5C1B] flex items-center justify-center shrink-0 border border-orange-200 dark:border-orange-900/40 font-bold">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-gray-900 dark:text-white">
                        Expediente de Cliente: {c.name}
                      </h3>
                      <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-gray-100 dark:bg-[#1E293B] text-gray-600 dark:text-slate-300 font-semibold border border-gray-200 dark:border-[#28354D]">
                        {c.rif}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                      {c.city} • {getValidClientPhone(c.phone) || 'Sin teléfono'} • <span className="text-gray-600 dark:text-slate-300">{c.address || 'Dirección de despacho registrada'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClientId(c.id);
                      setClientHistoryModal(null);
                      setActiveModule('invoicing');
                    }}
                    className="px-3 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Facturar a este Cliente</span>
                  </button>
                  <button
                    onClick={() => setClientHistoryModal(null)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg transition cursor-pointer"
                    title="Cerrar expediente"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* KPI Cards del Cliente */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 shrink-0">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Facturado
                  </span>
                  <div className="text-base font-bold text-gray-900 dark:text-white font-mono tabular-nums mt-0.5">
                    ${totalBilled.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                    Bs. {(totalBilled * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Cobrado / Abonos
                  </span>
                  <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
                    ${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80">
                    {totalBilled > 0 ? `${((totalPaid / totalBilled) * 100).toFixed(0)}% cubierto` : '0%'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    Saldo Pendiente (CxC)
                  </span>
                  <div className={`text-base font-bold font-mono tabular-nums mt-0.5 ${totalPending > 0.009 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    ${totalPending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">
                    Bs. {(totalPending * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    Facturas Emitidas
                  </span>
                  <div className="text-base font-bold text-gray-900 dark:text-white font-mono tabular-nums mt-0.5">
                    {clientInvoices.length} docs
                  </div>
                  <span className={`text-[10px] font-semibold ${overdueCount > 0 ? 'text-red-500' : 'text-gray-400 dark:text-slate-500'}`}>
                    {overdueCount > 0 ? `${overdueCount} vencidas por cobrar` : 'Todas al día'}
                  </span>
                </div>
              </div>

              {/* Título de la tabla */}
              <div className="flex items-center justify-between mb-2 shrink-0">
                <h4 className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
                  Historial Cronológico de Facturas Emitidas
                </h4>
                <span className="text-[11px] text-gray-400 dark:text-slate-500">
                  {clientInvoices.length} {clientInvoices.length === 1 ? 'documento' : 'documentos'}
                </span>
              </div>

              {/* Tabla de Facturas del Cliente */}
              <div className="overflow-y-auto flex-1 border border-gray-200 dark:border-[#1E293B] rounded-xl">
                {clientInvoices.length === 0 ? (
                  <div className="py-12 text-center text-gray-400 dark:text-slate-500 flex flex-col items-center justify-center gap-2">
                    <FileText className="w-8 h-8 text-gray-300 dark:text-slate-600" />
                    <span className="font-semibold text-gray-700 dark:text-slate-300 text-sm">
                      Este cliente aún no registra facturas emitidas
                    </span>
                    <span className="text-xs text-gray-400 dark:text-slate-500 max-w-sm">
                      Cuando emitas una cotización, nota de entrega o factura a nombre de este cliente, se archivará y totalizará en este expediente.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClientId(c.id);
                        setClientHistoryModal(null);
                        setActiveModule('invoicing');
                      }}
                      className="mt-2 px-3 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-semibold rounded-lg transition cursor-pointer shadow-xs"
                    >
                      Facturar a {c.name}
                    </button>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-gray-50 dark:bg-[#12192B] border-b border-gray-200 dark:border-[#1E293B] text-[11px] font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Documento</th>
                        <th className="py-2.5 px-2">Emisión</th>
                        <th className="py-2.5 px-2">Vencimiento</th>
                        <th className="py-2.5 px-2">Vendedor</th>
                        <th className="py-2.5 px-2">Condición</th>
                        <th className="py-2.5 px-2 text-right">Total ($)</th>
                        <th className="py-2.5 px-2 text-right">Abonado ($)</th>
                        <th className="py-2.5 px-2 text-right">Saldo ($)</th>
                        <th className="py-2.5 px-2 text-center">Estado</th>
                        <th className="py-2.5 pr-3 pl-2 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                      {clientInvoices.map(inv => {
                        const pendingUsd = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : (inv.status === 'Cobrada' ? 0 : inv.totalUsd);
                        const paidUsd = inv.amountPaidUsd || 0;
                        const isOverdue = isInvoiceOverdue(inv);

                        return (
                          <tr key={inv.id} className="hover:bg-gray-50/70 dark:hover:bg-[#161F33]/40 transition group">
                            {/* Documento */}
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPreviewInvoice(inv)}
                                  className="font-bold text-[#FF5C1B] hover:underline font-mono tabular-nums text-left cursor-pointer flex items-center gap-1"
                                >
                                  <span>{inv.id}</span>
                                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                                </button>
                                <span className="text-[10px] font-mono tabular-nums px-1 py-0.2 rounded bg-gray-100 dark:bg-[#161F33] text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-[#28354D]">
                                  N° {formatInvoiceDisplayNumber(inv.id)}
                                </span>
                              </div>
                            </td>

                            {/* Emisión */}
                            <td className="py-2.5 px-2 whitespace-nowrap text-gray-700 dark:text-slate-300 font-mono tabular-nums text-[11px]">
                              {inv.date}
                            </td>

                            {/* Vencimiento */}
                            <td className="py-2.5 px-2 whitespace-nowrap text-[11px]">
                              {inv.dueDate ? (
                                <span className={isOverdue ? 'text-red-600 dark:text-red-400 font-semibold font-mono tabular-nums' : 'text-gray-500 dark:text-slate-400 font-mono tabular-nums'}>
                                  {inv.dueDate}
                                </span>
                              ) : (
                                <span className="text-gray-400 dark:text-slate-500">-</span>
                              )}
                            </td>

                            {/* Vendedor */}
                            <td className="py-2.5 px-2 whitespace-nowrap text-gray-800 dark:text-slate-200">
                              {inv.sellerName}
                            </td>

                            {/* Condición */}
                            <td className="py-2.5 px-2 whitespace-nowrap text-gray-600 dark:text-slate-400">
                              {inv.paymentCondition}
                            </td>

                            {/* Total $ */}
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums font-bold text-gray-900 dark:text-white">
                              ${inv.totalUsd.toFixed(2)}
                            </td>

                            {/* Abonado $ */}
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                              ${paidUsd.toFixed(2)}
                            </td>

                            {/* Saldo $ */}
                            <td className={`py-2.5 px-2 text-right font-mono tabular-nums font-bold ${pendingUsd > 0.009 ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-slate-500'}`}>
                              ${pendingUsd.toFixed(2)}
                            </td>

                            {/* Estado */}
                            <td className="py-2.5 px-2 text-center whitespace-nowrap">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                pendingUsd <= 0.009
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                                  : isOverdue
                                  ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40'
                                  : paidUsd > 0
                                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40'
                              }`}>
                                {pendingUsd <= 0.009 ? 'Saldada' : isOverdue ? 'Vencida' : paidUsd > 0 ? 'Abono Parcial' : 'Pendiente'}
                              </span>
                            </td>

                            {/* Acción */}
                            <td className="py-2.5 pr-3 pl-2 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setPreviewInvoice(inv)}
                                className="btn-icon"
                                title="Ver documento / Imprimir formato oficial"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between shrink-0 mt-4 text-xs">
                <span className="text-gray-400 dark:text-slate-500">
                  {activeRateLabel}: <strong className="font-mono tabular-nums text-gray-700 dark:text-slate-300">Bs. {bcvRate.toFixed(2)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setClientHistoryModal(null)}
                  className="btn-secondary transition cursor-pointer"
                >
                  Cerrar Expediente
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================
          MODAL DETALLE DE VENTAS CONCRETADAS POR VENDEDOR
      ============================================================ */}
      {sellerSalesHistoryModal && (() => {
        const s = sellerSalesHistoryModal;
        const sellerInvoices = invoices.filter(inv => !isQuoteInvoice(inv) && inv.sellerId === s.id);
        const totalSales = sellerInvoices.reduce((sum, inv) => sum + (inv.totalUsd || 0), 0);

        // Comisión Por Pagar: Facturas cobradas al cliente pero comisión aún no transferida al asesor
        const commissionToPay = sellerInvoices
          .filter(inv => !inv.commissionPaid && inv.status === 'Cobrada')
          .reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);

        // Comisión Ya Pagada: Transferidas / liquidadas al asesor
        const commissionAlreadyPaid = sellerInvoices
          .filter(inv => inv.commissionPaid)
          .reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);

        // Comisión en Créditos: Facturas que el cliente aún debe
        const commissionInCredit = sellerInvoices
          .filter(inv => !inv.commissionPaid && inv.status !== 'Cobrada')
          .reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);

        const averageTicket = sellerInvoices.length > 0 ? totalSales / sellerInvoices.length : 0;

        const filteredInvoices = sellerInvoices.filter(inv => {
          const matchSearch =
            !sellerSalesSearch.trim() ||
            inv.id.toLowerCase().includes(sellerSalesSearch.toLowerCase()) ||
            inv.clientName.toLowerCase().includes(sellerSalesSearch.toLowerCase()) ||
            inv.clientRif.toLowerCase().includes(sellerSalesSearch.toLowerCase());
          const matchStatus =
            sellerSalesStatusFilter === 'Todas' ||
            (sellerSalesStatusFilter === 'PorPagar' && !inv.commissionPaid && inv.status === 'Cobrada') ||
            (sellerSalesStatusFilter === 'Pagada' && inv.commissionPaid) ||
            (sellerSalesStatusFilter === 'Credito' && !inv.commissionPaid && inv.status !== 'Cobrada');
          return matchSearch && matchStatus;
        });

        const filteredTotal = filteredInvoices.reduce((sum, inv) => sum + (inv.totalUsd || 0), 0);
        const filteredCommissions = filteredInvoices.reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);
        const filteredToPay = filteredInvoices
          .filter(inv => !inv.commissionPaid && inv.status === 'Cobrada')
          .reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);
        const filteredPaid = filteredInvoices
          .filter(inv => inv.commissionPaid)
          .reduce((sum, inv) => sum + (inv.commissionUsd || 0), 0);

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] flex flex-col max-h-[90vh]">
              {/* Header del Modal */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B] mb-4 shrink-0">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-[#FF5C1B] flex items-center justify-center shrink-0 border border-orange-200 dark:border-orange-900/40 font-bold text-sm">
                    {s.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-gray-900 dark:text-white">
                        Ventas Concretadas: {s.name}
                      </h3>
                      {s.cedula && (
                        <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-gray-100 dark:bg-[#1E293B] text-gray-600 dark:text-slate-300 font-semibold border border-gray-200 dark:border-[#28354D]">
                          C.I. {s.cedula}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          s.isActive !== false
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
                            : 'bg-gray-100 dark:bg-[#1E293B] text-gray-500 dark:text-slate-400 border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        {s.isActive !== false ? '✓ Asesor Activo' : '✕ Inactivo'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                      Zona Comercial: <strong className="text-gray-700 dark:text-slate-300">{s.zone}</strong> • Comisión Base: <strong className="text-gray-700 dark:text-slate-300">{s.commissionRate}%</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSellerSalesHistoryModal(null)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg transition cursor-pointer"
                    title="Cerrar ventana"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* KPI Cards de Ventas Concretadas y Estado de Comisiones */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 shrink-0">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    Ventas Concretadas ($)
                  </span>
                  <div className="text-base font-bold text-gray-900 dark:text-white font-mono tabular-nums mt-0.5">
                    ${totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500">
                    {sellerInvoices.length} {sellerInvoices.length === 1 ? 'factura emitida' : 'facturas emitidas'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40">
                  <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
                    Comisión Por Pagar ($)
                  </span>
                  <div className="text-base font-bold text-amber-700 dark:text-amber-400 font-mono tabular-nums mt-0.5">
                    ${commissionToPay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400">
                    Cobradas al cliente (Pend. Asesor)
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40">
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                    Comisión Ya Pagada ($)
                  </span>
                  <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
                    ${commissionAlreadyPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                    Transferidas al asesor
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#161F33] border border-gray-200 dark:border-[#28354D]">
                  <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider block">
                    En Créditos ($)
                  </span>
                  <div className="text-base font-bold text-gray-900 dark:text-white font-mono tabular-nums mt-0.5">
                    ${commissionInCredit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500">
                    Por cobrar al cliente
                  </span>
                </div>
              </div>

              {/* Filtros y Buscador dentro del modal */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3 shrink-0">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Buscar por nro. de factura o cliente..."
                    value={sellerSalesSearch}
                    onChange={(e) => setSellerSalesSearch(e.target.value)}
                    className="w-full text-xs pl-9 pr-7 py-2 rounded-lg border border-gray-200 dark:border-[#28354D] bg-gray-50 dark:bg-[#161F33] text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B] transition"
                  />
                  {sellerSalesSearch && (
                    <button
                      type="button"
                      onClick={() => setSellerSalesSearch('')}
                      className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={sellerSalesStatusFilter}
                    onChange={(e) => setSellerSalesStatusFilter(e.target.value as any)}
                    className="text-xs border border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-gray-800 dark:text-white rounded-lg px-2.5 py-1.5 cursor-pointer"
                  >
                    <option value="Todas" className="dark:bg-[#0E1422]">Todas las Ventas</option>
                    <option value="PorPagar" className="dark:bg-[#0E1422]">Por Pagar al Asesor</option>
                    <option value="Pagada" className="dark:bg-[#0E1422]">Ya Pagadas al Asesor</option>
                    <option value="Credito" className="dark:bg-[#0E1422]">En Facturas a Crédito</option>
                  </select>
                </div>
              </div>

              {/* Tabla de Facturas del Vendedor */}
              <div className="overflow-x-auto flex-1 border border-gray-200 dark:border-[#1E293B] rounded-xl overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 z-10 bg-gray-100 dark:bg-[#12192B] text-gray-600 dark:text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200 dark:border-[#1E293B]">
                    <tr>
                      <th className="py-2.5 px-3">Factura</th>
                      <th className="py-2.5 px-3">Fecha</th>
                      <th className="py-2.5 px-3">Cliente Mayorista</th>
                      <th className="py-2.5 px-3">Condición</th>
                      <th className="py-2.5 px-3 text-right">Monto Venta ($)</th>
                      <th className="py-2.5 px-3 text-center">% Com.</th>
                      <th className="py-2.5 px-3 text-right">Comisión ($)</th>
                      <th className="py-2.5 px-3 text-center">Estado Cobranza</th>
                      <th className="py-2.5 px-3 text-center">Pago Comisión</th>
                      <th className="py-2.5 px-3 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#1E293B]">
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-12 text-center text-gray-400 dark:text-slate-500">
                          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          <p className="font-semibold text-xs">No se encontraron ventas para este criterio</p>
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map(inv => (
                        <tr key={inv.id} className="hover:bg-gray-50/70 dark:hover:bg-[#161F33]/40 transition">
                          <td className="py-3 px-3 font-mono tabular-nums font-bold text-gray-900 dark:text-white">
                            {inv.id}
                          </td>
                          <td className="py-3 px-3 text-gray-500 dark:text-slate-400 whitespace-nowrap">
                            {inv.date}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-gray-800 dark:text-slate-200">{inv.clientName}</div>
                            <div className="text-[10px] text-gray-400 dark:text-slate-500 font-mono tabular-nums">{inv.clientRif}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="font-medium text-gray-700 dark:text-slate-300">{inv.paymentCondition}</span>
                            {inv.dueDate && (
                              <div className="text-[10px] text-gray-400 dark:text-slate-500">Vence: {inv.dueDate}</div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-gray-900 dark:text-white font-mono tabular-nums">
                            ${inv.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-3 text-center font-mono tabular-nums text-gray-600 dark:text-slate-400">
                            {inv.commissionRate ?? 0}%
                          </td>
                          <td className="py-3 px-3 text-right font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                            ${(inv.commissionUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                                inv.status === 'Cobrada'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {inv.status === 'Cobrada' ? '✓ Cobrada (Cliente)' : '⏳ Crédito Pendiente'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {inv.commissionPaid ? (
                              <button
                                type="button"
                                onClick={() => handleToggleCommissionPaid(inv)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950/80 dark:hover:bg-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50 cursor-pointer transition shadow-2xs group"
                                title={
                                  inv.commissionPaidAt
                                    ? `Pagada el ${new Date(inv.commissionPaidAt).toLocaleDateString()} a las ${new Date(inv.commissionPaidAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Clic para revertir a pendiente.`
                                    : 'Comisión pagada. Clic para revertir a pendiente.'
                                }
                              >
                                <span className="group-hover:hidden flex items-center gap-1">✓ Pagada</span>
                                <span className="hidden group-hover:flex items-center gap-1 text-red-600 dark:text-red-400">
                                  <RotateCcw className="w-2.5 h-2.5" /> Revertir
                                </span>
                              </button>
                            ) : inv.status === 'Cobrada' ? (
                              <button
                                type="button"
                                onClick={() => handleToggleCommissionPaid(inv)}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500 hover:bg-amber-600 text-white dark:bg-amber-600 dark:hover:bg-amber-500 cursor-pointer transition shadow-2xs active:scale-95"
                                title="Registrar comisión como PAGADA al asesor"
                              >
                                <span>Pagar Comisión</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleCommissionPaid(inv)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 hover:bg-amber-100 text-gray-700 hover:text-amber-800 dark:bg-[#1E293B] dark:hover:bg-amber-950/60 dark:text-slate-300 dark:hover:text-amber-300 border border-gray-300 dark:border-gray-700 cursor-pointer transition active:scale-95"
                                title="Adelantar pago de comisión (aún en factura a crédito)"
                              >
                                <span>Adelantar Pago</span>
                              </button>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setPreviewInvoice(inv)}
                              className="btn-icon"
                              title="Ver factura formal / Imprimir"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer del Modal */}
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-xs shrink-0 flex-wrap gap-2">
                <span className="text-gray-500 dark:text-slate-400">
                  Mostrando <strong className="text-gray-900 dark:text-white font-mono tabular-nums">{filteredInvoices.length}</strong> de <strong className="text-gray-900 dark:text-white font-mono tabular-nums">{sellerInvoices.length}</strong> ventas • Subtotal en lista: <strong className="text-gray-900 dark:text-white font-mono tabular-nums">${filteredTotal.toFixed(2)} USD</strong> (Por Pagar: <strong className="text-amber-600 dark:text-amber-400 font-mono tabular-nums">${filteredToPay.toFixed(2)} USD</strong> • Ya Pagada: <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">${filteredPaid.toFixed(2)} USD</strong>)
                </span>
                <button
                  type="button"
                  onClick={() => setSellerSalesHistoryModal(null)}
                  className="btn-secondary transition cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </>
  );
};

export default ClientSellerModals;
