import type { ModuleId, ThemeConfig } from '../types';

export const SYSTEM_THEMES: ThemeConfig[] = [
  {
    id: 'deep-cobalt',
    name: 'Deep Cobalt & Tech Cyan',
    tagline: 'Distribución Tech & Matrix Azul Cibernético',
    badge: 'Cobalt Suite',
    isDark: true,
    emoji: '🌌',
    colors: {
      canvas: '#070B14',
      surface: '#0B1120',
      header: '#0F1B30',
      primary: '#06B6D4',
      accent: '#2563EB',
      border: '#1E3A8A',
      text: '#E2E8F0',
    },
    features: ['Rejilla telemétrica sutil', 'Resplandores cian neón', 'Fondo azul espacio profundo']
  },
  {
    id: 'emerald-stealth',
    name: 'Stealth Obsidian & Emerald Luxe',
    tagline: 'Negro Mate Terminal & Verde Esmeralda de Precisión',
    badge: 'Emerald Edition',
    isDark: true,
    emoji: '🍃',
    colors: {
      canvas: '#090A0D',
      surface: '#0D0F14',
      header: '#12151B',
      primary: '#10B981',
      accent: '#F59E0B',
      border: '#1E232E',
      text: '#F9FAFB',
    },
    features: ['Obsidiana mate táctica', 'Acentos verde esmeralda y oro', 'Contraste limpio para auditoría']
  },
  {
    id: 'midnight-amber',
    name: 'Industrial Charcoal & Midnight Amber',
    tagline: 'Grafito Titanio & Ámbar Industrial de Alto Contraste',
    badge: 'Amber Pro',
    isDark: true,
    emoji: '⚡',
    colors: {
      canvas: '#111317',
      surface: '#15181E',
      header: '#1A1E25',
      primary: '#F59E0B',
      accent: '#10B981',
      border: '#2A2F3A',
      text: '#F3F4F6',
    },
    features: ['Textura industrial micro-dot', 'Ámbar mecánico automotriz', 'Superficies grafito pulido']
  },
  {
    id: 'warm-stone',
    name: 'Industrial Warm Stone & Amber Gold',
    tagline: 'Piedra Cálida Taller & Acentos Ámbar Dorado',
    badge: 'Warm Stone',
    isDark: false,
    emoji: '🏛️',
    colors: {
      canvas: '#FAF4EE',
      surface: '#FFFFFF',
      header: '#E6D9CA',
      primary: '#D97706',
      accent: '#15803D',
      border: '#E5E0D8',
      text: '#1C1917',
    },
    features: ['Tonalidades de piedra y arcilla cálida', 'Baja fatiga visual para horas de oficina', 'Elegancia de catálogo editorial']
  },
  {
    id: 'nordic-ice',
    name: 'Corporate Nordic Ice & Deep Cobalt',
    tagline: 'Hielo Ártico Corporativo & Azul Cobalto Automotriz',
    badge: 'Nordic Edition',
    isDark: false,
    emoji: '❄️',
    colors: {
      canvas: '#F6F8FB',
      surface: '#FFFFFF',
      header: '#DDE5F0',
      primary: '#2947A9',
      accent: '#1F388A',
      border: '#E2E8F0',
      text: '#0F172A',
    },
    features: ['Blanco hielo ártico corporativo', 'Cobalto azul nítido para facturación', 'Contraste óptimo para impresión']
  },
  {
    id: 'pure-alabaster',
    name: 'Pure Clean Alabaster & Tangerine',
    tagline: 'Porcelana Lino Salvia & Mandarina Sotomayor',
    badge: 'Alabaster Sage',
    isDark: false,
    emoji: '🍊',
    colors: {
      canvas: '#EBF2EC',
      surface: '#F9FCF9',
      header: '#CEDFD1',
      primary: '#F97316',
      accent: '#10B981',
      border: '#D5E4D8',
      text: '#19251E',
    },
    features: ['Fondo lino salvia ultra descansado', 'Mandarina oficial Sotomayor', 'Bordes sutiles orgánicos']
  },
  {
    id: 'accountant-green',
    name: 'Accountant Ledger Green',
    tagline: 'Estilo Contable Profesional & Verde QuickBooks de Alto Contraste',
    badge: 'Accountant Pro',
    isDark: false,
    emoji: '📗',
    colors: {
      canvas: '#F4F5F8',
      surface: '#FFFFFF',
      header: '#4A9D28',
      primary: '#2CA01C',
      accent: '#1E5AA8',
      border: '#D4D7DC',
      text: '#393A3D',
    },
    features: ['Barra superior verde contable insignia', 'Indicador lateral verde activo en navegación', 'Tarjetas blancas nítidas con acentos azul libro']
  },
  {
    id: 'classic-obsidian',
    name: 'Sotomayor Obsidian Clásico',
    tagline: 'Negro Obsidiana & Naranja Oficial Sotomayor',
    badge: 'Master Sotomayor',
    isDark: true,
    emoji: '🔥',
    colors: {
      canvas: '#0B0F17',
      surface: '#0E1422',
      header: '#12192B',
      primary: '#FF5C1B',
      accent: '#10B981',
      border: '#1E293B',
      text: '#F1F5F9',
    },
    features: ['Esquema original insignia', 'Naranja vibrante Sotomayor', 'Bordes azul noche oscuros']
  }
];

