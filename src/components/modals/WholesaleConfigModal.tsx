import React, { useState } from 'react';
import { X, Check, Sparkles, Store } from 'lucide-react';
import type { Product } from '../../types';
import { getProductSystem } from '../../lib/supabase';

// ==========================================
// MODAL: CONFIGURACIÓN DE REPUESTO MAYORISTA
// ==========================================
interface WholesaleConfigModalProps {
  product: Product;
  bcvRate: number;
  activeRateLabel: string;
  onClose: () => void;
  onSave: (
    id: string,
    updates: {
      isWholesale: boolean;
      wholesaleStock: number;
      wholesaleCost: number;
      wholesalePrice: number;
      minStock: number;
    }
  ) => void;
}

const WholesaleConfigModal: React.FC<WholesaleConfigModalProps> = ({
  product,
  bcvRate,
  activeRateLabel,
  onClose,
  onSave,
}) => {
  const [isWholesale, setIsWholesale] = useState<boolean>(product.isWholesale ?? false);
  const [wholesaleStock, setWholesaleStock] = useState<number>(product.wholesaleStock ?? product.stock ?? 0);
  const [wholesaleCost, setWholesaleCost] = useState<number>(product.wholesaleCost ?? product.cost ?? 0);
  const [wholesalePrice, setWholesalePrice] = useState<number>(product.wholesalePrice ?? product.price ?? 0);
  const [minStock, setMinStock] = useState<number>(product.minStock ?? 2);

  const profit = wholesalePrice - wholesaleCost;
  const isLoss = profit < 0;
  const marginPercent =
    wholesalePrice > 0
      ? ((profit / wholesalePrice) * 100).toFixed(1)
      : '0.0';
  const priceBs = (wholesalePrice * bcvRate).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const retailPrice = product.retailPrice ?? 0;
  const retailSavings = retailPrice > wholesalePrice ? retailPrice - wholesalePrice : 0;
  const retailSavingsPercent =
    retailPrice > 0 && retailSavings > 0
      ? ((retailSavings / retailPrice) * 100).toFixed(1)
      : null;

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0E1422] rounded-xl max-w-xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] text-gray-900 dark:text-slate-100 my-8">
        {/* Cabecera */}
        <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-[#FF5C1B]/15 border border-orange-200 dark:border-[#FF5C1B]/30 flex items-center justify-center text-[#FF5C1B]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                Configuración de Repuesto Mayorista
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Parámetros exclusivos para la venta, facturación y catálogo al mayor
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-white rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ficha del Producto */}
        <div className="mt-4 p-3.5 bg-gray-50 dark:bg-[#161F33] rounded-xl border border-gray-200/80 dark:border-[#28354D] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-12 h-12 rounded-lg object-contain bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#28354D] p-1 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-[#FF5C1B]/20 text-[#FF5C1B] font-bold flex items-center justify-center text-xs shrink-0">
                {product.supplier?.substring(0, 3).toUpperCase() || 'REP'}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded bg-gray-200 dark:bg-[#0B0F17] text-gray-800 dark:text-orange-400 border border-transparent dark:border-[#28354D]">
                  {product.sku}
                </span>
                {product.supplierLogo ? (
                  <div
                    title={product.supplier}
                    className="w-16 h-6 rounded bg-white border border-gray-200 dark:border-[#28354D] p-0.5 flex items-center justify-center shadow-2xs shrink-0 cursor-default"
                  >
                    <img
                      src={product.supplierLogo}
                      alt={product.supplier}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                        const fallback = (e.currentTarget.nextElementSibling as HTMLElement);
                        if (fallback) fallback.style.display = 'inline-block';
                      }}
                    />
                    <span className="hidden text-[10px] font-bold text-gray-700">{product.supplier}</span>
                  </div>
                ) : (
                  <span
                    title={product.supplier}
                    className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded border ${
                      product.supplierColor || 'border-gray-300 dark:border-[#28354D] text-gray-700 dark:text-slate-300 bg-gray-100 dark:bg-[#0B0F17]'
                    }`}
                  >
                    <span>{product.supplier}</span>
                  </span>
                )}
              </div>
              <h4 className="font-bold text-xs text-gray-900 dark:text-white truncate mt-1">
                {product.name}
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                Sistema: <span className="font-medium text-gray-700 dark:text-slate-300">{getProductSystem(product)}</span>
                {product.location && !product.location.toLowerCase().includes('almacén principal') && (
                  <>
                    {' • '}Ubicación:{' '}
                    <span className="font-medium text-gray-700 dark:text-slate-300">{product.location}</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Referencia Detal del Cotizador */}
        <div className="mt-3.5 p-3 bg-blue-50/60 dark:bg-[#161F33] rounded-xl border border-blue-100 dark:border-[#28354D]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5" />
              Referencia Actual en Cotizador Sotomayor (Detal)
            </span>
            <span className="text-[10px] font-medium text-blue-600 dark:text-blue-300 bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded border border-transparent dark:border-blue-800">
              Base de Datos Supabase
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/80 dark:bg-[#0E1422] p-2 rounded-lg border border-blue-100 dark:border-[#28354D]">
              <div className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Stock Detal</div>
              <div className="text-xs font-bold text-gray-800 dark:text-white">{product.retailStock ?? 0} uds</div>
            </div>
            <div className="bg-white/80 dark:bg-[#0E1422] p-2 rounded-lg border border-blue-100 dark:border-[#28354D]">
              <div className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Costo Detal</div>
              <div className="text-xs font-bold text-gray-800 dark:text-slate-200 font-mono tabular-nums">
                ${(product.retailCost ?? 0).toFixed(2)}
              </div>
            </div>
            <div className="bg-white/80 dark:bg-[#0E1422] p-2 rounded-lg border border-blue-100 dark:border-[#28354D]">
              <div className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Precio Detal (PVP)</div>
              <div className="text-xs font-bold text-blue-800 dark:text-blue-400 font-mono tabular-nums">
                ${(product.retailPrice ?? 0).toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Switch Principal: Habilitar en Mayorista */}
        <div
          className={`mt-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
            isWholesale
              ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20'
              : 'border-gray-200 dark:border-[#28354D] bg-white dark:bg-[#161F33]'
          }`}
          onClick={() => setIsWholesale(!isWholesale)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsWholesale(!isWholesale);
                }}
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  isWholesale ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    isWholesale ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
              <div>
                <span
                  className={`text-xs font-bold ${
                    isWholesale ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-700 dark:text-slate-300'
                  }`}
                >
                  {isWholesale ? 'DISPONIBLE EN CANAL MAYORISTA' : 'NO DISPONIBLE EN MAYORISTA'}
                </span>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  {isWholesale
                    ? 'Este repuesto está activo para pedidos al mayor, cotizaciones y facturas mayoristas.'
                    : 'Repuesto exclusivo para el Cotizador detal. Oculto para clientes y vendedores mayoristas.'}
                </p>
              </div>
            </div>
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                isWholesale
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-gray-100 dark:bg-[#0B0F17] text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-[#28354D]'
              }`}
            >
              {isWholesale ? 'Habilitado' : 'Deshabilitado'}
            </span>
          </div>
        </div>

        {/* Inputs de Valores Mayoristas */}
        <div className="mt-4 grid grid-cols-2 gap-3.5 text-xs">
          {/* Stock Mayorista */}
          <div>
            <label className="block font-bold text-gray-700 dark:text-slate-300 mb-1">
              Stock Mayorista (Unidades)
            </label>
            <input
              type="number"
              min="0"
              value={wholesaleStock}
              onChange={(e) => setWholesaleStock(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-white dark:bg-[#161F33] border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
            />
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
              Stock físico destinado exclusivamente a ventas al mayor.
            </p>
          </div>

          {/* Stock Mínimo Alerta */}
          <div>
            <label className="block font-bold text-gray-700 dark:text-slate-300 mb-1">
              Stock Mínimo (Alerta de Reorden)
            </label>
            <input
              type="number"
              min="0"
              value={minStock}
              onChange={(e) => setMinStock(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-white dark:bg-[#161F33] border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
            />
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
              Umbral para notificar stock crítico al mayor.
            </p>
          </div>

          {/* Costo Real Mayorista */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-gray-700 dark:text-slate-300">Costo Real Mayorista ($ USD)</label>
              <span className="text-[10px] font-bold font-mono tabular-nums px-1.5 py-0.5 rounded bg-gray-100 dark:bg-[#0B0F17] text-gray-800 dark:text-slate-300 border border-transparent dark:border-[#28354D]">
                ${wholesaleCost.toFixed(2)} USD
              </span>
            </div>
            <input
              type="number"
              step="0.01"
              min="0"
              value={wholesaleCost}
              onChange={(e) => setWholesaleCost(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full bg-white dark:bg-[#161F33] border border-gray-300 dark:border-[#28354D] rounded-lg px-3 py-2 font-mono tabular-nums font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#FF5C1B]"
            />
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
              Costo real de compra o importación para venta al mayor.
            </p>
          </div>

          {/* Precio Mayorista */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-gray-700 dark:text-slate-300">Precio Mayorista ($ USD)</label>
              <span
                className={`text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded border ${
                  isLoss
                    ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-400 border-rose-300 dark:border-rose-800'
                    : parseFloat(marginPercent) >= 15
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                }`}
              >
                Margen {marginPercent}%
              </span>
            </div>
            <input
              type="number"
              step="0.01"
              min="0"
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(Math.max(0, parseFloat(e.target.value) || 0))}
              className={`w-full bg-white dark:bg-[#161F33] border rounded-lg px-3 py-2 font-mono tabular-nums font-bold focus:outline-none ${
                isLoss
                  ? 'border-rose-400 dark:border-rose-700 text-rose-600 dark:text-rose-400 focus:border-rose-600'
                  : 'border-gray-300 dark:border-emerald-700/60 text-emerald-600 dark:text-emerald-400 focus:border-emerald-600'
              }`}
            />
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
              Equivalente ({activeRateLabel}):{' '}
              <span className="font-mono tabular-nums font-bold text-gray-700 dark:text-slate-300">Bs. {priceBs}</span>
            </p>
          </div>
        </div>

        {/* Resumen de Margen y Ahorro */}
        <div className="mt-4 p-3 bg-gray-50 dark:bg-[#161F33] rounded-lg border border-slate-200 dark:border-[#28354D] text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-gray-500 dark:text-slate-400 font-medium">
              {isLoss ? 'Pérdida Unitaria:' : 'Ganancia Unitaria:'}
            </span>{' '}
            <span className={`font-bold font-mono tabular-nums ${isLoss ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {profit >= 0 ? '+' : '-'}${Math.abs(profit).toFixed(2)} USD
            </span>
          </div>
          {retailSavingsPercent && (
            <div className="text-blue-700 dark:text-blue-400 font-medium">
              Ahorro vs Detal:{' '}
              <span className="font-bold font-mono tabular-nums">
                -${retailSavings.toFixed(2)} USD ({retailSavingsPercent}%)
              </span>
            </div>
          )}
        </div>

        {/* Botones de Acción */}
        <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-gray-100 dark:border-[#1E293B]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#28354D] text-gray-700 dark:text-slate-300 bg-white dark:bg-[#161F33] hover:bg-gray-50 dark:hover:bg-[#1E293B] font-bold cursor-pointer transition text-xs"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(product.id, {
                isWholesale,
                wholesaleStock,
                wholesaleCost,
                wholesalePrice,
                minStock,
              });
            }}
            className="btn-primary px-5"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Configuración Mayorista</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// MODAL: SCRIPT SQL DE MIGRACIÓN SUPABASE
// ==========================================

export default WholesaleConfigModal;
