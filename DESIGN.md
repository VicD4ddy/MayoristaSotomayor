# DESIGN.md — Repuestos Sotomayor, C.A. (Sistema Mayorista ERP)

## Arquetipo Visual
**High-Craft Precision ERP (Dual Light / Dark)** — Inspirado en herramientas de precisión financiera y logística: superficies aireadas, jerarquía tipográfica limpia sin sobrecarga de pesos, bordes nítidos de `1px`, controles compactos (`rounded-lg`), badges *soft-pill* y soporte completo para el sistema de 6 temas (3 claros + 3 oscuros).

> El tema claro insignia (**Nordic Ice**) usa fondo canvas `#F6F8FB`, superficies `#FFFFFF`, bordes `#E2E8F0` y acento azul cobalto profundo `#2947A9` (hover `#1F388A`). Los otros 5 temas heredan automáticamente la misma geometría, tipografía y tokens de botones con sus respectivas paletas de acento.

---

## Sistema Tipográfico

| Rol | Familia | Clases / Uso |
| :--- | :--- | :--- |
| **Display / Encabezados** | `Space Grotesk` | `font-display` en `h1`, `h2`, `h3`, títulos de módulo y modales (`font-semibold` / `font-bold`, `tracking-tight`). |
| **UI / Lectura / Controles** | `Plus Jakarta Sans` | `font-sans` en texto de tablas, botones, selects, labels y navegación (`font-medium` / `font-semibold`). |
| **Numéricos / Códigos** | `JetBrains Mono` | `font-mono tabular-nums` obligatorio en precios (`$`, `Bs.`), tasas BCV/P2P, SKUs, RIFs, fechas, IDs de factura, stock y contadores. |

---

## Geometría, Bordes y Elevación

- **Radios:**
  - `rounded-lg` (`8px`): botones primarios/secundarios/icono, inputs, selects, pestañas *segmented*, ítems de navegación del sidebar y pastillas de barra superior.
  - `rounded-xl` (`12px`): tarjetas de resumen, contenedores de tabla y modales.
  - `rounded-full`: pills de filtro de categoría, badges de estado (*soft-pills*) y switch físico de modo claro/oscuro.
- **Bordes:** `1px solid` (`border-slate-200` en claro / `border-[#1E293B]` o `border-[#28354D]` en oscuro).
- **Elevación:** Cero sombras difusas de color (`shadow-md shadow-orange-500/20` prohibidas). Usar `shadow-2xs` sobrio en botones/controles y `shadow-xs` en tarjetas.

---

## Componentes Base (`src/index.css`)

- `.btn-primary`: Acción principal (`h-9`, `rounded-lg`, `px-3.5`, `text-xs font-semibold`, acento del tema activo vía `.bg-[#FF5C1B]`, `active:scale-[0.98]`, `:focus-visible`).
- `.btn-secondary`: Acción secundaria (`h-9`, `rounded-lg`, `bg-white dark:bg-[#161F33]`, borde `1px`, `active:scale-[0.98]`).
- `.btn-icon`: Botón cuadrado minimalista de tabla/barra (`w-8 h-8`, `rounded-lg`, borde `1px`, icono monocromático).
- `.soft-badge-emerald`, `.soft-badge-rose`, `.soft-badge-amber`, `.soft-badge-blue`, `.soft-badge-neutral`: Badges *soft-pill* con borde fino de `1px` y contraste equilibrado en claro y oscuro.

---

## Micro-Interacciones & Accesibilidad

- Todo botón e ítem interactivo incluye `:hover`, `:focus-visible` (`ring-2`) y respuesta táctil `active:scale-[0.98]`.
- El interruptor de Modo Claro / Oscuro usa `role="switch"` y `aria-checked`.
- Estados vacíos y skeletons de carga integrados para cada módulo lazy.

---

## Reglas Anti-Slop

- ❌ Prohibido usar gradientes morados/azules/rosas (`from-indigo-500 via-purple-500 to-pink-500`).
- ❌ Prohibido sobrecargar con `font-black` o cajas de icono grandes junto al título principal de cada módulo.
- ❌ Prohibido dejar cifras monetarias, SKUs, fechas o contadores sin `font-mono tabular-nums`.
- ✅ Preservar el logo oficial `SOTOMAYORmayoristasinfondo.png` en la cabecera del sidebar (con placa clara `#F8FAFC` en temas oscuros) y `LogoRepuestosSotomayor.png` en los documentos imprimibles PDF.
