import React from 'react';
import { BarChart2, BookOpen, Boxes, ChevronLeft, ChevronRight, DollarSign, Download, FileText, Sparkles, TrendingUp, Users, X, Zap } from 'lucide-react';
import type { ModuleId } from '../../types';
import { TOUR_STEPS } from '../../lib/themes';

export type TutorialTabId = 'inventory' | 'invoicing' | 'receiving' | 'cxc' | 'commissions' | 'clients' | 'analytics' | 'rates';

export interface TutorialModalsProps {
  tutorialModalOpen: boolean;
  setTutorialModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  tutorialActiveTab: TutorialTabId;
  setTutorialActiveTab: React.Dispatch<React.SetStateAction<TutorialTabId>>;
  isTourActive: boolean;
  setIsTourActive: React.Dispatch<React.SetStateAction<boolean>>;
  tourStep: number;
  setTourStep: React.Dispatch<React.SetStateAction<number>>;
  setActiveModule: React.Dispatch<React.SetStateAction<ModuleId>>;
  showToast: (msg: string) => void;
}

const TutorialModals: React.FC<TutorialModalsProps> = ({
  tutorialModalOpen,
  setTutorialModalOpen,
  tutorialActiveTab,
  setTutorialActiveTab,
  isTourActive,
  setIsTourActive,
  tourStep,
  setTourStep,
  setActiveModule,
  showToast,
}) => {
  return (
    <>
      {/* ============================================================
          MODAL: CENTRO DE APRENDIZAJE & TUTORIAL INTERACTIVO DEL SISTEMA
      ============================================================ */}
      {tutorialModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] flex flex-col max-h-[92vh]">
            {/* Header del Tutorial */}
            <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B] mb-4 shrink-0">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-[#FF5C1B] flex items-center justify-center shrink-0 border border-orange-200 dark:border-orange-900/40">
                  <BookOpen className="w-5 h-5 text-[#FF5C1B]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-gray-900 dark:text-white">
                      Centro de Aprendizaje & Tutorial del Sistema
                    </h3>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950 text-[#FF5C1B] font-semibold border border-orange-200 dark:border-orange-900/40">
                      Mayorista Sotomayor
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                    Guía práctica paso a paso para dominar cada sección, flujo contable y atajo operativo de la plataforma.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setTutorialModalOpen(false);
                    setTourStep(0);
                    setIsTourActive(true);
                  }}
                  className="px-3.5 py-1.5 bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition shadow-xs cursor-pointer group"
                  title="Iniciar recorrido guiado paso a paso directamente sobre las pantallas del sistema"
                >
                  <Sparkles className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                  <span>Iniciar Tour en Pantalla</span>
                </button>

                <button
                  onClick={() => setTutorialModalOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg transition cursor-pointer"
                  title="Cerrar tutorial"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Cuerpo del Tutorial: Navegación por pestañas + Contenido */}
            <div className="flex flex-col md:flex-row gap-5 flex-1 overflow-hidden">
              {/* Barra lateral de secciones */}
              <div className="w-full md:w-64 shrink-0 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 pr-1 border-b md:border-b-0 md:border-r border-gray-100 dark:border-[#1E293B]">
                {[
                  { id: 'inventory', label: '1. Inventario & Stock', icon: Boxes },
                  { id: 'invoicing', label: '2. Facturación y Ventas', icon: FileText },
                  { id: 'receiving', label: '3. Ingreso de Mercancía', icon: Download },
                  { id: 'cxc', label: '4. Cuentas por Cobrar', icon: DollarSign },
                  { id: 'commissions', label: '5. Comisiones de Asesores', icon: TrendingUp },
                  { id: 'clients', label: '6. Clientes y Aliados', icon: Users },
                  { id: 'analytics', label: '7. Analítica y Reportes', icon: BarChart2 },
                  { id: 'rates', label: '8. Tasas y Atajos Pro', icon: Zap },
                ].map(item => {
                  const Icon = item.icon;
                  const isActive = tutorialActiveTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTutorialActiveTab(item.id as any)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-orange-50 dark:bg-[#161F33] text-[#FF5C1B] border border-orange-200/80 dark:border-[#28354D] font-bold shadow-2xs'
                          : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-[#161F33]/60 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FF5C1B]' : 'text-gray-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Área de Detalle de la Sección Activa */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-xs">
                {/* 1. INVENTARIO */}
                {tutorialActiveTab === 'inventory' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Boxes className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Inventario y Catálogo Mayorista</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Es el corazón operativo del almacén. Permite controlar en tiempo real las existencias físicas, precios en divisas, códigos OEM y márgenes de ganancia.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        ¿Cómo usarlo en el día a día?
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">🔍 Búsqueda Rápida Ultraveloz</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Presiona la tecla <kbd className="font-mono bg-gray-200 dark:bg-gray-700 px-1 rounded">/</kbd> en cualquier lugar. Busca por nombre de repuesto, SKU, marca (ej. CLO, MOOG) o número de parte OEM.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">⚙️ Auditoría y Ajuste de Stock</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Haz clic en el engranaje de cada repuesto para reordenar piezas, auditar stock físico o ver el historial de entradas y salidas de ese ítem.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">🏷️ Precios Mayoristas y Márgenes</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Configura el precio mayorista en $ USD o fija el porcentaje de margen deseado sobre el costo de adquisición. El precio en Bolívares se actualiza al instante con la tasa activa.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">⚠️ Semáforo de Existencias</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Verde para stock óptimo (&gt;10 und), amarillo para stock bajo (&le;10 und) y rojo para piezas agotadas (0 und), facilitando la reposición oportuna.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('inventory');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Ir al Inventario Ahora</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#FF5C1B]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. FACTURACIÓN */}
                {tutorialActiveTab === 'invoicing' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Facturación y Emisión de Documentos</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Genera pedidos mayoristas en segundos. Admite emisión como <strong>Factura</strong>, <strong>Nota de Entrega</strong> o <strong>Cotización</strong> con correlativos correlacionados y formato físico profesional.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Flujo de Emisión Paso a Paso
                      </h5>
                      <div className="space-y-2">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#FF5C1B] text-white font-bold text-[10px] flex items-center justify-center shrink-0">1</span>
                          <div>
                            <strong className="text-gray-900 dark:text-white">Selecciona Cliente y Vendedor:</strong>
                            <p className="text-gray-600 dark:text-slate-300 mt-0.5">Indica a qué aliado comercial va dirigida la venta (se carga su RIF, ciudad y dirección de despacho) y qué asesor recibirá la comisión.</p>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#FF5C1B] text-white font-bold text-[10px] flex items-center justify-center shrink-0">2</span>
                          <div>
                            <strong className="text-gray-900 dark:text-white">Añade Repuestos al Pedido:</strong>
                            <p className="text-gray-600 dark:text-slate-300 mt-0.5">Usa el buscador rápido de ítems. Puedes modificar cantidades y aplicar descuentos mayoristas por renglón.</p>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#FF5C1B] text-white font-bold text-[10px] flex items-center justify-center shrink-0">3</span>
                          <div>
                            <strong className="text-gray-900 dark:text-white">Condición de Pago (Contado o Crédito):</strong>
                            <p className="text-gray-600 dark:text-slate-300 mt-0.5">Si es a crédito (15, 21 o 30 días), la fecha de vencimiento se calcula automáticamente y la deuda viaja de inmediato a Cuentas por Cobrar.</p>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#FF5C1B] text-white font-bold text-[10px] flex items-center justify-center shrink-0">4</span>
                          <div>
                            <strong className="text-gray-900 dark:text-white">Impresión y Envío por WhatsApp:</strong>
                            <p className="text-gray-600 dark:text-slate-300 mt-0.5">Visualiza el formato formal impreso con logo corporativo Sotomayor o envía el resumen estructurado al WhatsApp del cliente con un clic.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('invoicing');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-[#FF5C1B] hover:bg-[#ff4600] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Abrir Constructor de Facturas</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. RECEPCIÓN */}
                {tutorialActiveTab === 'receiving' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Download className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Ingreso de Mercancía y Compras</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Control de entrada de contenedores y compras nacionales de fabricantes. Alimenta automáticamente el stock y recalcula los costos reales de adquisición.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Puntos Clave del Proceso
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📦 Registro de Proveedor y Factura</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Coloca el nombre del fabricante (ej. Cloyes, Federal-Mogul) y el número de Packing List para trazabilidad en auditorías.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">💰 Costos y Nuevos Precios</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Puedes ingresar el costo unitario de llegada y de una vez definir el nuevo precio mayorista que entrará en vigencia.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📊 Totales de Inversión en Vivo</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            La barra inferior consolida la cantidad de piezas y la inversión total del lote en dólares ($) y Bolívares (BCV).
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📋 Historial de Lotes Ingresados</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Consulta en la parte inferior todas las recepciones históricas aprobadas con fecha, piezas y monto total liquidado.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('receiving');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Ir a Recepción de Mercancía</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#FF5C1B]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 4. CXC */}
                {tutorialActiveTab === 'cxc' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Cuentas por Cobrar (CxC) y Cobranzas</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Control riguroso de la cartera de crédito. Permite registrar abonos parciales multimoneda y agilizar la recuperación de liquidez.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Operaciones de Cobranza
                      </h5>
                      <div className="space-y-2">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">💵 Registro de Abonos Multimoneda</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Haz clic en «Abonar» en cualquier factura. Admite pagos en Divisas Efectivo, Pago Móvil (BCV), Transferencias bancarias y Zelle con su número de referencia.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">⏳ Vencimientos y Alertas de Mora</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Las facturas vencidas se destacan con un indicador rojo parpadeante. El sistema calcula los días de retraso automáticamente.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📲 Cobranza por WhatsApp con 1 Clic</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            El botón de WhatsApp genera un mensaje profesional con el total adeudado, monto abonado y saldo pendiente en dólares ($) y bolívares (BCV).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('cxc');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-[#FF5C1B] hover:bg-[#ff4600] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Gestionar Cuentas por Cobrar</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. COMISIONES */}
                {tutorialActiveTab === 'commissions' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Comisiones y Rendimiento de Vendedores</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Cálculo automatizado de comisiones según la política de cobranza efectiva: las comisiones se liberan como liquidables cuando el cliente ha pagado la factura.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Herramientas para Asesores Comerciales
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">🎯 Comisión Liquidable vs Crédito</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            La comisión en verde indica dinero listo para pagar al asesor. La de crédito indica comisiones en espera de cobranza del cliente.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📑 Ver Ventas Concretadas</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Haz clic en «Ver Ventas Concretadas» en la tarjeta del asesor para abrir el expediente con todas sus facturas emitidas, ticket promedio y reimpresión.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">👥 Asesores Activos e Inactivos</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Puedes pausar temporalmente a un vendedor sin perder su historial acumulado de ventas ni sus cortes contables.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">⚡ Exportación de Cortes</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Permite cerrar cortes quincenales o mensuales consolidando los montos en divisas y su equivalente en bolívares.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('commissions');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Ver Comisiones de Vendedores</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#FF5C1B]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 6. CLIENTES */}
                {tutorialActiveTab === 'clients' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Clientes Mayoristas y Blindaje Contable</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Directorio de aliados comerciales con control de líneas de crédito, expediente histórico de facturación y protección contra eliminación accidental.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Características de Seguridad y Gestión
                      </h5>
                      <div className="space-y-2">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📂 Expediente e Historial de Facturas</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            El botón «Historial» en la tarjeta del cliente despliega todas sus facturas históricas, total facturado, total pagado y saldo pendiente auditado.
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">🛡️ Protección contra Eliminación Accidental</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Si un cliente posee facturas emitidas o saldo deudor en CxC, el sistema bloquea su eliminación física para proteger la contabilidad y ofrece un acceso directo a su expediente.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('clients');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-[#FF5C1B] hover:bg-[#ff4600] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Ir a Clientes y Aliados</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 7. ANALÍTICA */}
                {tutorialActiveTab === 'analytics' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <BarChart2 className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Módulo de Estadísticas y Analítica de Negocio</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Tablero ejecutivo de indicadores clave de rendimiento (KPIs), tendencias de facturación, rentabilidad y productos de mayor demanda.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Indicadores Estratégicos
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">📈 Tendencia de Ventas en el Tiempo</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Gráficos interactivos de facturación con filtro de tiempo (Hoy, 7 Días, Mes Actual o Histórico Completo).
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D]">
                          <strong className="text-gray-900 dark:text-white block mb-1">💎 Margen de Rentabilidad Real</strong>
                          <p className="text-gray-600 dark:text-slate-300">
                            Calcula la ganancia bruta restando los costos de reposición al total facturado.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule('analytics');
                          setTutorialModalOpen(false);
                        }}
                        className="px-4 py-2 bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a44] text-white rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Ver Analítica de Negocio</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#FF5C1B]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 8. TASAS Y ATAJOS */}
                {tutorialActiveTab === 'rates' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="p-4 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Tasas Cambiarias, Atajos de Teclado y Temas</span>
                      </h4>
                      <p className="text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                        Herramientas de alta productividad diseñadas para acelerar el trabajo diario de los despachadores y cajeros.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold uppercase tracking-wider text-[11px] text-gray-500 dark:text-slate-400">
                        Atajos de Teclado
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-center justify-between">
                          <span className="text-gray-700 dark:text-slate-300">Buscador global rápido:</span>
                          <kbd className="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700 font-mono text-[11px] font-bold">/</kbd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-center justify-between">
                          <span className="text-gray-700 dark:text-slate-300">Cerrar modales o ventanas:</span>
                          <kbd className="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700 font-mono text-[11px] font-bold">Esc</kbd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-center justify-between">
                          <span className="text-gray-700 dark:text-slate-300">Confirmar o añadir en listas:</span>
                          <kbd className="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700 font-mono text-[11px] font-bold">Enter</kbd>
                        </div>
                        <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-[#161F33] border border-gray-200/80 dark:border-[#28354D] flex items-center justify-between">
                          <span className="text-gray-700 dark:text-slate-300">Cambiar esquema de color:</span>
                          <span className="text-[11px] text-[#FF5C1B] font-bold">Paleta en Sidebar</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer del Modal */}
            <div className="pt-4 mt-4 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-xs shrink-0">
              <span className="text-gray-400 dark:text-slate-500">
                ¿Prefieres un tour interactivo en vivo? Presiona <strong>«Iniciar Tour en Pantalla»</strong> arriba a la derecha.
              </span>
              <button
                type="button"
                onClick={() => setTutorialModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-[#161F33] hover:bg-gray-200 dark:hover:bg-[#1e2a44] text-gray-800 dark:text-white font-semibold transition cursor-pointer"
              >
                Cerrar Guía
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          RECORRIDO GUIADO EN VIVO (WALKTHROUGH TOUR FLOTANTE)
      ============================================================ */}
      {isTourActive && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 pointer-events-none animate-fadeIn">
          <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-xl w-full p-5 shadow-2xl border-2 border-[#FF5C1B] pointer-events-auto flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-[#FF5C1B] font-bold text-[10px] uppercase tracking-wider">
                  {TOUR_STEPS[tourStep].badge}
                </span>
                <span className="text-xs text-gray-400 dark:text-slate-500 font-mono">
                  Paso {tourStep + 1} de {TOUR_STEPS.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsTourActive(false);
                  setTourStep(0);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs cursor-pointer font-semibold"
                title="Cerrar recorrido guiado"
              >
                ✕ Saltar Tour
              </button>
            </div>

            <div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF5C1B]" />
                <span>{TOUR_STEPS[tourStep].title}</span>
              </h4>
              <p className="text-xs font-semibold text-[#FF5C1B] mt-0.5">
                {TOUR_STEPS[tourStep].subtitle}
              </p>
              <p className="text-xs text-gray-600 dark:text-slate-300 mt-2 leading-relaxed">
                {TOUR_STEPS[tourStep].description}
              </p>
            </div>

            {/* Barra de Progreso */}
            <div className="w-full bg-gray-100 dark:bg-[#1E293B] h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#FF5C1B] h-full rounded-full transition-all duration-300"
                style={{ width: `${((tourStep + 1) / TOUR_STEPS.length) * 100}%` }}
              />
            </div>

            {/* Controles de Navegación del Tour */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsTourActive(false);
                  setTutorialModalOpen(true);
                }}
                className="text-xs text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white underline cursor-pointer"
              >
                Ver Manual Completo
              </button>

              <div className="flex items-center gap-2">
                {tourStep > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const prev = tourStep - 1;
                      setTourStep(prev);
                      const mod = TOUR_STEPS[prev].targetModule;
                      if (mod) setActiveModule(mod);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#28354D] text-gray-700 dark:text-slate-200 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer flex items-center gap-1 transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Anterior</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (tourStep < TOUR_STEPS.length - 1) {
                      const next = tourStep + 1;
                      setTourStep(next);
                      const mod = TOUR_STEPS[next].targetModule;
                      if (mod) setActiveModule(mod);
                    } else {
                      setIsTourActive(false);
                      setTourStep(0);
                      showToast('¡Has completado el recorrido guiado de Repuestos Sotomayor!');
                    }
                  }}
                  className="px-4 py-1.5 rounded-lg bg-[#FF5C1B] hover:bg-[#ff4600] text-white text-xs font-bold cursor-pointer flex items-center gap-1 transition shadow-xs"
                >
                  <span>{tourStep === TOUR_STEPS.length - 1 ? '¡Finalizar Tour!' : 'Siguiente'}</span>
                  {tourStep < TOUR_STEPS.length - 1 && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TutorialModals;
