import React, { useState } from 'react';
import { X, Palette, Moon, Sun, CheckCircle2 } from 'lucide-react';
import type { ThemeId } from '../../types';
import { SYSTEM_THEMES } from '../../lib/themes';

function ThemeSelectorModal({
  isOpen,
  onClose,
  currentThemeId,
  onSelectTheme
}: {
  isOpen: boolean;
  onClose: () => void;
  currentThemeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'dark' | 'light'>('all');

  if (!isOpen) return null;

  const darkCount = SYSTEM_THEMES.filter(t => t.isDark).length;
  const lightCount = SYSTEM_THEMES.length - darkCount;

  const filteredThemes = SYSTEM_THEMES.filter(t => {
    if (filter === 'dark') return t.isDark;
    if (filter === 'light') return !t.isDark;
    return true;
  });

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0E1422] rounded-3xl max-w-4xl w-full p-6 shadow-2xl border border-gray-200 dark:border-[#1E293B] text-xs flex flex-col max-h-[92vh] overflow-hidden">
        {/* Encabezado del Modal */}
        <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-[#1E293B] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 dark:bg-[#161F33] border border-orange-200 dark:border-[#28354D] flex items-center justify-center text-[#FF5C1B]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                Temas y Apariencia del Sistema
                <span className="text-[10px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-[#161F33] text-[#FF5C1B] border border-orange-200 dark:border-[#28354D]">
                  {SYSTEM_THEMES.length} Estilos
                </span>
              </h2>
              <p className="text-gray-500 dark:text-slate-400 text-xs mt-0.5">
                Selecciona entre los {SYSTEM_THEMES.length} esquemas visuales diseñados para Repuestos Sotomayor ({darkCount} oscuros y {lightCount} claros).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#161F33] cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filtros de Tipo de Tema */}
        <div className="flex items-center justify-between py-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === 'all'
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-2xs'
                  : 'bg-gray-100 dark:bg-[#161F33] text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-[#1E293B]'
              }`}
            >
              Todos los Temas ({SYSTEM_THEMES.length})
            </button>
            <button
              onClick={() => setFilter('dark')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                filter === 'dark'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-gray-100 dark:bg-[#161F33] text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-[#1E293B]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-amber-400" />
              <span>Modo Oscuro ({darkCount})</span>
            </button>
            <button
              onClick={() => setFilter('light')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                filter === 'light'
                  ? 'bg-amber-500 text-white shadow-2xs'
                  : 'bg-gray-100 dark:bg-[#161F33] text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-[#1E293B]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Modo Claro ({lightCount})</span>
            </button>
          </div>
          <span className="text-[11px] text-gray-400 dark:text-slate-500 hidden sm:inline">
            Clic en cualquier tarjeta para activar de inmediato
          </span>
        </div>

        {/* Rejilla de Tarjetas de Temas */}
        <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 py-1">
          {filteredThemes.map((t) => {
            const isActive = t.id === currentThemeId;
            return (
              <div
                key={t.id}
                onClick={() => onSelectTheme(t.id)}
                className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between group relative ${
                  isActive
                    ? 'border-2 ring-2 ring-offset-2 dark:ring-offset-[#0B0F17] shadow-lg scale-[1.01]'
                    : 'border-gray-200 dark:border-[#1E293B] hover:border-gray-400 dark:hover:border-[#28354D] hover:shadow-md'
                }`}
                style={{
                  backgroundColor: t.isDark ? '#0D111A' : '#FAF8F5',
                  borderColor: isActive ? t.colors.primary : undefined,
                  boxShadow: isActive ? `0 0 20px -3px ${t.colors.primary}40` : undefined,
                }}
              >
                {/* Cabecera de la Tarjeta */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{t.emoji}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[10px] font-mono tabular-nums font-bold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: `${t.colors.primary}20`,
                          color: t.colors.primary,
                          border: `1px solid ${t.colors.primary}40`
                        }}
                      >
                        {t.badge}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-gray-600 dark:text-slate-300 font-medium">
                        {t.isDark ? '🌙 Oscuro' : '☀️ Claro'}
                      </span>
                    </div>
                  </div>

                  <h3
                    className="font-bold text-sm tracking-tight mb-0.5"
                    style={{ color: t.isDark ? '#FFFFFF' : '#1C1917' }}
                  >
                    {t.name}
                  </h3>
                  <p
                    className="text-[11px] leading-tight mb-3 line-clamp-2"
                    style={{ color: t.isDark ? '#94A3B8' : '#64748B' }}
                  >
                    {t.tagline}
                  </p>

                  {/* Muestra visual de paleta de colores */}
                  <div
                    className="p-2 rounded-xl border mb-3 flex items-center justify-between"
                    style={{
                      backgroundColor: t.colors.canvas,
                      borderColor: t.colors.border
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: t.colors.canvas }} title="Fondo Canvas" />
                      <div className="w-5 h-5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: t.colors.surface }} title="Superficie Tarjetas" />
                      <div className="w-5 h-5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: t.colors.header }} title="Encabezado" />
                      <div className="w-5 h-5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: t.colors.primary }} title="Color Primario" />
                      {t.colors.accent && (
                        <div className="w-5 h-5 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: t.colors.accent }} title="Acento" />
                      )}
                    </div>
                    <span className="text-[10px] font-mono tabular-nums font-bold" style={{ color: t.colors.primary }}>
                      {t.colors.primary}
                    </span>
                  </div>

                  {/* Características */}
                  <ul className="space-y-1 mb-3 text-[10px]" style={{ color: t.isDark ? '#8B9BB4' : '#57534E' }}>
                    {t.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: t.colors.primary }} />
                        <span className="truncate">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Botón de Selección */}
                <div className="pt-2 border-t border-black/5 dark:border-white/5">
                  {isActive ? (
                    <div
                      className="w-full py-1.5 rounded-xl font-bold text-center text-xs flex items-center justify-center gap-1.5 text-white"
                      style={{ backgroundColor: t.colors.primary }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Tema Activo</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTheme(t.id);
                      }}
                      className="w-full py-1.5 rounded-xl font-bold text-center text-xs transition border cursor-pointer hover:opacity-90"
                      style={{
                        backgroundColor: `${t.colors.primary}15`,
                        color: t.colors.primary,
                        borderColor: `${t.colors.primary}40`
                      }}
                    >
                      Activar este Tema
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie del Modal */}
        <div className="pt-3 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between shrink-0">
          <p className="text-[11px] text-gray-500 dark:text-slate-400">
            💾 Tu elección se guarda automáticamente en el navegador y persiste cada vez que abras el sistema.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black dark:bg-[#161F33] dark:hover:bg-[#1E293B] text-white font-bold cursor-pointer transition text-xs"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}

export default ThemeSelectorModal;
