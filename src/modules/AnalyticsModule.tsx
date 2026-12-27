import React from 'react';
import { Award, BarChart2, Boxes, DollarSign, Percent, PieChart, Target, TrendingUp, Users, Wallet } from 'lucide-react';
import type { AnalyticsData, Seller } from '../types';
import { formatCurrency } from '../lib/formatters';

export interface AnalyticsModuleProps {
  analyticsTimeRange: 'today' | '7days' | 'month' | 'all';
  setAnalyticsTimeRange: React.Dispatch<React.SetStateAction<'today' | '7days' | 'month' | 'all'>>;
  analyticsCurrency: 'USD' | 'VED';
  setAnalyticsCurrency: React.Dispatch<React.SetStateAction<'USD' | 'VED'>>;
  analyticsData: AnalyticsData;
  bcvRate: number;
  sellers: Seller[];
  hoveredTrendIdx: number | null;
  setHoveredTrendIdx: React.Dispatch<React.SetStateAction<number | null>>;
}

const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({
  analyticsTimeRange,
  setAnalyticsTimeRange,
  analyticsCurrency,
  setAnalyticsCurrency,
  analyticsData,
  bcvRate,
  sellers,
  hoveredTrendIdx,
  setHoveredTrendIdx,
}) => {
  return (
          <main className="flex-1 px-8 py-6 overflow-y-auto bg-[#F8F9FA] dark:bg-[#0B0F17] transition-colors">
            {/* Header del módulo con selector de rango de fechas y moneda */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
                    Estadísticas y Analítica Comercial
                  </h1>
                  <span className="soft-badge-emerald">
                    En Vivo
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Métricas ejecutivas de rentabilidad real, facturación mayorista, rotación de repuestos y cartera.
                </p>
              </div>

              {/* Controles de Rango de Fechas y Moneda */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Selector de Rango de Fecha */}
                <div className="flex items-center bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-lg p-1 shadow-2xs">
                  <button
                    onClick={() => setAnalyticsTimeRange('today')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      analyticsTimeRange === 'today'
                        ? 'bg-[#FF5C1B] text-white shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Hoy
                  </button>
                  <button
                    onClick={() => setAnalyticsTimeRange('7days')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      analyticsTimeRange === '7days'
                        ? 'bg-[#FF5C1B] text-white shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Últimos 7 Días
                  </button>
                  <button
                    onClick={() => setAnalyticsTimeRange('month')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      analyticsTimeRange === 'month'
                        ? 'bg-[#FF5C1B] text-white shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Este Mes
                  </button>
                  <button
                    onClick={() => setAnalyticsTimeRange('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      analyticsTimeRange === 'all'
                        ? 'bg-[#FF5C1B] text-white shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Todo el Histórico
                  </button>
                </div>

                {/* Selector de Moneda */}
                <div className="flex items-center bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-lg p-1 shadow-2xs">
                  <button
                    onClick={() => setAnalyticsCurrency('USD')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                      analyticsCurrency === 'USD'
                        ? 'bg-[#1E293B] dark:bg-white text-white dark:text-gray-900 shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>USD</span>
                  </button>
                  <button
                    onClick={() => setAnalyticsCurrency('VED')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                      analyticsCurrency === 'VED'
                        ? 'bg-[#1E293B] dark:bg-white text-white dark:text-gray-900 shadow-xs'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <span>Bs.</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4 TARJETAS KPI EJECUTIVAS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* KPI 1: Facturación Total */}
              <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-4 shadow-2xs relative overflow-hidden group hover:border-[#10B981]/50 transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                    Facturación Total
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-mono tabular-nums font-bold text-gray-900 dark:text-white tracking-tight">
                  {analyticsCurrency === 'USD'
                    ? `$ ${analyticsData.totalBilledUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : `Bs. ${analyticsData.totalBilledBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </div>
                <div className="text-[11px] font-mono tabular-nums font-medium text-gray-400 dark:text-slate-400 mt-1">
                  {analyticsCurrency === 'USD'
                    ? `≈ Bs. ${analyticsData.totalBilledBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`
                    : `≈ $ ${analyticsData.totalBilledUsd.toFixed(2)} USD`}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{analyticsData.filteredInvoices.length} facturas</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {analyticsData.totalUnitsSold} repuestos
                  </span>
                </div>
              </div>

              {/* KPI 2: Margen Bruto de Ganancia Real */}
              <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-4 shadow-2xs relative overflow-hidden group hover:border-[#FF5C1B]/50 transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                    Margen Bruto de Ganancia Real
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-[#FF5C1B] flex items-center justify-center">
                    <Percent className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <div className={`text-2xl font-bold font-mono tabular-nums tracking-tight ${
                    analyticsData.totalGrossProfitUsd < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-gray-900 dark:text-white'
                  }`}>
                    {formatCurrency(analyticsData.totalGrossProfitUsd, analyticsCurrency, bcvRate)}
                  </div>
                  <span className={`text-xs font-mono tabular-nums font-extrabold px-1.5 py-0.5 rounded ${
                    analyticsData.totalGrossProfitUsd < 0
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                      : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                  }`}>
                    {analyticsData.grossMarginPct.toFixed(1)}%
                  </span>
                </div>
                <div className="text-[11px] font-medium text-gray-400 dark:text-slate-400 mt-1">
                  Ganancia neta sin IVA sobre costo real
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                  <span>Costo Mercancía (COGS):</span>
                  <span className="font-mono tabular-nums font-semibold text-gray-700 dark:text-slate-200">
                    {formatCurrency(analyticsData.totalCostUsd, analyticsCurrency, bcvRate)}
                  </span>
                </div>
              </div>

              {/* KPI 3: Ticket Promedio por Factura */}
              <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-4 shadow-2xs relative overflow-hidden group hover:border-sky-500/50 transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                    Ticket Promedio
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-mono tabular-nums font-bold text-gray-900 dark:text-white tracking-tight">
                  {analyticsCurrency === 'USD'
                    ? `$ ${analyticsData.avgTicketUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : `Bs. ${(analyticsData.avgTicketUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </div>
                <div className="text-[11px] font-mono tabular-nums font-medium text-gray-400 dark:text-slate-400 mt-1">
                  {analyticsCurrency === 'USD'
                    ? `≈ Bs. ${(analyticsData.avgTicketUsd * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2 })}`
                    : `≈ $ ${analyticsData.avgTicketUsd.toFixed(2)} USD`}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                  <span>Promedio por factura:</span>
                  <span className="font-mono tabular-nums font-semibold text-sky-600 dark:text-sky-400">
                    {analyticsData.filteredInvoices.length > 0 ? (analyticsData.totalUnitsSold / analyticsData.filteredInvoices.length).toFixed(1) : 0} unds
                  </span>
                </div>
              </div>

              {/* KPI 4: Valoración del Almacén Mayorista */}
              <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-4 shadow-2xs relative overflow-hidden group hover:border-slate-400/50 transition">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                    Almacén Mayorista (Venta)
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#161F33] text-slate-700 dark:text-slate-300 flex items-center justify-center">
                    <Boxes className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-mono tabular-nums font-bold text-gray-900 dark:text-white tracking-tight">
                  {analyticsCurrency === 'USD'
                    ? `$ ${analyticsData.inventoryValSale.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : `Bs. ${(analyticsData.inventoryValSale * bcvRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </div>
                <div className="text-[11px] font-medium font-mono tabular-nums text-gray-400 dark:text-slate-400 mt-1">
                  A Costo: {formatCurrency(analyticsData.inventoryValCost, analyticsCurrency, bcvRate)}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
                  <span>Stock actual:</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                    {analyticsData.totalWholesaleUnits} unds ({analyticsData.wholesaleActiveCount} SKUs)
                  </span>
                </div>
              </div>
            </div>

            {/* FILA 1: Top Repuestos Más Vendidos + Ventas por Categoría */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
              {/* TOP REPUESTOS MÁS VENDIDOS (7 COLS) */}
              <div className="lg:col-span-7 bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#FF5C1B]" />
                      <span>Top Repuestos con Mayor Rotación y Ganancia</span>
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">
                      Unidades despachadas, facturación e impacto en margen bruto en el período
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-[#1E293B] text-gray-600 dark:text-slate-300">
                    Top {analyticsData.topProducts.length}
                  </span>
                </div>

                {analyticsData.topProducts.length === 0 ? (
                  <div className="py-12 text-center text-gray-400 dark:text-slate-500 text-xs">
                    No se registran ventas de repuestos en este rango de fechas.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {analyticsData.topProducts.map((p, idx) => {
                      const barPct = Math.max(8, (p.units / analyticsData.maxUnitsSold) * 100);
                      const marginPct = p.revenue > 0 ? (p.profit / p.revenue) * 100 : 0;
                      return (
                        <div key={p.sku || idx} className="group p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-[#1a253c] transition border border-transparent hover:border-gray-100 dark:hover:border-[#28354D]">
                          <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-5 h-5 rounded-md flex items-center justify-center font-extrabold text-[10px] shrink-0 ${
                                idx === 0
                                  ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
                                  : idx === 1
                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600'
                                  : idx === 2
                                  ? 'bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-700'
                                  : 'bg-gray-100 dark:bg-[#1E293B] text-gray-600 dark:text-slate-400'
                              }`}>
                                #{idx + 1}
                              </span>
                              <span className="font-mono tabular-nums text-[11px] font-bold text-[#FF5C1B] shrink-0">
                                {p.sku}
                              </span>
                              <span className="font-semibold text-gray-900 dark:text-white truncate" title={p.name}>
                                {p.name}
                              </span>
                            </div>
                            <div className="text-right shrink-0 flex items-center gap-3">
                              <div className="text-right">
                                <div className="font-mono tabular-nums font-bold text-gray-900 dark:text-white text-xs">
                                  {formatCurrency(p.revenue, analyticsCurrency, bcvRate)}
                                </div>
                                <div className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-slate-400">
                                  {p.units} unds
                                </div>
                              </div>
                              <span className={`text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded border ${
                                p.profit < 0
                                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/40'
                                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
                              }`}>
                                {p.profit >= 0 ? '+' : ''}{formatCurrency(p.profit, analyticsCurrency, bcvRate)} ({marginPct.toFixed(0)}%)
                              </span>
                            </div>
                          </div>

                          {/* Barra visual de unidades vendidas */}
                          <div className="w-full h-2 bg-gray-100 dark:bg-[#1E293B] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#FF5C1B] to-amber-400 transition-all duration-500"
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* DESGLOSE POR CATEGORÍA DE REPUESTOS (5 COLS) */}
              <div className="lg:col-span-5 bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-blue-500" />
                        <span>Ventas por Categoría de Repuesto</span>
                      </h2>
                      <p className="text-[11px] text-gray-500 dark:text-slate-400">
                        Distribución porcentual de facturación por línea técnica
                      </p>
                    </div>
                  </div>

                  {analyticsData.categorySales.length === 0 ? (
                    <div className="py-12 text-center text-gray-400 dark:text-slate-500 text-xs">
                      Sin datos para mostrar en este período.
                    </div>
                  ) : (
                    <>
                      {/* Gráfico Donut SVG Nativo */}
                      <div className="flex items-center justify-center my-3 relative">
                        <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 120 120">
                          {(() => {
                            const radius = 45;
                            const circumference = 2 * Math.PI * radius;
                            let currentOffset = 0;
                            return analyticsData.categorySales.map((cat) => {
                              const strokeLength = (cat.percentage / 100) * circumference;
                              const strokeDasharray = `${strokeLength} ${circumference - strokeLength}`;
                              const strokeDashoffset = -currentOffset;
                              currentOffset += strokeLength;
                              return (
                                <circle
                                  key={cat.name}
                                  cx="60"
                                  cy="60"
                                  r={radius}
                                  fill="transparent"
                                  stroke={cat.color}
                                  strokeWidth="16"
                                  strokeDasharray={strokeDasharray}
                                  strokeDashoffset={strokeDashoffset}
                                  className="transition-all duration-500 hover:opacity-80"
                                />
                              );
                            });
                          })()}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-[10px] text-gray-400 dark:text-slate-400 font-medium">Líder</span>
                          <span className="text-xs font-bold text-gray-900 dark:text-white">
                            {analyticsData.categorySales[0]?.percentage.toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      {/* Leyenda interactiva */}
                      <div className="space-y-2 mt-4">
                        {analyticsData.categorySales.map((cat) => (
                          <div key={cat.name} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: cat.color }}
                              />
                              <span className="font-semibold text-gray-700 dark:text-slate-300 truncate">
                                {cat.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono tabular-nums font-bold text-gray-900 dark:text-white">
                                {formatCurrency(cat.amount, analyticsCurrency, bcvRate)}
                              </span>
                              <span className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-slate-400 w-10 text-right">
                                {cat.percentage.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* FILA 2: Rendimiento por Vendedor + Salud de Cobranza & Top Clientes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
              {/* RENDIMIENTO POR VENDEDOR (6 COLS) */}
              <div className="lg:col-span-6 bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-emerald-500" />
                      <span>Rendimiento Comercial por Asesor</span>
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">
                      Facturación alcanzada, comisiones y efectividad de cobro
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                    {analyticsData.sellersRanking.length} Asesores
                  </span>
                </div>

                {analyticsData.sellersRanking.length === 0 ? (
                  <div className="py-12 text-center text-gray-400 dark:text-slate-500 text-xs">
                    No hay asesores con actividad registrada en este período.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {analyticsData.sellersRanking.map((s) => {
                      const sellerObj = sellers.find(item => item.id === s.id);
                      const barPct = Math.max(8, (s.totalUsd / analyticsData.maxSellerSales) * 100);
                      const collectionRate = s.totalUsd > 0 ? (s.paidUsd / s.totalUsd) * 100 : 0;
                      return (
                        <div key={s.id} className="p-3 rounded-lg bg-slate-50/80 dark:bg-[#12192B] border border-slate-100 dark:border-[#1E293B]">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-slate-900 dark:bg-[#FF5C1B]/15 text-white dark:text-[#FF5C1B] border border-transparent dark:border-[#FF5C1B]/30 flex items-center justify-center font-bold text-xs shrink-0">
                                {s.name.charAt(0)}
                              </div>
                            <div>
                              <div className="font-bold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
                                <span>{s.name}</span>
                                <span className="text-[10px] font-normal text-gray-400 dark:text-slate-400">
                                  ({sellerObj?.zone || 'Nacional'})
                                </span>
                              </div>
                              <div className="text-[10px] text-gray-500 dark:text-slate-400">
                                {s.invoicesCount} facturas emitidas
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono tabular-nums font-bold text-sm text-gray-900 dark:text-white">
                              {formatCurrency(s.totalUsd, analyticsCurrency, bcvRate)}
                            </div>
                            <div className="text-[10px] font-mono tabular-nums text-[#FF5C1B] font-semibold">
                              Comisión: {formatCurrency(s.commissionUsd, analyticsCurrency, bcvRate)}
                            </div>
                          </div>
                        </div>

                        {/* Barra de progreso de facturación */}
                        <div className="w-full h-1.5 bg-gray-200 dark:bg-[#161F33] rounded-full overflow-hidden mb-2">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                            style={{ width: `${barPct}%` }}
                          />
                        </div>

                        {/* Micro-métrica de Cobranza */}
                        <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-slate-400">
                          <span>Efectividad Cobranza:</span>
                          <span className={`font-mono tabular-nums font-semibold ${collectionRate >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            {collectionRate.toFixed(0)}% cobrado ({formatCurrency(s.pendingUsd, analyticsCurrency, bcvRate)} pend.)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                )}
              </div>

              {/* SALUD DE COBRANZA & CARTERA DE CLIENTES (6 COLS) */}
              <div className="lg:col-span-6 space-y-5">
                {/* SALUD DE COBRANZA */}
                <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Salud de Cobranza (Cartera CxC)</span>
                      </h2>
                      <p className="text-[11px] text-gray-500 dark:text-slate-400">
                        Estado del flujo de caja sobre el monto facturado
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
                      {analyticsData.totalBilledUsd > 0
                        ? `${((analyticsData.totalCollectedUsd / analyticsData.totalBilledUsd) * 100).toFixed(0)}% Efectivo`
                        : '0%'}
                    </span>
                  </div>

                  {/* Barra segmentada */}
                  <div className="w-full h-3 bg-gray-100 dark:bg-[#1E293B] rounded-full overflow-hidden flex mb-3">
                    <div
                      title={`Cobrado: ${formatCurrency(analyticsData.totalCollectedUsd, analyticsCurrency, bcvRate)}`}
                      className="bg-emerald-500 h-full transition-all duration-500"
                      style={{
                        width: `${analyticsData.totalBilledUsd > 0 ? (analyticsData.totalCollectedUsd / analyticsData.totalBilledUsd) * 100 : 0}%`
                      }}
                    />
                    <div
                      title={`Pendiente Corriente: ${formatCurrency(Math.max(0, analyticsData.totalPendingUsd - analyticsData.totalOverdueUsd), analyticsCurrency, bcvRate)}`}
                      className="bg-amber-400 h-full transition-all duration-500"
                      style={{
                        width: `${analyticsData.totalBilledUsd > 0 ? (Math.max(0, analyticsData.totalPendingUsd - analyticsData.totalOverdueUsd) / analyticsData.totalBilledUsd) * 100 : 0}%`
                      }}
                    />
                    <div
                      title={`Vencido: ${formatCurrency(analyticsData.totalOverdueUsd, analyticsCurrency, bcvRate)}`}
                      className="bg-red-500 h-full transition-all duration-500"
                      style={{
                        width: `${analyticsData.totalBilledUsd > 0 ? (analyticsData.totalOverdueUsd / analyticsData.totalBilledUsd) * 100 : 0}%`
                      }}
                    />
                  </div>

                  {/* Tres bloques numéricos */}
                  <div className="grid grid-cols-3 gap-2 text-center pt-2">
                    <div className="p-2 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">Cobrado Real</div>
                      <div className="text-xs font-mono tabular-nums font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
                        {formatCurrency(analyticsData.totalCollectedUsd, analyticsCurrency, bcvRate)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
                      <div className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">Crédito Vigente</div>
                      <div className="text-xs font-mono tabular-nums font-bold text-amber-900 dark:text-amber-200 mt-0.5">
                        {formatCurrency(Math.max(0, analyticsData.totalPendingUsd - analyticsData.totalOverdueUsd), analyticsCurrency, bcvRate)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-red-50/60 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40">
                      <div className="text-[10px] text-red-700 dark:text-red-400 font-semibold">Saldo Vencido</div>
                      <div className="text-xs font-mono tabular-nums font-bold text-red-900 dark:text-red-200 mt-0.5">
                        {formatCurrency(analyticsData.totalOverdueUsd, analyticsCurrency, bcvRate)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CONCENTRACIÓN DE VENTAS POR CLIENTE */}
                <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#FF5C1B]" />
                        <span>Top Clientes Mayoristas</span>
                      </h2>
                      <p className="text-[11px] text-gray-500 dark:text-slate-400">
                        Concentración de compras y volumen por cliente aliado
                      </p>
                    </div>
                  </div>

                  {analyticsData.topClients.length === 0 ? (
                    <div className="py-8 text-center text-gray-400 dark:text-slate-500 text-xs">
                      No hay compras de clientes registradas en este período.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {analyticsData.topClients.map((cli, idx) => {
                        const sharePct = analyticsData.totalBilledUsd > 0 ? (cli.totalUsd / analyticsData.totalBilledUsd) * 100 : 0;
                        return (
                          <div key={cli.rif || idx} className="flex items-center justify-between text-xs p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#161F33] transition">
                            <div className="min-w-0 pr-2">
                              <div className="font-semibold text-gray-900 dark:text-white truncate">
                                {cli.name}
                              </div>
                              <div className="text-[10px] text-gray-400 dark:text-slate-400 font-mono tabular-nums">
                                {cli.rif} · {cli.invoicesCount} facturas
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono tabular-nums font-bold text-gray-900 dark:text-white">
                                {formatCurrency(cli.totalUsd, analyticsCurrency, bcvRate)}
                              </div>
                              <span className="text-[10px] font-mono tabular-nums text-[#FF5C1B] font-semibold">
                                {sharePct.toFixed(1)}% total
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* FILA 3: Evolución Cronológica de Ventas (Interactive SVG Daily Bar Chart) */}
            <div className="bg-white dark:bg-[#0E1422] border border-slate-200 dark:border-[#1E293B] rounded-xl p-5 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#FF5C1B]" />
                    <span>Evolución Cronológica de Facturación</span>
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Histórico diario interactivo de ventas mayoristas emitidas
                  </p>
                </div>
                {hoveredTrendIdx !== null && analyticsData.dailyTrend[hoveredTrendIdx] && (
                  <div className="text-xs px-3 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/40 text-gray-900 dark:text-white flex items-center gap-2 animate-fadeIn">
                    <span className="font-mono tabular-nums text-[#FF5C1B] font-bold">
                      {analyticsData.dailyTrend[hoveredTrendIdx].date}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(analyticsData.dailyTrend[hoveredTrendIdx].amount, analyticsCurrency, bcvRate)}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-gray-400 dark:text-slate-400">
                      ({formatCurrency(analyticsData.dailyTrend[hoveredTrendIdx].amount, analyticsCurrency === 'USD' ? 'VED' : 'USD', bcvRate)})
                    </span>
                  </div>
                )}
              </div>

              {analyticsData.dailyTrend.length === 0 ? (
                <div className="py-12 text-center text-gray-400 dark:text-slate-500 text-xs">
                  Sin facturas emitidas en el rango seleccionado.
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <div className="min-w-[500px] h-44 relative flex items-end justify-between gap-2 pt-6 pb-6 px-4">
                    {/* Líneas guía sutiles horizontales */}
                    <div className="absolute inset-x-4 top-6 border-b border-gray-100 dark:border-[#1E293B] pointer-events-none" />
                    <div className="absolute inset-x-4 top-20 border-b border-gray-100 dark:border-[#1E293B] pointer-events-none" />
                    <div className="absolute inset-x-4 bottom-6 border-b border-gray-200 dark:border-[#28354D] pointer-events-none" />

                    {analyticsData.dailyTrend.map((d, i) => {
                      const heightPct = Math.max(12, (d.amount / analyticsData.maxDailyAmount) * 100);
                      const isHovered = hoveredTrendIdx === i;
                      return (
                        <div
                          key={d.date}
                          className="flex-1 flex flex-col items-center h-full justify-end relative group cursor-pointer"
                          onMouseEnter={() => setHoveredTrendIdx(i)}
                          onMouseLeave={() => setHoveredTrendIdx(null)}
                        >
                          {/* Monto flotante en hover */}
                          {isHovered && (
                            <div className="absolute -top-7 bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap z-10 animate-fadeIn">
                              ${d.amount.toFixed(0)}
                            </div>
                          )}

                          {/* Barra de altura proporcional */}
                          <div
                            className={`w-full max-w-[42px] rounded-t-lg transition-all duration-300 ${
                              isHovered
                                ? 'bg-gradient-to-t from-[#FF5C1B] to-amber-300 shadow-md scale-105'
                                : 'bg-gradient-to-t from-[#FF5C1B] to-orange-400 hover:opacity-90'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />

                          {/* Etiqueta de fecha */}
                          <div className="text-[10px] font-mono tabular-nums text-gray-500 dark:text-slate-400 mt-2 truncate">
                            {d.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </main>
  );
};

export default AnalyticsModule;