export interface TourStep {
  title: string;
  subtitle: string;
  description: string;
  targetModule: ModuleId | null;
  badge: string;
}

// Pasos del Recorrido Guiado Interactivo en Vivo (Tour)
export const TOUR_STEPS: TourStep[] = [
  {
    title: '¡Bienvenido a Repuestos Sotomayor!',
    subtitle: 'Plataforma Mayorista Integral',
    description: 'Este recorrido guiado interactivo te mostrará paso a paso cada sección del sistema: Inventario, Facturación, Ingreso de Mercancía, Cobranzas (CxC), Comisiones y Clientes.',
    targetModule: null as null | 'inventory' | 'invoicing' | 'receiving' | 'cxc' | 'commissions' | 'analytics' | 'clients',
    badge: 'Inicio del Tour',
  },
  {
    title: 'Conmutador de Tasas y Multimoneda',
    subtitle: 'BCV Oficial, P2P Binance y Tasa Manual',
    description: 'En el encabezado superior puedes alternar entre la tasa oficial del Banco Central de Venezuela (BCV), la tasa de mercado P2P Binance o ingresar una tasa manual. Todo el sistema recalcula automáticamente en $ USD y Bolívares.',
    targetModule: null as null | 'inventory' | 'invoicing' | 'receiving' | 'cxc' | 'commissions' | 'analytics' | 'clients',
    badge: 'Moneda Dual',
  },
  {
    title: 'Módulo 1: Inventario y Stock Físico',
    subtitle: 'Catálogo Mayorista y Auditoría',
    description: 'Aquí visualizas todo el catálogo de repuestos con marcas reconocidas (Federal-Mogul, Cloyes, Sabó, etc.), alertas automáticas de stock mínimo, costos de adquisición y precios mayoristas.',
    targetModule: 'inventory' as const,
    badge: 'Stock Mayorista',
  },
  {
    title: 'Módulo 2: Constructor de Facturas y Cotizaciones',
    subtitle: 'Facturas, Notas de Entrega y Cotizaciones',
    description: 'Genera pedidos con cliente y vendedor asignados. Puedes emitir Facturas formales, Notas de Entrega o Cotizaciones, imprimir el comprobante oficial y enviar el estado de cuenta por WhatsApp con un solo clic.',
    targetModule: 'invoicing' as const,
    badge: 'Ventas y Emisión',
  },
  {
    title: 'Módulo 3: Ingreso de Mercancía y Lotes',
    subtitle: 'Recepción de Contenedores y Compras',
    description: 'Registra la llegada de compras nacionales o importadas. Asocia el proveedor y el packing list, actualiza los costos reales de adquisición y alimenta automáticamente las existencias del inventario.',
    targetModule: 'receiving' as const,
    badge: 'Compras y Almacén',
  },
  {
    title: 'Módulo 4: Cuentas por Cobrar (CxC) y Abonos',
    subtitle: 'Recuperación de Cartera de Clientes',
    description: 'Supervisa facturas a crédito pendientes y vencidas. Registra abonos parciales en Efectivo, Pago Móvil o Zelle, y envía notificaciones formales de cobro por WhatsApp con el saldo exacto en $ y Bs.',
    targetModule: 'cxc' as const,
    badge: 'Cobranza y Abonos',
  },
  {
    title: 'Módulo 5: Liquidación de Comisiones',
    subtitle: 'Control por Asesor y Ventas Concretadas',
    description: 'Calcula las comisiones de los vendedores basadas en cobranza efectiva. Consulta las ventas concretadas por cada vendedor, desglose de facturas y cortes para pago en dólares o bolívares.',
    targetModule: 'commissions' as const,
    badge: 'Fuerza de Ventas',
  },
  {
    title: 'Módulo 6: Directorio de Clientes Mayoristas',
    subtitle: 'Expediente Comercial y Blindaje Contable',
    description: 'Gestiona aliados comerciales, sus límites y días de crédito. Consulta su historial completo de facturas emitidas y aprovecha la protección que impide borrar clientes con deuda activa.',
    targetModule: 'clients' as const,
    badge: 'Aliados Comerciales',
  },
  {
    title: 'Módulo 7: Analítica, Tendencias y Temas',
    subtitle: 'Control Financiero y Personalización',
    description: 'Evalúa la rentabilidad bruta de tu negocio, productos de alta rotación y volumen histórico. También puedes personalizar la apariencia del sistema con 6 temas visuales exclusivos.',
    targetModule: 'analytics' as const,
    badge: 'Analítica Ejecutiva',
  },
];
