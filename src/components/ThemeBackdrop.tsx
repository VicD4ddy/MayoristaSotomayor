import React from 'react';

/**
 * Fondo vectorial SVG estático de ondas orgánicas fluidas.
 * Toma su paleta exclusivamente de las variables CSS `--wave-*` definidas
 * en cada bloque `[data-theme="..."]` de `src/index.css`.
 * 0% uso de CPU/GPU en scroll o escritura; oculto automáticamente al imprimir.
 */
const ThemeBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="theme-backdrop fixed inset-0 z-0 pointer-events-none overflow-hidden select-none print:hidden"
    >
      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="tb-glow-tr" cx="84%" cy="14%" r="52%">
            <stop offset="0%" style={{ stopColor: 'var(--wave-glow-a, transparent)' }} />
            <stop offset="100%" style={{ stopColor: 'transparent' }} />
          </radialGradient>
          <radialGradient id="tb-glow-bl" cx="12%" cy="88%" r="48%">
            <stop offset="0%" style={{ stopColor: 'var(--wave-glow-b, transparent)' }} />
            <stop offset="100%" style={{ stopColor: 'transparent' }} />
          </radialGradient>
          <linearGradient id="tb-ribbon-1" x1="15%" y1="0%" x2="95%" y2="85%">
            <stop offset="0%" style={{ stopColor: 'var(--wave-1, transparent)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--wave-2, transparent)' }} />
          </linearGradient>
          <linearGradient id="tb-ribbon-2" x1="0%" y1="65%" x2="78%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'var(--wave-3, transparent)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--wave-4, transparent)' }} />
          </linearGradient>
        </defs>

        {/* Halos ambientales suaves */}
        <rect x="0" y="0" width="1920" height="1080" fill="url(#tb-glow-tr)" />
        <rect x="0" y="0" width="1920" height="1080" fill="url(#tb-glow-bl)" />

        {/* Capa 1: banda superior-derecha amplia fluyendo en diagonal */}
        <path
          d="M 1020 -40 C 1220 120, 1340 280, 1590 360 C 1760 415, 1880 390, 1980 420 L 1980 -40 Z"
          fill="var(--wave-1, transparent)"
        />

        {/* Capa 2: cinta diagonal fluida intermedia hacia margen derecho e inferior */}
        <path
          d="M 1280 -40 C 1180 180, 1460 310, 1660 450 C 1810 555, 1790 790, 1980 910 L 1980 1120 L 1460 1120 C 1660 920, 1760 720, 1620 530 C 1490 355, 1110 245, 1160 -40 Z"
          fill="url(#tb-ribbon-1)"
        />

        {/* Capa 3: onda orgánica inferior-izquierda (asoma bajo el sidebar) */}
        <path
          d="M -60 540 C 140 620, 290 740, 470 845 C 670 960, 880 970, 1180 1120 L -60 1120 Z"
          fill="var(--wave-3, transparent)"
        />

        {/* Capa 4: cinta de profundidad inferior-derecha */}
        <path
          d="M 740 1120 C 980 980, 1290 950, 1530 780 C 1690 665, 1820 520, 1980 480 L 1980 1120 Z"
          fill="url(#tb-ribbon-2)"
        />

        {/* Trazos finos de brillo sedoso sobre las crestas principales */}
        <path
          d="M 1160 -40 C 1110 245, 1490 355, 1620 530 C 1760 720, 1660 920, 1460 1120"
          fill="none"
          stroke="var(--wave-stroke, transparent)"
          strokeWidth="1.5"
        />
        <path
          d="M -60 540 C 140 620, 290 740, 470 845 C 670 960, 880 970, 1180 1120"
          fill="none"
          stroke="var(--wave-stroke, transparent)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};

export default ThemeBackdrop;
