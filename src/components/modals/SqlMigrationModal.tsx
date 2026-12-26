import React from 'react';
import { X, Database, Code2, Copy, Check, CheckCircle2, ExternalLink } from 'lucide-react';
import { WHOLESALE_SQL_MIGRATION } from '../../lib/supabase';

interface SqlMigrationModalProps {
  onClose: () => void;
  sqlCopied: boolean;
  onCopy: () => void;
}

const SqlMigrationModal: React.FC<SqlMigrationModalProps> = ({
  onClose,
  sqlCopied,
  onCopy,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0E1422] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] my-8 transition-colors">
        <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                Script SQL de Migración para Supabase
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Habilita los campos mayoristas en la tabla `products` de forma permanente
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 p-3.5 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
          <p className="font-bold flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            100% Compatible y Seguro para el Cotizador Detal
          </p>
          <p className="text-emerald-800 dark:text-emerald-300/90">
            Este script utiliza cláusulas <code>IF NOT EXISTS</code>. Agrega las columnas{' '}
            <code>is_wholesale</code>, <code>wholesale_stock</code>, <code>wholesale_cost</code>,{' '}
            <code>wholesale_price</code> y <code>wholesale_min_stock</code> sin alterar en absoluto ninguna cotización,
            repuesto, marca ni configuración previa de tu Cotizador.
          </p>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
              Código SQL (Ejecutar en Supabase SQL Editor)
            </span>
            <button
              onClick={onCopy}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                sqlCopied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-900 dark:bg-[#FF5C1B] hover:bg-black dark:hover:bg-[#ff4600] text-white shadow-xs'
              }`}
            >
              {sqlCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{sqlCopied ? '¡Copiado al Portapapeles!' : 'Copiar Script SQL'}</span>
            </button>
          </div>
          <pre className="p-4 bg-gray-900 dark:bg-[#090D14] text-gray-100 rounded-xl text-xs font-mono tabular-nums overflow-x-auto leading-relaxed border border-gray-800 dark:border-[#1E293B] max-h-60 select-all">
            {WHOLESALE_SQL_MIGRATION}
          </pre>
        </div>

        <div className="mt-5 p-3.5 bg-gray-50 dark:bg-[#161F33]/60 rounded-lg border border-slate-200 dark:border-[#1E293B] text-xs text-gray-600 dark:text-slate-300 space-y-1">
          <p className="font-bold text-gray-800 dark:text-white">Pasos para ejecutarlo:</p>
          <ol className="list-decimal list-inside space-y-1 pl-1 text-gray-600 dark:text-slate-300">
            <li>Haz clic en el botón de abajo para abrir el Editor SQL de Supabase.</li>
            <li>Pega el código copiado en una nueva consulta (New query).</li>
            <li>
              Haz clic en <b>Run</b> (o presiona Ctrl + Enter).
            </li>
            <li>¡Listo! Tu base de datos quedará sincronizada para persistencia permanente en la nube.</li>
          </ol>
        </div>

        <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-[#1E293B]">
          <a
            href="https://supabase.com/dashboard/project/adxgyekseydqrgsuzhqw/sql"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-[#161F33] hover:bg-gray-200 dark:hover:bg-[#1e2a45] text-gray-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition cursor-pointer border border-transparent dark:border-[#1E293B]"
          >
            <span>Ir a Supabase SQL Editor</span>
            <ExternalLink className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
          </a>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-900 dark:bg-[#161F33] hover:bg-black dark:hover:bg-[#1e2a45] text-white font-bold cursor-pointer transition text-xs border border-transparent dark:border-[#1E293B]"
          >
            Entendido / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};



export default SqlMigrationModal;
