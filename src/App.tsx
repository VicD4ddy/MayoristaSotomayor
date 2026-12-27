import React, { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  supabase,
  mapSupabaseToWholesaleProduct,
  WHOLESALE_SQL_MIGRATION,
  saveLocalWholesaleOverride,
  SupabaseProductRow,
  fetchWholesaleAll,
  upsertWholesaleClient,
  softDeleteWholesaleClient,
  upsertWholesaleSeller,
  toggleWholesaleSellerActive,
  softDeleteWholesaleSeller,
  insertWholesaleInvoice,
  updateWholesaleInvoicePayment,
  insertWholesaleReceipt,
  updateProductWholesale,
  deleteWholesaleInvoice,
  insertNewProduct,
  updateWholesaleInvoiceCommissionPaid,
} from './lib/supabase';
import { getCachedProducts, setCachedProducts } from './lib/indexedDbCache';
import {
  ORIGINAL_DOCUMENT_TITLE,
  downloadCsvFile,
  formatInvoiceDisplayNumber,
  formatLocalDateTimeNow,
  getDocumentPdfTitle,
  getInvoicePendingUsd,
  getStoredItem,
  getStoredWholesaleItem,
  getTodayLocalDateStr,
  getValidClientPhone,
  isInvoiceOverdue,
  isQuoteInvoice,
  normalizeSearchText,
} from './lib/formatters';
import { SYSTEM_THEMES } from './lib/themes';
import type {
  Client,
  Invoice,
  InvoiceLine,
  ModuleId,
  PaymentInstallment,
  Product,
  Receipt,
  ReceiptItem,
  Seller,
  StockHistoryItem,
  ThemeId,
  WholesaleClient,
  WholesaleInvoice,
  WholesaleProduct,
  WholesaleReceipt,
  WholesaleSeller,
  WholesaleStockHistoryItem,
} from './types';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import InvoiceDrawer from './components/InvoiceDrawer';
import ThemeBackdrop from './components/ThemeBackdrop';
import LoginScreen from './components/LoginScreen';
import { type AuthSession, clearAuthSession, getStoredAuthSession } from './lib/auth';

// Módulos y modales pesados cargados bajo demanda (Code-Splitting con React.lazy)
const InventoryModule = lazy(() => import('./modules/InventoryModule'));
const InvoicingModule = lazy(() => import('./modules/InvoicingModule'));
const InvoicesHistoryModule = lazy(() => import('./modules/InvoicesHistoryModule'));
const ReceivingModule = lazy(() => import('./modules/ReceivingModule'));
const CxcModule = lazy(() => import('./modules/CxcModule'));
const CommissionsModule = lazy(() => import('./modules/CommissionsModule'));
const AnalyticsModule = lazy(() => import('./modules/AnalyticsModule'));
const ClientsModule = lazy(() => import('./modules/ClientsModule'));
const TutorialModals = lazy(() => import('./components/modals/TutorialModals'));
const WholesaleConfigModal = lazy(() => import('./components/modals/WholesaleConfigModal'));
const SqlMigrationModal = lazy(() => import('./components/modals/SqlMigrationModal'));
const ThemeSelectorModal = lazy(() => import('./components/modals/ThemeSelectorModal'));
const InvoicePreviewModal = lazy(() => import('./components/modals/InvoicePreviewModal'));
const ClientSellerModals = lazy(() => import('./components/modals/ClientSellerModals'));
const StockPaymentModals = lazy(() => import('./components/modals/StockPaymentModals'));

const INITIAL_PRODUCTS: Product[] = [];
const INITIAL_SELLERS: Seller[] = [];
const INITIAL_CLIENTS: Client[] = [];
const INITIAL_INVOICES: Invoice[] = [];
const INITIAL_RECEIPTS: Receipt[] = [];
const INITIAL_STOCK_HISTORY: StockHistoryItem[] = [];

const ModuleLoadingFallback: React.FC = () => (
  <main className="flex-1 flex flex-col px-8 py-6 overflow-y-auto">
    <div className="animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-[#161F33]" />
        <div className="space-y-2">
          <div className="h-5 w-56 rounded-lg bg-gray-200 dark:bg-[#161F33]" />
          <div className="h-3 w-80 rounded bg-gray-100 dark:bg-[#12192B]" />
        </div>
      </div>
      <div className="h-12 w-full rounded-2xl bg-gray-100 dark:bg-[#12192B]" />
      <div className="h-[420px] w-full rounded-2xl border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#0E1422]" />
    </div>
  </main>
);

export default function App() {
  // Sesión local autenticada (bloquea carga de Supabase/tasas hasta iniciar sesión)
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => getStoredAuthSession());

  // Navegación principal (incluye CxC, Comisiones, Analítica y Clientes)
  const [activeModule, setActiveModule] = useState<ModuleId>('inventory');

  // Estados del Módulo de Analítica y Estadísticas
  const [analyticsTimeRange, setAnalyticsTimeRange] = useState<'today' | '7days' | 'month' | 'all'>('all');
  const [analyticsCurrency, setAnalyticsCurrency] = useState<'USD' | 'VED'>('USD');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  // Sistema Multitema Sotomayor
  const [currentThemeId, setCurrentThemeId] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('sotomayor_theme_id') as ThemeId;
      if (saved && SYSTEM_THEMES.some(t => t.id === saved)) {
        return saved;
      }
      const isDarkPref = localStorage.getItem('sotomayor_theme') !== 'light';
      return isDarkPref ? 'deep-cobalt' : 'accountant-green';
    } catch {
      return 'deep-cobalt';
    }
  });

  const [themeModalOpen, setThemeModalOpen] = useState(false);

  const activeTheme = useMemo(() => {
    return SYSTEM_THEMES.find(t => t.id === currentThemeId) || SYSTEM_THEMES[0];
  }, [currentThemeId]);

  const isDarkMode = activeTheme.isDark;

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', activeTheme.id);
      if (activeTheme.isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
        localStorage.setItem('sotomayor_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
        localStorage.setItem('sotomayor_theme', 'light');
      }
      localStorage.setItem('sotomayor_theme_id', activeTheme.id);
    } catch (e) {
      console.warn('Error syncing theme:', e);
    }
  }, [activeTheme]);

    // ============================================================
  // CONMUTADOR INTELIGENTE DE TASA CAMBIARIA (BINANCE P2P / BCV / MANUAL)
  // ============================================================
  const [rateMode, setRateMode] = useState<'binance' | 'bcv' | 'manual'>(() =>
    getStoredItem<'binance' | 'bcv' | 'manual'>('sotomayor_rate_mode', 'binance')
  );
  const [bcvOfficialRate, setBcvOfficialRate] = useState<number>(() =>
    getStoredItem('sotomayor_bcv_official_rate', 886.22)
  );
  const [binanceRate, setBinanceRate] = useState<number>(() =>
    getStoredItem('sotomayor_binance_rate', 1006.80)
  );
  const [binanceBidRate, setBinanceBidRate] = useState<number>(() =>
    getStoredItem('sotomayor_binance_bid_rate', 1007.00)
  );
  const [manualRate, setManualRate] = useState<number>(() =>
    getStoredItem('sotomayor_manual_rate', 1000.00)
  );
  const [manualInputVal, setManualInputVal] = useState<string>(() =>
    String(getStoredItem('sotomayor_manual_rate', 1000.00))
  );
  const [rateDropdownOpen, setRateDropdownOpen] = useState(false);
  const [rateLoading, setRateLoading] = useState(false);
  const [bcvLastUpdated, setBcvLastUpdated] = useState<string | null>(() =>
    getStoredItem('sotomayor_bcv_last_updated', 'Oficial DolarApi')
  );
  const [binanceLastUpdated, setBinanceLastUpdated] = useState<string | null>(() =>
    getStoredItem('sotomayor_binance_last_updated', 'P2P Binance')
  );

  // Tasa Activa Aplicada en todo el sistema (mantiene compatibilidad con bcvRate)
  const [bcvRate, setBcvRate] = useState<number>(() => {
    const savedMode = getStoredItem<'binance' | 'bcv' | 'manual'>('sotomayor_rate_mode', 'binance');
    if (savedMode === 'binance') return getStoredItem('sotomayor_binance_rate', 1006.80);
    if (savedMode === 'manual') return getStoredItem('sotomayor_manual_rate', 1000.00);
    return getStoredItem('sotomayor_bcv_official_rate', 886.22);
  });

  const activeRateLabel =
    rateMode === 'binance'
      ? 'Tasa Binance P2P USDT'
      : rateMode === 'bcv'
      ? 'Tasa Oficial BCV'
      : 'Tasa Manual';


  // Estados de Datos con persistencia en localStorage bajo convención Wholesale
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const hasProductsLoadedRef = useRef(false);
  const [sellers, setSellers] = useState<WholesaleSeller[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_sellers', 'sotomayor_sellers', INITIAL_SELLERS)
  );
  const [clients, setClients] = useState<WholesaleClient[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_clients', 'sotomayor_clients', INITIAL_CLIENTS)
  );
  const [invoices, setInvoices] = useState<WholesaleInvoice[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_invoices', 'sotomayor_invoices', INITIAL_INVOICES)
  );
  const [receipts, setReceipts] = useState<WholesaleReceipt[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_receipts', 'sotomayor_receipts', INITIAL_RECEIPTS)
  );
  const [stockHistory, setStockHistory] = useState<WholesaleStockHistoryItem[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_stock_history', 'sotomayor_stock_history', INITIAL_STOCK_HISTORY)
  );

  // Estados de Facturas en Espera (Borradores)
  const [drafts, setDrafts] = useState<WholesaleInvoice[]>(() =>
    getStoredWholesaleItem('sotomayor_wholesale_drafts', 'sotomayor_drafts', [])
  );
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [draftsModalOpen, setDraftsModalOpen] = useState(false);
  const [isInvoiceDrawerOpen, setIsInvoiceDrawerOpen] = useState(false);

  // Estados de Creación de Repuesto desde Facturador
  const [newProductFromInvoiceModalOpen, setNewProductFromInvoiceModalOpen] = useState(false);
  const [newProductInvoiceForm, setNewProductInvoiceForm] = useState({
    sku: '',
    name: '',
    category: 'Tren Delantero',
    supplier: 'GENÉRICO',
    cost: '',
    price: '',
    wholesaleStock: '10',
    quantityToInvoice: '1',
  });

  // Guardar en localStorage bajo convención Wholesale
  useEffect(() => { localStorage.setItem('sotomayor_rate_mode', JSON.stringify(rateMode)); }, [rateMode]);
  useEffect(() => { localStorage.setItem('sotomayor_bcv_official_rate', JSON.stringify(bcvOfficialRate)); }, [bcvOfficialRate]);
  useEffect(() => { localStorage.setItem('sotomayor_binance_rate', JSON.stringify(binanceRate)); }, [binanceRate]);
  useEffect(() => { localStorage.setItem('sotomayor_manual_rate', JSON.stringify(manualRate)); }, [manualRate]);
  useEffect(() => { localStorage.setItem('sotomayor_bcv_rate', JSON.stringify(bcvRate)); }, [bcvRate]);
  useEffect(() => {
    if (!hasProductsLoadedRef.current || products.length === 0) return;
    const timer = window.setTimeout(() => {
      void setCachedProducts(products);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [products]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_sellers', JSON.stringify(sellers)); }, [sellers]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_invoices', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_drafts', JSON.stringify(drafts)); }, [drafts]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_receipts', JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem('sotomayor_wholesale_stock_history', JSON.stringify(stockHistory)); }, [stockHistory]);

    // Conmutador de modo de tasa
  const handleSelectRateMode = (mode: 'binance' | 'bcv' | 'manual', customVal?: number) => {
    if (mode === 'manual') {
      const val = customVal !== undefined ? customVal : parseFloat(manualInputVal);
      if (!Number.isFinite(val) || val <= 0) {
        showToast('Ingresa una tasa manual válida mayor a 0.');
        return;
      }
      setRateMode('manual');
      setRateDropdownOpen(false);
      setManualRate(val);
      setBcvRate(val);
      showToast(`Tasa activa fijada a Manual: Bs. ${val.toFixed(2)}`);
      return;
    }

    setRateMode(mode);
    setRateDropdownOpen(false);
    if (mode === 'binance') {
      setBcvRate(binanceRate);
      showToast(`Tasa activa cambiada a Binance P2P: Bs. ${binanceRate.toFixed(2)}`);
    } else if (mode === 'bcv') {
      setBcvRate(bcvOfficialRate);
      showToast(`Tasa activa cambiada a BCV Oficial: Bs. ${bcvOfficialRate.toFixed(2)}`);
    }
  };

  // Sincronización en vivo con APIs oficiales (BCV Oficial y Binance P2P USDT)
  const fetchAllRates = async (showNotification = true) => {
    try {
      setRateLoading(true);
      const [bcvPromise, binancePromise] = await Promise.allSettled([
        // 1. Tasa Oficial BCV
        fetch('https://ve.dolarapi.com/v1/dolares/oficial').then(r => {
          if (!r.ok) throw new Error('Error al conectar con API BCV');
          return r.json();
        }),
        // 2. Binance P2P USDT (CriptoYa con fallback a dolarapi paralelo)
        fetch('https://criptoya.com/api/usdt/ves')
          .then(async r => {
            if (!r.ok) throw new Error('Error en CriptoYa');
            return r.json();
          })
          .catch(async () => {
            const fallback = await fetch('https://ve.dolarapi.com/v1/dolares/paralelo');
            if (!fallback.ok) throw new Error('Error en fallback');
            const d = await fallback.json();
            return {
              binancep2p: {
                ask: d.promedio,
                bid: d.promedio,
                time: Math.floor(Date.now() / 1000)
              }
            };
          })
      ]);

      let newBcv = bcvOfficialRate;
      let newBinance = binanceRate;
      const nowStr = new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });

      if (bcvPromise.status === 'fulfilled' && bcvPromise.value?.promedio) {
        newBcv = Number(bcvPromise.value.promedio.toFixed(2));
        setBcvOfficialRate(newBcv);
        setBcvLastUpdated(nowStr);
        localStorage.setItem('sotomayor_bcv_last_updated', JSON.stringify(nowStr));
      }

      if (binancePromise.status === 'fulfilled' && binancePromise.value?.binancep2p?.ask) {
        newBinance = Number(binancePromise.value.binancep2p.ask.toFixed(2));
        setBinanceRate(newBinance);
        if (binancePromise.value.binancep2p.bid) {
          setBinanceBidRate(Number(binancePromise.value.binancep2p.bid.toFixed(2)));
        }
        setBinanceLastUpdated(nowStr);
        localStorage.setItem('sotomayor_binance_last_updated', JSON.stringify(nowStr));
      }

      // Sincronizar la tasa activa según el modo actual
      if (rateMode === 'binance') {
        setBcvRate(newBinance);
        if (showNotification) {
          showToast(`Binance P2P actualizado: Bs. ${newBinance.toFixed(2)} (Compra USDT)`);
        }
      } else if (rateMode === 'bcv') {
        setBcvRate(newBcv);
        if (showNotification) {
          showToast(`BCV Oficial actualizado: Bs. ${newBcv.toFixed(2)}`);
        }
      } else {
        if (showNotification) {
          showToast(`Tasas sincronizadas (Modo Manual: Bs. ${bcvRate.toFixed(2)})`);
        }
      }
    } catch (err) {
      console.warn('Error fetching exchange rates:', err);
      if (showNotification) {
        showToast('No se pudieron actualizar las tasas en vivo. Puedes fijar la tasa manualmente.');
      }
    } finally {
      setRateLoading(false);
    }
  };

  // Cargar tasas al iniciar (solo cuando la sesión está autenticada)
  useEffect(() => {
    if (!authSession) return;
    fetchAllRates(false);
  }, [authSession]);

  // Estados del Módulo de Cuentas por Cobrar (CxC)
  const [cxcFilterStatus, setCxcFilterStatus] = useState<'todos' | 'vencidos' | 'por_vencer' | 'saldados'>('todos');
  const [cxcSearch, setCxcSearch] = useState('');
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [paymentHistoryInvoice, setPaymentHistoryInvoice] = useState<Invoice | null>(null);
  const [paymentAmountUsd, setPaymentAmountUsd] = useState<number | string>('');
  const [paymentMethod, setPaymentMethod] = useState<'Divisas Efectivo' | 'Zelle' | 'Pago Móvil BCV' | 'Transferencia Bancaria'>('Divisas Efectivo');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentDate, setPaymentDate] = useState<string>(() => getTodayLocalDateStr());

  // Filtros de la tabla de Inventario
  const [activeCategoryTab, setActiveCategoryTab] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedSupplier, setSelectedSupplier] = useState('Todos');
  const [selectedStockLevel, setSelectedStockLevel] = useState('Todos');
  const [openActionRowId, setOpenActionRowId] = useState<string | null>(null);

  // Estados de Conexión a Base de Datos Supabase (CotizadorSotomayor)
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [supabaseSyncStatus, setSupabaseSyncStatus] = useState<'online' | 'syncing' | 'offline'>('online');
  const [supabaseTotalCount, setSupabaseTotalCount] = useState<number>(5396);
  const [catalogFilterMode, setCatalogFilterMode] = useState<'wholesale' | 'all'>('wholesale');
  const [showSqlMigrationModal, setShowSqlMigrationModal] = useState(false);
  const [editingWholesaleProduct, setEditingWholesaleProduct] = useState<Product | null>(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  // Tabla de inventario ahora usa scroll continuo virtualizado (@tanstack/react-virtual)

  const handleCopySql = () => {
    navigator.clipboard.writeText(WHOLESALE_SQL_MIGRATION);
    setSqlCopied(true);
    showToast('Script SQL copiado al portapapeles');
    setTimeout(() => setSqlCopied(false), 2500);
  };

  // Carga de Repuestos desde Supabase (CotizadorSotomayor) con paginación completa para 5000+ items
  const loadProductsFromSupabase = async (notify = false, options?: { silent?: boolean }) => {
    const isSilent = options?.silent ?? false;
    if (!isSilent) {
      setIsLoadingSupabase(true);
    } else {
      setSupabaseSyncStatus('syncing');
    }
    try {
      const pageSize = 1000;
      // Primer lote con conteo exacto
      const { data: firstBatch, count, error } = await supabase
        .from('products')
        .select('*,brands(id,name,logo_url),categories(id,name,section)', { count: 'exact' })
        .order('name', { ascending: true })
        .range(0, pageSize - 1);

      if (error) {
        console.warn('Supabase fetch error, fallback to cache:', error);
        setSupabaseConnected(false);
        setSupabaseSyncStatus('offline');
        if (notify) showToast('No se pudo conectar con Supabase. Usando catálogo local.');
        return;
      }

      let allRows: SupabaseProductRow[] = (firstBatch as SupabaseProductRow[]) || [];
      const totalCount = count ?? allRows.length;
      if (count) setSupabaseTotalCount(count);

      // PostgREST/Supabase limita a 1000 registros por llamada. Descargamos el resto en paralelo:
      if (totalCount > pageSize) {
        const remainingPromises = [];
        for (let from = pageSize; from < totalCount; from += pageSize) {
          const to = Math.min(from + pageSize - 1, totalCount - 1);
          remainingPromises.push(
            supabase
              .from('products')
              .select('*,brands(id,name,logo_url),categories(id,name,section)')
              .order('name', { ascending: true })
              .range(from, to)
          );
        }

        const remainingResults = await Promise.all(remainingPromises);
        for (const res of remainingResults) {
          if (res.data) {
            allRows = allRows.concat(res.data as SupabaseProductRow[]);
          }
        }
      }

      if (allRows.length > 0) {
        const mapped = allRows.map(mapSupabaseToWholesaleProduct);
        hasProductsLoadedRef.current = true;
        setProducts(mapped);
        setSupabaseConnected(true);
        setSupabaseSyncStatus('online');
        void setCachedProducts(mapped);
        if (notify) showToast(`Sincronizados ${mapped.length.toLocaleString()} repuestos reales desde Supabase`);
      }
    } catch (err) {
      console.warn('Error fetching Supabase products:', err);
      setSupabaseConnected(false);
      setSupabaseSyncStatus('offline');
    } finally {
      if (!isSilent) setIsLoadingSupabase(false);
    }
  };

  // Carga de Datos Mayoristas (Clientes, Vendedores, Facturas, Lotes) desde Supabase
  const loadWholesaleDataFromSupabase = async (notify = false) => {
    setSupabaseSyncStatus('syncing');
    try {
      const { clients: dbClients, sellers: dbSellers, invoices: dbInvoices, receipts: dbReceipts, isOnline } = await fetchWholesaleAll();
      if (isOnline) {
        setSupabaseConnected(true);
        setSupabaseSyncStatus('online');

        // Alimentar el estado en vivo con los datos reales de Supabase
        if (dbClients) {
          setClients(dbClients);
        }
        if (dbSellers) {
          setSellers(dbSellers);
        }
        if (dbInvoices) {
          setInvoices(dbInvoices.filter(i => i.status !== 'Borrador'));
          setDrafts(dbInvoices.filter(i => i.status === 'Borrador'));
        }
        if (dbReceipts) {
          setReceipts(dbReceipts);
        }
        if (notify) showToast('Datos mayoristas sincronizados en vivo con Supabase');
      } else {
        setSupabaseSyncStatus('offline');
        if (notify) showToast('Modo local: no se pudo sincronizar con Supabase');
      }
    } catch (err) {
      console.warn('Error en loadWholesaleDataFromSupabase:', err);
      setSupabaseSyncStatus('offline');
    }
  };

  useEffect(() => {
    if (!authSession) return;
    let cancelled = false;
    (async () => {
      const cached = await getCachedProducts();
      if (cancelled) return;
      const hasCache = Boolean(cached && cached.products.length > 0);
      if (hasCache && cached) {
        hasProductsLoadedRef.current = true;
        setProducts(cached.products);
        setSupabaseTotalCount(cached.products.length);
      }
      void loadProductsFromSupabase(false, { silent: hasCache });
      void loadWholesaleDataFromSupabase(false);
    })();

    const handleOnline = () => {
      setSupabaseSyncStatus('syncing');
      showToast('🟢 Conexión a internet reestablecida. Sincronizando con Supabase...');
      loadWholesaleDataFromSupabase(true);
      loadProductsFromSupabase(false);
    };

    const handleOffline = () => {
      setSupabaseSyncStatus('offline');
      showToast('🔴 Sin conexión a internet. Los cambios se guardarán localmente.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [authSession]);

  const handleRefreshAllSync = () => {
    void loadProductsFromSupabase(true, { silent: products.length > 0 });
    void loadWholesaleDataFromSupabase(true);
  };

  // Alternar el switch "Disponible en Mayorista"
  const handleToggleWholesale = async (product: Product, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newStatus = !product.isWholesale;

    const updatedProducts = products.map(p => {
      if (p.id === product.id) {
        return {
          ...p,
          isWholesale: newStatus,
          wholesaleStock: p.wholesaleStock ?? p.stock,
          wholesaleCost: p.wholesaleCost ?? p.cost,
          wholesalePrice: p.wholesalePrice ?? p.price,
        };
      }
      return p;
    });

    setProducts(updatedProducts);
    saveLocalWholesaleOverride(product.id, { isWholesale: newStatus });
    void setCachedProducts(updatedProducts);

    showToast(newStatus ? `"${product.sku}" activado en Mayorista` : `"${product.sku}" desactivado de Mayorista`);

    setSupabaseSyncStatus('syncing');
    const ok = await updateProductWholesale(product.id, { is_wholesale: newStatus });
    setSupabaseSyncStatus(ok ? 'online' : 'offline');
  };

  // Guardar configuración completa desde el Modal de Mayorista
  const handleSaveWholesaleModal = async (
    id: string,
    updates: {
      isWholesale: boolean;
      wholesaleStock: number;
      wholesaleCost: number;
      wholesalePrice: number;
      minStock: number;
    }
  ) => {
    const updatedProducts = products.map(p => {
      if (p.id === id) {
        return {
          ...p,
          isWholesale: updates.isWholesale,
          wholesaleStock: updates.wholesaleStock,
          stock: updates.wholesaleStock,
          wholesaleCost: updates.wholesaleCost,
          cost: updates.wholesaleCost,
          wholesalePrice: updates.wholesalePrice,
          price: updates.wholesalePrice,
          minStock: updates.minStock,
        };
      }
      return p;
    });

    setProducts(updatedProducts);
    saveLocalWholesaleOverride(id, updates);
    void setCachedProducts(updatedProducts);
    setEditingWholesaleProduct(null);
    showToast('Configuración mayorista guardada con éxito');

    setSupabaseSyncStatus('syncing');
    const ok = await updateProductWholesale(id, {
      is_wholesale: updates.isWholesale,
      wholesale_stock: updates.wholesaleStock,
      wholesale_cost: updates.wholesaleCost,
      wholesale_price: updates.wholesalePrice,
      wholesale_min_stock: updates.minStock,
    });
    setSupabaseSyncStatus(ok ? 'online' : 'offline');
  };

  // Modales Rápidos desde el Menú Contextual de la Tabla
  const [stockModalProduct, setStockModalProduct] = useState<{ product: Product; mode: 'reorder' | 'audit' | 'history' } | null>(null);
  const [modalQtyInput, setModalQtyInput] = useState<number | string>(25);
  const [modalCostInput, setModalCostInput] = useState<number | string>(0);

  // Modal para crear / editar cliente
  const [newClientModalOpen, setNewClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    rif: '',
    city: 'Valencia',
    phone: '',
    address: '',
    sellerId: '',
    discount: '0',
    creditLimit: '0',
    creditDays: '0',
  });

  // Modal para crear / editar vendedor
  const [newSellerModalOpen, setNewSellerModalOpen] = useState(false);
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null);
  const [newSellerForm, setNewSellerForm] = useState({
    name: '',
    zone: '',
    phone: '',
    cedula: '',
    commissionRate: '5',
  });

  // Modal para confirmar eliminación de vendedor
  const [sellerToDelete, setSellerToDelete] = useState<Seller | null>(null);

  // Estados de gestión e historial de clientes
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [clientBlockedWarning, setClientBlockedWarning] = useState<{ client: Client; count: number; totalBilled: number; pendingDebt: number } | null>(null);
  const [clientHistoryModal, setClientHistoryModal] = useState<Client | null>(null);

  // Estados para el visor de ventas concretadas por vendedor
  const [sellerSalesHistoryModal, setSellerSalesHistoryModal] = useState<Seller | null>(null);
  const [sellerSalesSearch, setSellerSalesSearch] = useState('');
  const [sellerSalesStatusFilter, setSellerSalesStatusFilter] = useState<'Todas' | 'PorPagar' | 'Pagada' | 'Credito'>('Todas');

  // Estados para el Tutorial y Recorrido Guiado en Vivo
  const [tutorialModalOpen, setTutorialModalOpen] = useState(false);
  const [tutorialActiveTab, setTutorialActiveTab] = useState<'inventory' | 'invoicing' | 'receiving' | 'cxc' | 'commissions' | 'clients' | 'analytics' | 'rates'>('inventory');
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  // Toast de notificación y sidebar móvil
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Estado del Constructor de Facturas Mayoristas
  const [selectedClientId, setSelectedClientId] = useState(INITIAL_CLIENTS[0]?.id || '');
  const [selectedSellerId, setSelectedSellerId] = useState(INITIAL_SELLERS[0]?.id || '');
  const [invoiceCommissionRate, setInvoiceCommissionRate] = useState<string | number>('');
  const [invoiceDispatchAddress, setInvoiceDispatchAddress] = useState('');
  const [paymentCondition, setPaymentCondition] = useState('Contado (Divisas / Zelle)');
  const [documentType, setDocumentType] = useState('Nota de Entrega Mayorista (Exenta)');

  // Mantener selección válida de cliente y vendedor al cargar o modificar registros
  useEffect(() => {
    const validClients = clients.filter(c => !c.isDeleted);
    if (validClients.length > 0 && (!selectedClientId || !validClients.some(c => c.id === selectedClientId))) {
      setSelectedClientId(validClients[0].id);
    }
  }, [clients, selectedClientId]);

  useEffect(() => {
    const validSellers = sellers.filter(s => !s.isDeleted && s.isActive !== false);
    if (validSellers.length > 0 && (!selectedSellerId || !validSellers.some(s => s.id === selectedSellerId))) {
      setSelectedSellerId(validSellers[0].id);
    }
  }, [sellers, selectedSellerId]);

  // Sincronizar dirección de despacho y vendedor asignado al cambiar cliente seleccionado
  useEffect(() => {
    const cl = clients.find(c => c.id === selectedClientId);
    if (cl) {
      setInvoiceDispatchAddress(cl.address || cl.city || 'Valencia, Edo. Carabobo');
      // Autoseleccionar vendedor asignado al cliente si existe, manteniendo libre edición
      if (cl.sellerId) {
        const sellerExists = sellers.some(s => s.id === cl.sellerId && !s.isDeleted && s.isActive !== false);
        if (sellerExists) {
          setSelectedSellerId(cl.sellerId);
        }
      }
    }
  }, [selectedClientId, clients, sellers]);
  const [invoiceCart, setInvoiceCart] = useState<InvoiceLine[]>([]);
  const [editingInvoicePrices, setEditingInvoicePrices] = useState<Record<string, string>>({});

  const handleInvoiceLinePriceChange = (productId: string, rawValue: string) => {
    setEditingInvoicePrices(prev => ({ ...prev, [productId]: rawValue }));
    const parsed = parseFloat(rawValue);
    if (!isNaN(parsed) && parsed > 0) {
      setInvoiceCart(prev =>
        prev.map(line => (line.productId === productId ? { ...line, price: parsed } : line))
      );
    }
  };

  const handleInvoiceLinePriceBlur = (productId: string) => {
    const rawValue = editingInvoicePrices[productId];
    if (rawValue !== undefined) {
      const parsed = parseFloat(rawValue);
      if (isNaN(parsed) || parsed <= 0) {
        const prod = products.find(p => p.id === productId);
        const fallbackPrice =
          prod?.wholesalePrice && prod.wholesalePrice > 0
            ? prod.wholesalePrice
            : prod?.price && prod.price > 0
            ? prod.price
            : 1;
        setInvoiceCart(prev =>
          prev.map(line => (line.productId === productId ? { ...line, price: Number(fallbackPrice.toFixed(2)) } : line))
        );
      } else {
        setInvoiceCart(prev =>
          prev.map(line => (line.productId === productId ? { ...line, price: Number(parsed.toFixed(2)) } : line))
        );
      }
      setEditingInvoicePrices(prev => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
  };

  const [partSearchResetKey, setPartSearchResetKey] = useState(0);
  const [customInvoiceNumber, setCustomInvoiceNumber] = useState<string | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  // Correlativo automático sugerido por defecto (número más alto + 1 en 5 dígitos)
  const defaultNextInvoiceNumber = useMemo(() => {
    const numericInvoices = invoices
      .map(inv => {
        const clean = inv.id.replace(/\D/g, '');
        const num = parseInt(clean, 10);
        return isNaN(num) ? 0 : num;
      })
      .filter(n => n > 0);
    const highestNum = numericInvoices.length > 0 ? Math.max(...numericInvoices) : 0;
    return String(highestNum + 1).padStart(5, '0');
  }, [invoices]);

  const resolvedInvoiceNumber = useMemo(() => {
    if (customInvoiceNumber === null) return defaultNextInvoiceNumber;
    return customInvoiceNumber.trim() || defaultNextInvoiceNumber;
  }, [customInvoiceNumber, defaultNextInvoiceNumber]);

  const isDuplicateInvoiceNumber = useMemo(() => {
    const target = resolvedInvoiceNumber.toLowerCase();
    return invoices.some(inv => inv.id.trim().toLowerCase() === target);
  }, [invoices, resolvedInvoiceNumber]);

  // Sincronizar título de la pestaña con el documento activo para que al Guardar como PDF
  // el navegador sugiera automáticamente: [CLIENTE] - [TIPO DOC] #[PREFIJO]-[NUMERO].pdf
  useEffect(() => {
    if (previewInvoice) {
      document.title = getDocumentPdfTitle(previewInvoice);
    } else {
      document.title = ORIGINAL_DOCUMENT_TITLE;
    }
    return () => {
      document.title = ORIGINAL_DOCUMENT_TITLE;
    };
  }, [previewInvoice]);

  // Manejador centralizado para imprimir o guardar PDF garantizando el título del cliente
  const handlePrintPdfDocument = () => {
    if (previewInvoice) {
      document.title = getDocumentPdfTitle(previewInvoice);
    }
    window.print();
  };
  const [expressActivationModalProduct, setExpressActivationModalProduct] = useState<Product | null>(null);
  const [expressForm, setExpressForm] = useState({
    suggestedPrice: 0,
    billQty: 1,
    initialStock: 1,
  });

  // Estado del Módulo de Ingreso de Mercancía
  const [receiptSupplier, setReceiptSupplier] = useState('');
  const [receiptRef, setReceiptRef] = useState('');
  const [updateCatalogOnReceipt, setUpdateCatalogOnReceipt] = useState(false);
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);

  // Estados para Ingreso Rápido de Mercancía (Buscador superior inteligente + Fila rápida inline)
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [batchSearchOpen, setBatchSearchOpen] = useState(false);
  const batchSearchContainerRef = useRef<HTMLDivElement>(null);

  const [quickRowSku, setQuickRowSku] = useState('');
  const [quickRowProduct, setQuickRowProduct] = useState<Product | null>(null);
  const [quickRowQty, setQuickRowQty] = useState<number>(10);
  const [quickRowCost, setQuickRowCost] = useState<number>(0);
  const [quickRowPrice, setQuickRowPrice] = useState<number>(0);
  const [quickRowDropdownOpen, setQuickRowDropdownOpen] = useState(false);
  const quickRowSkuInputRef = useRef<HTMLInputElement>(null);
  const quickRowQtyInputRef = useRef<HTMLInputElement>(null);
  const quickRowContainerRef = useRef<HTMLDivElement>(null);

  // Cerrar menús de autocompletado al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        batchSearchContainerRef.current &&
        !batchSearchContainerRef.current.contains(e.target as Node)
      ) {
        setBatchSearchOpen(false);
      }
      if (
        quickRowContainerRef.current &&
        !quickRowContainerRef.current.contains(e.target as Node)
      ) {
        setQuickRowDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [newProductModalOpen, setNewProductModalOpen] = useState(false);
  const [newPartForm, setNewPartForm] = useState({
    name: '',
    sku: '',
    category: 'Tren Delantero',
    supplier: 'MOOG Chassis',
    stock: 30,
    minStock: 20,
    cost: 15.00,
    price: 26.00
  });

  // Filtro de Comisiones
  const [commissionFilterSeller, setCommissionFilterSeller] = useState('Todos');
  const [commissionFilterStatus, setCommissionFilterStatus] = useState('Todas');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const cxcSearchInputRef = useRef<HTMLInputElement>(null);

  // Atajo de teclado '/' unificado para enfocar el buscador principal del módulo activo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (
        e.key === '/' &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT' &&
        !activeEl?.isContentEditable
      ) {
        const target = document.querySelector<HTMLInputElement>('main input[data-module-search="true"]');
        if (target) {
          e.preventDefault();
          target.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModule]);

  // Cerrar menú contextual si se hace click fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (openActionRowId && !(e.target as HTMLElement).closest('.action-menu-container')) {
        setOpenActionRowId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openActionRowId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3500);
  };



  // Alcance de productos para filtros según modo activo (Mayorista vs Catálogo General)
  const scopedInventoryProducts = useMemo(() => {
    return catalogFilterMode === 'all' ? products : products.filter(p => Boolean(p.isWholesale));
  }, [products, catalogFilterMode]);

  // Categorías dinámicas ordenadas: 1° Motor, 2° Tren Delantero, 3° Alfabético
  const wholesaleCategories = useMemo(() => {
    const uniqueCats = Array.from(
      new Set(scopedInventoryProducts.map(p => (p.category || '').trim()).filter(Boolean))
    );

    return uniqueCats.sort((a, b) => {
      const aLower = a.toLowerCase();
      const bLower = b.toLowerCase();

      const getRank = (cat: string) => {
        if (cat.includes('motor')) return 1;
        if (cat.includes('tren delantero')) return 2;
        return 3;
      };

      const rankA = getRank(aLower);
      const rankB = getRank(bLower);

      if (rankA !== rankB) return rankA - rankB;
      return a.localeCompare(b, 'es', { sensitivity: 'base' });
    });
  }, [scopedInventoryProducts]);

  // Pestañas (pills) para la barra de navegación del catálogo
  const categoryTabs = useMemo(() => {
    return ['Todos', 'Stock Crítico', ...wholesaleCategories];
  }, [wholesaleCategories]);

  // Lista para el dropdown de categorías
  const categoriesList = useMemo(() => {
    return ['Todas', ...wholesaleCategories];
  }, [wholesaleCategories]);

  const suppliersList = useMemo(() => {
    const list = Array.from(new Set(scopedInventoryProducts.map(p => (p.supplier || '').trim()).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' })
    );
    return ['Todos', ...list];
  }, [scopedInventoryProducts]);

  // Resetear filtros de categoría/marca si ya no existen en el alcance seleccionado
  useEffect(() => {
    if (activeCategoryTab !== 'Todos' && activeCategoryTab !== 'Stock Crítico' && !wholesaleCategories.includes(activeCategoryTab)) {
      setActiveCategoryTab('Todos');
    }
  }, [wholesaleCategories, activeCategoryTab]);

  useEffect(() => {
    if (selectedCategory !== 'Todas' && !categoriesList.includes(selectedCategory)) {
      setSelectedCategory('Todas');
    }
  }, [categoriesList, selectedCategory]);

  useEffect(() => {
    if (selectedSupplier !== 'Todos' && !suppliersList.includes(selectedSupplier)) {
      setSelectedSupplier('Todos');
    }
  }, [suppliersList, selectedSupplier]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  // Filtrado de productos para la tabla de inventario (con useDeferredValue e insensible a acentos)
  const filteredProducts = useMemo(() => {
    const q = normalizeSearchText(deferredSearchQuery.trim());
    const normalizedTab = normalizeSearchText(activeCategoryTab);
    return products.filter(p => {
      const matchesWholesaleMode = catalogFilterMode === 'all' || p.isWholesale === true;

      const matchesTab =
        activeCategoryTab === 'Todos' ||
        (activeCategoryTab === 'Stock Crítico' && p.stock <= p.minStock) ||
        normalizeSearchText(p.category).includes(normalizedTab);

      const matchesSearch =
        !q ||
        normalizeSearchText(p.name).includes(q) ||
        normalizeSearchText(p.sku).includes(q) ||
        normalizeSearchText(p.supplier).includes(q) ||
        normalizeSearchText(p.category).includes(q) ||
        normalizeSearchText(p.categorySection).includes(q);

      const matchesCatDropdown = selectedCategory === 'Todas' || p.category === selectedCategory;
      const matchesSupDropdown = selectedSupplier === 'Todos' || p.supplier === selectedSupplier;

      let matchesStockLevel = true;
      if (selectedStockLevel === 'Alto') matchesStockLevel = p.stock > p.minStock;
      if (selectedStockLevel === 'Bajo') matchesStockLevel = p.stock > 0 && p.stock <= p.minStock;
      if (selectedStockLevel === 'Agotado') matchesStockLevel = p.stock === 0;

      return matchesWholesaleMode && matchesTab && matchesSearch && matchesCatDropdown && matchesSupDropdown && matchesStockLevel;
    });
  }, [products, catalogFilterMode, activeCategoryTab, deferredSearchQuery, selectedCategory, selectedSupplier, selectedStockLevel]);

  // Exportar Inventario Filtrado a CSV (Blob + UTF-8 BOM seguro)
  const handleExportCsv = () => {
    if (filteredProducts.length === 0) {
      showToast('No hay repuestos para exportar con los filtros actuales');
      return;
    }

    const isGeneralCatalog = catalogFilterMode === 'all';
    const headers = isGeneralCatalog
      ? [
          'SKU',
          'Repuesto',
          'Categoría',
          'Marca',
          'Canal Mayorista',
          'Stock Mayorista',
          'Stock Detal',
          'Costo Cotizador USD',
          'Precio Detal USD',
          'Precio Mayorista USD',
          `Precio Mayorista Bs (${activeRateLabel})`,
        ]
      : [
          'SKU',
          'Repuesto',
          'Categoría',
          'Marca',
          'Canal Mayorista',
          'Stock Mayorista',
          'Costo Mayorista USD',
          'Precio Mayorista USD',
          `Precio Mayorista Bs (${activeRateLabel})`,
        ];

    const rows = filteredProducts.map(p => {
      const baseRow: Array<string | number> = [
        p.sku,
        p.name,
        p.category,
        p.supplier,
        p.isWholesale ? 'Mayorista' : 'Solo Detal',
        p.wholesaleStock ?? p.stock,
      ];

      if (isGeneralCatalog) {
        return [
          ...baseRow,
          p.retailStock ?? 0,
          (p.retailCost ?? p.cost ?? 0).toFixed(2),
          (p.retailPrice ?? p.price ?? 0).toFixed(2),
          (p.wholesalePrice ?? p.price).toFixed(2),
          ((p.wholesalePrice ?? p.price) * bcvRate).toFixed(2),
        ];
      }

      return [
        ...baseRow,
        (p.wholesaleCost ?? p.cost).toFixed(2),
        (p.wholesalePrice ?? p.price).toFixed(2),
        ((p.wholesalePrice ?? p.price) * bcvRate).toFixed(2),
      ];
    });

    downloadCsvFile(
      `inventario_mayorista_sotomayor_${getTodayLocalDateStr()}.csv`,
      headers,
      rows
    );
    showToast(`Se exportaron ${filteredProducts.length} repuestos a CSV exitosamente`);
  };

  // Acción desde el modal contextual de Stock (Depósito Mayorista)
  const handleConfirmStockModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    const { product, mode } = stockModalProduct;
    const qtyNum = Number(modalQtyInput) || 0;
    const currentWStock = product.wholesaleStock ?? product.stock ?? 0;
    const updatedStock = mode === 'reorder' ? currentWStock + qtyNum : Math.max(0, qtyNum);
    const updatedCost = Number(modalCostInput) > 0 ? Number(modalCostInput) : (product.wholesaleCost ?? product.cost);

    setProducts(prev =>
      prev.map(item => {
        if (item.id !== product.id) return item;
        return {
          ...item,
          wholesaleStock: updatedStock,
          stock: updatedStock,
          wholesaleCost: updatedCost,
          cost: updatedCost,
        };
      })
    );

    saveLocalWholesaleOverride(product.id, {
      wholesaleStock: updatedStock,
      wholesaleCost: updatedCost,
    });

    supabase
      .from('products')
      .update({
        wholesale_stock: updatedStock,
        wholesale_cost: updatedCost,
      })
      .eq('id', product.id)
      .then();

    setStockHistory(prev => [
      {
        id: Date.now(),
        date: formatLocalDateTimeNow(),
        sku: product.sku,
        product: product.name,
        type: mode === 'reorder' ? 'Ingreso Mayorista' : 'Auditoría Stock Mayorista',
        qty: mode === 'reorder' ? `+${qtyNum} Mayor` : `${updatedStock - currentWStock >= 0 ? '+' : ''}${updatedStock - currentWStock} Mayor`,
        user: 'Admin Sotomayor'
      },
      ...prev
    ]);

    showToast(
      mode === 'reorder'
        ? `Se ingresaron +${qtyNum} und. al stock mayorista de ${product.sku}`
        : `Stock mayorista de ${product.sku} auditado a ${updatedStock} und.`
    );
    setStockModalProduct(null);
  };

  // Función para calcular Precio Sugerido Mayorista (Fórmula B: Costo Cotizador + 25%)
  const getFormulaBPrice = (product: Product): number => {
    const baseCost = (product.retailCost && product.retailCost > 0)
      ? product.retailCost
      : ((product.cost && product.cost > 0) ? product.cost : (product.price > 0 ? Number((product.price * 0.75).toFixed(2)) : 10));
    return Number((baseCost * 1.25).toFixed(2));
  };

  // Abrir Modal Express de Activación Mayorista
  const openExpressActivationModal = (product: Product) => {
    const suggested = getFormulaBPrice(product);
    setExpressForm({
      suggestedPrice: suggested,
      billQty: 1,
      initialStock: 1,
    });
    setExpressActivationModalProduct(product);
  };

  // Confirmar activación express e incluir en el carrito de la factura
  const handleConfirmExpressActivation = () => {
    if (!expressActivationModalProduct) return;
    const baseCost = (expressActivationModalProduct.retailCost && expressActivationModalProduct.retailCost > 0)
      ? expressActivationModalProduct.retailCost
      : ((expressActivationModalProduct.cost && expressActivationModalProduct.cost > 0) ? expressActivationModalProduct.cost : (expressActivationModalProduct.price > 0 ? Number((expressActivationModalProduct.price * 0.75).toFixed(2)) : 10));

    const finalPrice = Math.max(0.01, Number(expressForm.suggestedPrice) || 0.01);
    const finalQty = Math.max(1, Number(expressForm.billQty) || 1);
    const finalStock = Math.max(finalQty, Number(expressForm.initialStock) || finalQty);

    setInvoiceCart(prev => {
      const exists = prev.find(i => i.productId === expressActivationModalProduct.id);
      if (exists) {
        return prev.map(i =>
          i.productId === expressActivationModalProduct.id
            ? {
                ...i,
                qty: i.qty + finalQty,
                price: finalPrice,
                isPendingWholesaleActivation: true,
                assignedWholesaleCost: baseCost,
                initialWholesaleStock: (i.initialWholesaleStock ?? 0) + finalStock
              }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: expressActivationModalProduct.id,
          name: expressActivationModalProduct.name,
          sku: expressActivationModalProduct.sku,
          qty: finalQty,
          price: finalPrice,
          isPendingWholesaleActivation: true,
          assignedWholesaleCost: baseCost,
          initialWholesaleStock: finalStock
        }
      ];
    });

    const sku = expressActivationModalProduct.sku;
    setExpressActivationModalProduct(null);
    setPartSearchResetKey(k => k + 1);
    setIsInvoiceDrawerOpen(true);
    showToast(`⚡ ${sku} incorporado a la factura. Se activará en mayorista al emitir.`);
  };

  // Agregar repuesto directamente a la factura en curso desde el menú contextual
  const handleSendToInvoice = (product: Product) => {
    if (!product.isWholesale) {
      openExpressActivationModal(product);
      return;
    }
    const wCost = product.wholesaleCost ?? product.cost ?? 0;
    const wPrice = product.wholesalePrice ?? product.price ?? 0;
    if (wCost > 0 && wPrice <= wCost) {
      const confirmAdd = window.confirm(
        `⚠️ ADVERTENCIA DE RENTABILIDAD:\n\n` +
        `El repuesto "${product.name}" (${product.sku}) tiene un Precio Mayorista ($${wPrice.toFixed(2)}) ` +
        `menor o igual a su Costo ($${wCost.toFixed(2)}).\n\n` +
        `Margen comercial negativo o nulo. ¿Estás seguro de que deseas agregarlo de todas formas a la factura?`
      );
      if (!confirmAdd) return;
    }
    setInvoiceCart(prev => {
      const exists = prev.find(i => i.productId === product.id);
      if (exists) {
        return prev.map(i => (i.productId === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { productId: product.id, name: product.name, sku: product.sku, qty: 1, price: product.wholesalePrice ?? product.price }];
    });
    setOpenActionRowId(null);
    setIsInvoiceDrawerOpen(true);
    showToast(`${product.sku} agregado a la factura en curso`);
  };

  // Crear un nuevo repuesto en el catálogo (persistido en Supabase)
  const handleCreateNewPart = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newPartForm.name.trim();
    const cleanSku = newPartForm.sku.toUpperCase().trim();
    if (!cleanName || !cleanSku) {
      showToast('Ingresa el nombre y el SKU del repuesto.');
      return;
    }

    const stock = Math.max(0, Number(newPartForm.stock) || 0);
    const minStock = Math.max(0, Number(newPartForm.minStock) || 10);
    const cost = Math.max(0, Number(newPartForm.cost) || 0);
    const price = Math.max(0, Number(newPartForm.price) || 0);

    setSupabaseSyncStatus('syncing');
    const saved = await insertNewProduct({
      sku: cleanSku,
      name: cleanName,
      category: newPartForm.category,
      supplier: newPartForm.supplier,
      cost,
      price,
      wholesaleStock: stock,
    });

    const created: Product = saved
      ? {
          ...saved,
          category: saved.category || newPartForm.category,
          supplier: saved.supplier || newPartForm.supplier,
          minStock: saved.minStock || minStock,
          isWholesale: true,
          wholesaleStock: stock,
          stock,
          wholesaleCost: cost,
          cost,
          wholesalePrice: price,
          price,
        }
      : {
          id: `prod-${Date.now()}`,
          name: cleanName,
          sku: cleanSku,
          category: newPartForm.category,
          supplier: newPartForm.supplier,
          supplierColor: 'bg-orange-600',
          stock,
          minStock,
          cost,
          price,
          isWholesale: true,
          wholesaleStock: stock,
          wholesaleCost: cost,
          wholesalePrice: price,
          location: 'Pasillo Nuevo',
          iconBg: 'bg-orange-50',
        };

    if (!saved) {
      saveLocalWholesaleOverride(created.id, {
        isWholesale: true,
        wholesaleStock: stock,
        wholesaleCost: cost,
        wholesalePrice: price,
      });
      setSupabaseSyncStatus('offline');
    } else {
      setSupabaseSyncStatus('online');
    }

    setProducts(prev => [created, ...prev]);
    if (activeModule === 'receiving') {
      setReceiptItems(prev => [
        ...prev,
        {
          productId: created.id,
          sku: created.sku,
          name: created.name,
          brand: created.supplier,
          qtyToEnter: created.stock > 0 ? created.stock : 1,
          unitCost: created.cost,
          newPrice: created.price
        }
      ]);
      showToast(
        saved
          ? `Repuesto ${created.sku} guardado en Supabase y añadido al lote`
          : `Repuesto ${created.sku} guardado localmente y añadido al lote`
      );
    } else {
      showToast(
        saved
          ? `Repuesto ${created.sku} guardado en Supabase`
          : `Repuesto ${created.sku} guardado en almacenamiento local`
      );
    }
    setNewProductModalOpen(false);
    setNewPartForm({
      name: '',
      sku: '',
      category: 'Tren Delantero',
      supplier: 'MOOG Chassis',
      stock: 30,
      minStock: 20,
      cost: 15.00,
      price: 26.00
    });
  };

  // Abrir modal para crear o editar cliente
  const handleOpenCreateClient = () => {
    setEditingClient(null);
    setNewClientForm({
      name: '',
      rif: '',
      city: 'Valencia',
      phone: '',
      address: '',
      sellerId: '',
      discount: '0',
      creditLimit: '0',
      creditDays: '0',
    });
    setNewClientModalOpen(true);
  };

  const handleOpenEditClient = (client: Client) => {
    setEditingClient(client);
    setNewClientForm({
      name: client.name || '',
      rif: client.rif || '',
      city: client.city || 'Valencia',
      phone: getValidClientPhone(client.phone),
      address: client.address || '',
      sellerId: client.sellerId || '',
      discount: String(client.discount ?? 0),
      creditLimit: String(client.creditLimit ?? 0),
      creditDays: String(client.creditDays ?? 0),
    });
    setNewClientModalOpen(true);
  };

  // Crear o actualizar un cliente mayorista
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newClientForm.name.trim();
    const cleanRif = newClientForm.rif.toUpperCase().trim();
    if (!cleanName || !cleanRif) {
      showToast('Ingresa la razón social y el RIF del cliente.');
      return;
    }

    const rifDuplicate = clients.some(
      c =>
        !c.isDeleted &&
        c.id !== editingClient?.id &&
        (c.rif || '').toUpperCase().trim() === cleanRif
    );
    if (rifDuplicate) {
      showToast(`Ya existe un cliente registrado con el RIF "${cleanRif}".`);
      return;
    }

    const savedClient: Client = {
      id: editingClient ? editingClient.id : `cli-${Date.now()}`,
      name: cleanName,
      rif: cleanRif,
      city: newClientForm.city.trim() || 'Valencia',
      phone: getValidClientPhone(newClientForm.phone),
      address: newClientForm.address.trim() || undefined,
      sellerId: newClientForm.sellerId || undefined,
      discount: Math.max(0, Math.min(100, Number(newClientForm.discount) || 0)),
      creditLimit: Math.max(0, Number(newClientForm.creditLimit) || 0),
      creditDays: Math.max(0, Math.round(Number(newClientForm.creditDays) || 0)),
      isDeleted: false,
    };

    if (editingClient) {
      setClients(prev => prev.map(c => (c.id === editingClient.id ? savedClient : c)));
    } else {
      setClients(prev => [savedClient, ...prev]);
    }

    const wasEditing = Boolean(editingClient);
    setNewClientModalOpen(false);
    setEditingClient(null);
    setNewClientForm({
      name: '',
      rif: '',
      city: 'Valencia',
      phone: '',
      address: '',
      sellerId: '',
      discount: '0',
      creditLimit: '0',
      creditDays: '0',
    });

    setSupabaseSyncStatus('syncing');
    const ok = await upsertWholesaleClient(savedClient);
    if (ok) {
      setSupabaseSyncStatus('online');
      showToast(
        wasEditing
          ? `Cliente ${savedClient.name} actualizado en Supabase`
          : `Cliente ${savedClient.name} guardado en la nube de Supabase`
      );
    } else {
      setSupabaseSyncStatus('offline');
      showToast(
        wasEditing
          ? `Cliente ${savedClient.name} actualizado en almacenamiento local`
          : `Cliente ${savedClient.name} guardado en almacenamiento local`
      );
    }
  };

  // Obtener iniciales para el avatar del vendedor
  const getAvatarInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'VE';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // Abrir modal para crear o editar vendedor
  const handleOpenCreateSeller = () => {
    setEditingSeller(null);
    setNewSellerForm({
      name: '',
      zone: '',
      phone: '',
      cedula: '',
      commissionRate: '5',
    });
    setNewSellerModalOpen(true);
  };

  const handleOpenEditSeller = (seller: Seller) => {
    setEditingSeller(seller);
    setNewSellerForm({
      name: seller.name || '',
      zone: seller.zone || '',
      phone: seller.phone === 'Sin teléfono' ? '' : (seller.phone || ''),
      cedula: seller.cedula || '',
      commissionRate: String(seller.commissionRate ?? 5),
    });
    setNewSellerModalOpen(true);
  };

  // Crear o actualizar un vendedor
  const handleCreateSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newSellerForm.name.trim();
    if (!trimmedName || trimmedName.length < 3) {
      showToast('El nombre del vendedor debe tener al menos 3 caracteres');
      return;
    }

    // Validación 1: Nombre duplicado (insensible a mayúsculas/minúsculas)
    const nameExists = sellers.some(
      s =>
        !s.isDeleted &&
        s.id !== editingSeller?.id &&
        s.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (nameExists) {
      showToast(`Ya existe un vendedor registrado con el nombre "${trimmedName}"`);
      return;
    }

    // Validación 2: Teléfono duplicado
    const cleanPhone = newSellerForm.phone.replace(/\D/g, '');
    if (cleanPhone.length >= 7) {
      const phoneExists = sellers.some(
        s =>
          !s.isDeleted &&
          s.id !== editingSeller?.id &&
          (s.phone || '').replace(/\D/g, '') === cleanPhone
      );
      if (phoneExists) {
        showToast('Ya existe un asesor registrado con este número de teléfono');
        return;
      }
    }

    const parsedRate = Math.max(0, Math.min(20, Number(newSellerForm.commissionRate) || 0));
    const savedSeller: Seller = {
      id: editingSeller ? editingSeller.id : `vend-${Date.now()}`,
      name: trimmedName,
      zone: newSellerForm.zone.trim() || 'Valencia / General',
      phone: newSellerForm.phone.trim() || 'Sin teléfono',
      cedula: newSellerForm.cedula.trim() || undefined,
      commissionRate: parsedRate,
      bonusRate: editingSeller?.bonusRate ?? 1.0,
      avatar: getAvatarInitials(trimmedName),
      isActive: editingSeller ? editingSeller.isActive !== false : true,
      isDeleted: false,
      createdAt: editingSeller?.createdAt || new Date().toISOString(),
    };

    const wasEditing = Boolean(editingSeller);
    if (editingSeller) {
      setSellers(prev => prev.map(s => (s.id === editingSeller.id ? savedSeller : s)));
    } else {
      setSellers(prev => [...prev, savedSeller]);
    }
    setNewSellerModalOpen(false);
    setEditingSeller(null);
    setNewSellerForm({
      name: '',
      zone: '',
      phone: '',
      cedula: '',
      commissionRate: '5',
    });

    setSupabaseSyncStatus('syncing');
    const ok = await upsertWholesaleSeller(savedSeller);
    if (ok) {
      setSupabaseSyncStatus('online');
      showToast(
        wasEditing
          ? `Asesor comercial ${savedSeller.name} actualizado en Supabase`
          : `Asesor comercial ${savedSeller.name} guardado en Supabase`
      );
    } else {
      setSupabaseSyncStatus('offline');
      showToast(
        wasEditing
          ? `Asesor comercial ${savedSeller.name} actualizado en almacenamiento local`
          : `Asesor comercial ${savedSeller.name} guardado en almacenamiento local`
      );
    }
  };

  // Alternar estado activo / inactivo de un vendedor (Soft inactivate)
  const handleToggleSellerActive = async (sellerId: string) => {
    const s = sellers.find(item => item.id === sellerId);
    if (!s) return;
    const nextState = s.isActive === false ? true : false;

    setSellers(prev =>
      prev.map(item => (item.id === sellerId ? { ...item, isActive: nextState } : item))
    );

    setSupabaseSyncStatus('syncing');
    const ok = await toggleWholesaleSellerActive(sellerId, nextState);
    if (ok) {
      setSupabaseSyncStatus('online');
      showToast(`Asesor ${s.name} ${nextState ? 'activado' : 'inactivado'} en Supabase`);
    } else {
      setSupabaseSyncStatus('offline');
      showToast(`Asesor ${s.name} ${nextState ? 'activado' : 'inactivado'} localmente`);
    }
  };

  // Solicitar eliminación de un vendedor con validaciones estrictas
  const handleRequestDeleteSeller = (seller: Seller) => {
    // Validación 1: Integridad contable estricta (no eliminar si tiene facturas asociadas)
    const hasInvoices = invoices.some(i => i.sellerId === seller.id);
    if (hasInvoices) {
      showToast('No se puede eliminar a este asesor porque tiene facturas históricas registradas. Puedes marcarlo como Inactivo para que no aparezca en nuevas ventas.');
      return;
    }

    // Validación 2: Límite mínimo de vendedores en el sistema (al menos 1)
    const remainingSellers = sellers.filter(s => !s.isDeleted && s.id !== seller.id);
    if (remainingSellers.length === 0) {
      showToast('Debe existir al menos 1 vendedor registrado en el sistema.');
      return;
    }

    // Abrir modal de confirmación
    setSellerToDelete(seller);
  };

  // Confirmar eliminación lógica (Soft-delete en memoria, LocalStorage y Supabase)
  const handleConfirmDeleteSeller = async () => {
    if (!sellerToDelete) return;
    const targetId = sellerToDelete.id;
    const targetName = sellerToDelete.name;

    // Actualizar estado en memoria
    setSellers(prev =>
      prev.map(s => (s.id === targetId ? { ...s, isDeleted: true, isActive: false } : s))
    );

    // Reasignar selector de factura si el asesor activo era este
    const nextSeller = sellers.find(s => !s.isDeleted && s.id !== targetId);
    if (selectedSellerId === targetId && nextSeller) {
      setSelectedSellerId(nextSeller.id);
    }
    setSellerToDelete(null);

    setSupabaseSyncStatus('syncing');
    const ok = await softDeleteWholesaleSeller(targetId);
    if (ok) {
      setSupabaseSyncStatus('online');
      showToast(`Asesor comercial ${targetName} eliminado correctamente en Supabase`);
    } else {
      setSupabaseSyncStatus('offline');
      showToast(`Asesor comercial ${targetName} eliminado localmente`);
    }
  };

  // Solicitar eliminación de un cliente con validaciones estrictas
  const handleRequestDeleteClient = (client: Client) => {
    // Buscar facturas asociadas a este cliente (por clientId, RIF o nombre)
    const clientInvoices = invoices.filter(inv =>
      inv.clientId === client.id ||
      inv.clientRif.toLowerCase().trim() === client.rif.toLowerCase().trim() ||
      inv.clientName.toLowerCase().trim() === client.name.toLowerCase().trim()
    );

    // Validación 1: Integridad contable estricta (no eliminar si tiene facturas emitidas)
    if (clientInvoices.length > 0) {
      const totalBilled = clientInvoices.reduce((acc, inv) => acc + (inv.totalUsd || 0), 0);
      const pendingDebt = clientInvoices.reduce((acc, inv) => {
        const p = inv.balancePendingUsd !== undefined ? inv.balancePendingUsd : (inv.status === 'Cobrada' ? 0 : inv.totalUsd);
        return acc + p;
      }, 0);

      setClientBlockedWarning({
        client,
        count: clientInvoices.length,
        totalBilled,
        pendingDebt
      });
      return;
    }

    // Validación 2: Límite mínimo de clientes en el sistema (al menos 1)
    const remainingClients = clients.filter(c => !c.isDeleted && c.id !== client.id);
    if (remainingClients.length === 0) {
      showToast('Debe existir al menos 1 cliente mayorista registrado en el sistema.');
      return;
    }

    // Abrir modal de confirmación para cliente sin facturas
    setClientToDelete(client);
  };

  // Confirmar eliminación lógica de cliente
  const handleConfirmDeleteClient = async () => {
    if (!clientToDelete) return;
    const targetId = clientToDelete.id;
    const targetName = clientToDelete.name;

    // Actualizar estado en memoria con borrado lógico (isDeleted: true)
    setClients(prev => prev.map(c => (c.id === targetId ? { ...c, isDeleted: true } : c)));

    // Reasignar selector de factura si el cliente activo era este
    const remaining = clients.filter(c => !c.isDeleted && c.id !== targetId);
    if (selectedClientId === targetId && remaining.length > 0) {
      setSelectedClientId(remaining[0].id);
    }

    setClientToDelete(null);

    setSupabaseSyncStatus('syncing');
    const ok = await softDeleteWholesaleClient(targetId);
    if (ok) {
      setSupabaseSyncStatus('online');
      showToast(`Cliente "${targetName}" marcado como inactivo en Supabase (historial contable protegido).`);
    } else {
      setSupabaseSyncStatus('offline');
      showToast(`Cliente "${targetName}" marcado como inactivo localmente.`);
    }
  };

  // Conmutar estado de pago de comisión a un vendedor (Comisión Pagada <-> Pendiente)
  const handleToggleCommissionPaid = async (inv: Invoice) => {
    const nextPaid = !inv.commissionPaid;
    const paidAt = nextPaid ? new Date().toISOString() : undefined;

    // Actualizar estado en memoria reactivo inmediatamente
    setInvoices(prev =>
      prev.map(item =>
        item.id === inv.id
          ? { ...item, commissionPaid: nextPaid, commissionPaidAt: paidAt }
          : item
      )
    );

    setSupabaseSyncStatus('syncing');
    const ok = await updateWholesaleInvoiceCommissionPaid(inv.id, nextPaid, paidAt);
    setSupabaseSyncStatus(ok ? 'online' : 'offline');

    const amountFormatted = `$${(inv.commissionUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
    if (nextPaid) {
      showToast(`✓ Comisión de ${amountFormatted} (Factura ${formatInvoiceDisplayNumber(inv.id)}) registrada como PAGADA a ${inv.sellerName || 'asesor'}`);
    } else {
      showToast(`Comisión (Factura ${formatInvoiceDisplayNumber(inv.id)}) revertida a PENDIENTE de pago`);
    }
  };

  // Cálculos de la Factura Mayorista actual
  const activeClient = useMemo(
    () => clients.find(c => !c.isDeleted && c.id === selectedClientId) || clients.find(c => !c.isDeleted) || clients[0],
    [clients, selectedClientId]
  );
  const activeSeller = useMemo(
    () => sellers.find(s => !s.isDeleted && s.id === selectedSellerId) || sellers.find(s => !s.isDeleted) || sellers[0],
    [sellers, selectedSellerId]
  );

  const invoiceTotals = useMemo(() => {
    const subtotal = invoiceCart.reduce((acc, item) => acc + item.qty * item.price, 0);
    const discount = subtotal * ((activeClient?.discount || 0) / 100);
    const taxable = subtotal - discount;
    const tax = documentType.includes('IVA') ? taxable * 0.16 : 0;
    const totalUsd = taxable + tax;
    const totalBs = totalUsd * bcvRate;
    const parsedCommission = invoiceCommissionRate === '' ? 0 : Math.max(0, Math.min(20, Number(invoiceCommissionRate) || 0));
    const sellerCommissionUsd = subtotal * (parsedCommission / 100);
    return { subtotal, discount, taxable, tax, totalUsd, totalBs, sellerCommissionUsd };
  }, [invoiceCart, activeClient, documentType, bcvRate, invoiceCommissionRate]);

  // Facturas filtradas del módulo de Cuentas por Cobrar (CxC) con búsqueda profunda multivariable
  const cxcFilteredInvoices = useMemo(() => {
    const todayStr = getTodayLocalDateStr();
    const filtered = invoices.filter(inv => {
      if (isQuoteInvoice(inv)) return false;
      const pend = getInvoicePendingUsd(inv);

      // Filtro de estado
      if (cxcFilterStatus === 'todos' && pend <= 0.009) return false;
      if (cxcFilterStatus === 'vencidos') {
        if (pend <= 0.009) return false;
        if (!isInvoiceOverdue(inv, todayStr)) return false;
      }
      if (cxcFilterStatus === 'por_vencer') {
        if (pend <= 0.009) return false;
        if (isInvoiceOverdue(inv, todayStr)) return false;
      }
      if (cxcFilterStatus === 'saldados' && pend > 0.009) return false;

      // Filtro de búsqueda profunda (Cliente, RIF, Doc, Vendedor, Condición, Dirección y Repuestos dentro de la factura)
      if (cxcSearch.trim() !== '') {
        const q = normalizeSearchText(cxcSearch.trim());
        const idMatch = normalizeSearchText(inv.id).includes(q);
        const shortIdMatch = normalizeSearchText(formatInvoiceDisplayNumber(inv.id)).includes(q);
        const clientMatch = normalizeSearchText(inv.clientName).includes(q);
        const rifMatch = normalizeSearchText(inv.clientRif).includes(q);
        const sellerMatch = normalizeSearchText(inv.sellerName).includes(q);
        const conditionMatch = normalizeSearchText(inv.paymentCondition).includes(q);
        const addressMatch = normalizeSearchText(inv.clientAddress).includes(q);
        const linesMatch = (inv.lines || []).some(line =>
          normalizeSearchText(line.sku).includes(q) ||
          normalizeSearchText(line.name).includes(q)
        );

        return idMatch || shortIdMatch || clientMatch || rifMatch || sellerMatch || conditionMatch || addressMatch || linesMatch;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (cxcFilterStatus === 'saldados') {
        return (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id);
      }
      const dueA = a.dueDate || '9999-12-31';
      const dueB = b.dueDate || '9999-12-31';
      return (
        dueA.localeCompare(dueB) ||
        (a.date || '').localeCompare(b.date || '') ||
        a.id.localeCompare(b.id)
      );
    });
  }, [invoices, cxcFilterStatus, cxcSearch]);

  // Emitir Factura Mayorista o Cotización
  const handleEmitInvoice = () => {
    if (invoiceCart.length === 0) return;

    if (!activeClient) {
      showToast('Debes registrar o seleccionar al menos un cliente mayorista antes de emitir.');
      return;
    }
    if (!activeSeller) {
      showToast('Debes registrar o seleccionar al menos un asesor comercial antes de emitir.');
      return;
    }

    const isQuote = isQuoteInvoice({ documentType });
    let finalCommissionRate = 0;

    if (!isQuote) {
      if (invoiceCommissionRate === '' || invoiceCommissionRate === undefined) {
        showToast('Por favor, indica el % de comisión de la factura (o 0% si no aplica).');
        return;
      }

      finalCommissionRate = Math.max(0, Math.min(20, Number(invoiceCommissionRate) || 0));

      if (finalCommissionRate === 0) {
        const confirmZero = window.confirm(
          `¿Deseas emitir esta factura con 0% de comisión para el asesor comercial ${activeSeller.name}?`
        );
        if (!confirmZero) return;
      }
    }

    // Usar el N° de documento elegido (alfanumérico libre) o el correlativo sugerido por defecto
    const newInvoiceNumber = resolvedInvoiceNumber;
    if (isDuplicateInvoiceNumber) {
      showToast(`El N° de documento "${newInvoiceNumber}" ya existe. Elige otro número.`);
      return;
    }
    const isPaidImmediately = !isQuote && !paymentCondition.toLowerCase().includes('crédito') && !paymentCondition.toLowerCase().includes('credito');

    const now = new Date();
    const todayStr = getTodayLocalDateStr();

    let daysToAdd = 0;
    if (!isQuote && !isPaidImmediately) {
      const matchDays = paymentCondition.match(/(\d+)\s*(?:días|dias)/i);
      if (matchDays) {
        daysToAdd = parseInt(matchDays[1], 10);
      } else if (paymentCondition.includes('7')) {
        daysToAdd = 7;
      } else if (paymentCondition.includes('15')) {
        daysToAdd = 15;
      } else if (paymentCondition.includes('21')) {
        daysToAdd = 21;
      } else if (paymentCondition.includes('30')) {
        daysToAdd = 30;
      } else {
        daysToAdd = 15;
      }
    }

    const dueDateObj = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    const dueDateStr = `${dueDateObj.getFullYear()}-${String(dueDateObj.getMonth() + 1).padStart(2, '0')}-${String(dueDateObj.getDate()).padStart(2, '0')}`;

    const initialPayments: PaymentInstallment[] = isPaidImmediately
      ? [
          {
            id: `ABN-${Date.now().toString().slice(-5)}`,
            date: todayStr,
            amountUsd: invoiceTotals.totalUsd,
            amountVed: invoiceTotals.totalBs,
            bcvRate,
            method: paymentCondition.includes('Zelle')
              ? 'Zelle'
              : paymentCondition.includes('Pago Móvil')
              ? 'Pago Móvil BCV'
              : 'Divisas Efectivo',
            reference: 'PAGO-CONTADO-INMEDIATO',
            notes: 'Cobro de contado recibido al despachar',
            registeredBy: activeSeller.name
          }
        ]
      : [];

    const newInvoiceObj: Invoice = {
      id: newInvoiceNumber,
      clientId: activeClient.id,
      date: todayStr,
      dueDate: dueDateStr,
      clientName: activeClient.name,
      clientRif: activeClient.rif,
      clientAddress: invoiceDispatchAddress.trim() || activeClient.address || activeClient.city || 'Valencia, Edo. Carabobo',
      clientPhone: getValidClientPhone(activeClient.phone),
      sellerId: activeSeller.id,
      sellerName: activeSeller.name,
      paymentCondition,
      documentType,
      status: isQuote ? 'Borrador' : isPaidImmediately ? 'Cobrada' : 'Pendiente',
      subtotalUsd: invoiceTotals.subtotal,
      discountUsd: invoiceTotals.discount,
      taxUsd: invoiceTotals.tax,
      totalUsd: invoiceTotals.totalUsd,
      amountPaidUsd: isPaidImmediately ? invoiceTotals.totalUsd : 0,
      balancePendingUsd: isQuote || isPaidImmediately ? 0 : invoiceTotals.totalUsd,
      payments: initialPayments,
      commissionRate: isQuote ? 0 : finalCommissionRate,
      commissionUsd: isQuote ? 0 : invoiceTotals.sellerCommissionUsd,
      itemsCount: invoiceCart.reduce((a, b) => a + b.qty, 0),
      lines: [...invoiceCart]
    };

    if (!isQuote) {
      setProducts(prev =>
        prev.map(prod => {
          const cartLine = invoiceCart.find(l => l.productId === prod.id);
          if (!cartLine) return prod;

          if (cartLine.isPendingWholesaleActivation) {
            const initStock = cartLine.initialWholesaleStock ?? cartLine.qty;
            const remainingStock = Math.max(0, initStock - cartLine.qty);
            const newPrice = cartLine.price;
            const newCost = cartLine.assignedWholesaleCost ?? prod.retailCost ?? prod.cost;

            saveLocalWholesaleOverride(prod.id, {
              isWholesale: true,
              wholesaleStock: remainingStock,
              wholesalePrice: newPrice,
              wholesaleCost: newCost
            });

            supabase
              .from('products')
              .update({
                is_wholesale: true,
                wholesale_stock: remainingStock,
                wholesale_price: newPrice,
                wholesale_cost: newCost
              })
              .eq('id', prod.id)
              .then();

            return {
              ...prod,
              isWholesale: true,
              price: newPrice,
              wholesalePrice: newPrice,
              wholesaleCost: newCost,
              wholesaleStock: remainingStock,
              stock: remainingStock
            };
          }

          const currentWStock = prod.wholesaleStock ?? prod.stock ?? 0;
          const newWStock = Math.max(0, currentWStock - cartLine.qty);
          saveLocalWholesaleOverride(prod.id, { wholesaleStock: newWStock });
          supabase
            .from('products')
            .update({ wholesale_stock: newWStock })
            .eq('id', prod.id)
            .then();
          return {
            ...prod,
            wholesaleStock: newWStock,
            stock: newWStock,
          };
        })
      );

      const emittedAtLabel = formatLocalDateTimeNow();
      invoiceCart.forEach(line => {
        setStockHistory(prev => [
          {
            id: Date.now() + Math.random(),
            date: emittedAtLabel,
            sku: line.sku,
            product: line.name,
            type: `Venta (${newInvoiceNumber})`,
            qty: `-${line.qty}`,
          user: activeSeller.name
        },
        ...prev
      ]);
      });
    }

    setInvoices(prev => [newInvoiceObj, ...prev]);
    setPreviewInvoice(newInvoiceObj);
    setInvoiceCart([]);
    setInvoiceCommissionRate('');
    setCustomInvoiceNumber(null);
    setIsInvoiceDrawerOpen(false);

    // Si provenía de un borrador / pedido en espera, eliminarlo
    if (activeDraftId) {
      deleteWholesaleInvoice(activeDraftId);
      setDrafts(prev => prev.filter(d => d.id !== activeDraftId));
      setActiveDraftId(null);
    }

    // Persistencia en Supabase de la factura emitida
    setSupabaseSyncStatus('syncing');
    insertWholesaleInvoice(newInvoiceObj).then(ok => {
      setSupabaseSyncStatus(ok ? 'online' : 'offline');
    });

    const activatedCount = invoiceCart.filter(l => l.isPendingWholesaleActivation).length;
    if (activatedCount > 0) {
      showToast(`Documento ${newInvoiceNumber} emitido y sincronizado. Se activaron ${activatedCount} repuesto(s) en inventario mayorista.`);
    } else {
      showToast(`Documento ${newInvoiceNumber} emitido y sincronizado con Supabase. Comisión asignada a ${activeSeller.name}`);
    }
  };

  // Guardar Factura como Borrador / Pedido en Espera (no descuenta inventario)
  const handleSaveDraft = () => {
    if (invoiceCart.length === 0) {
      showToast('Agrega al menos un repuesto a la factura para guardarla como borrador.');
      return;
    }

    const draftId = activeDraftId || `BORR-${Date.now().toString().slice(-6)}`;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const draftObj: WholesaleInvoice = {
      id: draftId,
      clientId: activeClient?.id || '',
      date: todayStr,
      dueDate: todayStr,
      clientName: activeClient?.name || 'Cliente por definir',
      clientRif: activeClient?.rif || '',
      clientAddress: invoiceDispatchAddress.trim() || activeClient?.address || activeClient?.city || '',
      clientPhone: activeClient?.phone || '',
      sellerId: activeSeller?.id || '',
      sellerName: activeSeller?.name || '',
      paymentCondition: paymentCondition || 'Contado (Divisas / Zelle)',
      documentType: documentType || 'Nota de Entrega Mayorista (Exenta)',
      status: 'Borrador',
      subtotalUsd: invoiceTotals.subtotal,
      discountUsd: invoiceTotals.discount,
      taxUsd: invoiceTotals.tax,
      totalUsd: invoiceTotals.totalUsd,
      amountPaidUsd: 0,
      balancePendingUsd: invoiceTotals.totalUsd,
      payments: [],
      commissionRate: Number(invoiceCommissionRate) || 0,
      commissionUsd: invoiceTotals.sellerCommissionUsd,
      itemsCount: invoiceCart.reduce((a, b) => a + b.qty, 0),
      lines: [...invoiceCart]
    };

    setDrafts(prev => {
      const filtered = prev.filter(d => d.id !== draftId);
      return [draftObj, ...filtered];
    });
    setActiveDraftId(draftId);

    // Persistir en Supabase
    setSupabaseSyncStatus('syncing');
    insertWholesaleInvoice(draftObj).then(ok => {
      setSupabaseSyncStatus(ok ? 'online' : 'offline');
    });

    showToast(`💾 Pedido en espera guardado (${draftId}). Puedes continuarlo en cualquier momento.`);
  };

  // Reanudar / Cargar un Borrador en el Facturador
  const handleResumeDraft = (draft: WholesaleInvoice) => {
    if (draft.clientId) {
      const foundClient = clients.find(c => c.id === draft.clientId);
      if (foundClient) setSelectedClientId(foundClient.id);
    }
    if (draft.sellerId) {
      const foundSeller = sellers.find(s => s.id === draft.sellerId);
      if (foundSeller) setSelectedSellerId(foundSeller.id);
    }
    if (draft.paymentCondition) {
      setPaymentCondition(draft.paymentCondition);
    }
    if (draft.documentType) {
      setDocumentType(draft.documentType);
    }
    if (draft.clientAddress) {
      setInvoiceDispatchAddress(draft.clientAddress);
    }
    if (draft.commissionRate !== undefined) {
      setInvoiceCommissionRate(draft.commissionRate.toString());
    }
    if (draft.lines && draft.lines.length > 0) {
      setInvoiceCart([...draft.lines]);
    }
    setActiveDraftId(draft.id);
    setDraftsModalOpen(false);
    setActiveModule('invoicing');
    showToast(`📂 Pedido en espera ${draft.id} cargado en el facturador.`);
  };

  // Eliminar un Borrador
  const handleDeleteDraft = (draftId: string) => {
    const confirmDelete = window.confirm(`¿Deseas eliminar el borrador ${draftId}? Esta acción no se puede deshacer.`);
    if (!confirmDelete) return;

    setDrafts(prev => prev.filter(d => d.id !== draftId));
    if (activeDraftId === draftId) {
      setActiveDraftId(null);
    }
    deleteWholesaleInvoice(draftId);
    showToast(`Borrador ${draftId} eliminado.`);
  };

  // Anular / eliminar una factura emitida (con opción de devolver el stock al inventario mayorista)
  const handleDeleteIssuedInvoice = async (inv: Invoice, restoreStock: boolean) => {
    setInvoices(prev => prev.filter(item => item.id !== inv.id));

    const effectiveRestoreStock = restoreStock && !isQuoteInvoice(inv);
    if (effectiveRestoreStock && inv.lines && inv.lines.length > 0) {
      const qtyByProduct = new Map<string, number>();
      inv.lines.forEach(line => {
        qtyByProduct.set(line.productId, (qtyByProduct.get(line.productId) || 0) + line.qty);
      });

      setProducts(prev =>
        prev.map(prod => {
          const qtyToRestore = qtyByProduct.get(prod.id);
          if (!qtyToRestore) return prod;
          const currentWStock = prod.wholesaleStock ?? prod.stock ?? 0;
          const newWStock = currentWStock + qtyToRestore;
          saveLocalWholesaleOverride(prod.id, { wholesaleStock: newWStock });
          void updateProductWholesale(prod.id, { wholesale_stock: newWStock });
          return {
            ...prod,
            wholesaleStock: newWStock,
            stock: newWStock,
          };
        })
      );

      const displayNum = formatInvoiceDisplayNumber(inv.id);
      inv.lines.forEach(line => {
        setStockHistory(prev => [
          {
            id: Date.now() + Math.random(),
            date: new Date().toLocaleDateString('es-VE'),
            sku: line.sku,
            product: line.name,
            type: `Anulación (${displayNum})`,
            qty: `+${line.qty}`,
            user: inv.sellerName || 'Sistema',
          },
          ...prev,
        ]);
      });
    }

    setSupabaseSyncStatus('syncing');
    const ok = await deleteWholesaleInvoice(inv.id);
    setSupabaseSyncStatus(ok ? 'online' : 'offline');

    const docLabel = formatInvoiceDisplayNumber(inv.id);
    showToast(
      restoreStock && inv.lines && inv.lines.length > 0
        ? `Factura #${docLabel} anulada y stock devuelto al inventario mayorista.`
        : `Factura #${docLabel} eliminada del historial.`
    );
  };

  // Abrir Modal de Creación de Repuesto desde Facturador
  const handleOpenCreatePartFromInvoice = (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    const isLikelySku = trimmed.length <= 15 && !trimmed.includes(' ');
    setNewProductInvoiceForm({
      sku: isLikelySku ? trimmed.toUpperCase() : `REP-${Date.now().toString().slice(-5)}`,
      name: isLikelySku ? '' : trimmed,
      category: 'Tren Delantero',
      supplier: 'GENÉRICO',
      cost: '',
      price: '',
      wholesaleStock: '10',
      quantityToInvoice: '1',
    });
    setNewProductFromInvoiceModalOpen(true);
  };

  // Guardar Repuesto Nuevo e Insertar en Factura
  const handleSaveNewProductFromInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const sku = newProductInvoiceForm.sku.trim().toUpperCase();
    const name = newProductInvoiceForm.name.trim();
    const cost = parseFloat(newProductInvoiceForm.cost) || 0;
    const price = parseFloat(newProductInvoiceForm.price) || 0;
    const stock = parseInt(newProductInvoiceForm.wholesaleStock, 10) || 0;
    const billQty = parseInt(newProductInvoiceForm.quantityToInvoice, 10) || 1;

    if (!sku) {
      showToast('Por favor, ingresa el código SKU del repuesto.');
      return;
    }
    if (!name) {
      showToast('Por favor, ingresa el nombre o descripción del repuesto.');
      return;
    }
    if (price <= 0) {
      showToast('Por favor, ingresa un precio de venta mayorista válido mayor a 0.');
      return;
    }
    if (stock < billQty) {
      showToast('El stock inicial no puede ser inferior a la cantidad a facturar.');
      return;
    }

    setSupabaseSyncStatus('syncing');
    const createdProduct = await insertNewProduct({
      sku,
      name,
      category: newProductInvoiceForm.category,
      supplier: newProductInvoiceForm.supplier,
      cost,
      price,
      wholesaleStock: stock,
    });

    const fallbackProduct: Product = createdProduct || {
      id: `prod-${Date.now()}`,
      sku,
      name,
      description: '',
      category: newProductInvoiceForm.category,
      supplier: newProductInvoiceForm.supplier,
      supplierColor: 'border-orange-500 text-orange-600 bg-orange-50',
      stock,
      minStock: 2,
      cost,
      price,
      location: '',
      iconBg: 'bg-orange-50 text-[#FF5C1B]',
      isWholesale: true,
      wholesaleStock: stock,
      wholesaleCost: cost,
      wholesalePrice: price,
      retailStock: 0,
      retailCost: cost,
      retailPrice: price,
      isRetailActive: false,
    };

    setProducts(prev => [fallbackProduct, ...prev]);

    // Añadir de inmediato a la factura
    setInvoiceCart(prev => {
      const exists = prev.find(i => i.productId === fallbackProduct.id);
      if (exists) {
        return prev.map(i => (i.productId === fallbackProduct.id ? { ...i, qty: i.qty + billQty } : i));
      }
      return [
        ...prev,
        {
          productId: fallbackProduct.id,
          name: fallbackProduct.name,
          sku: fallbackProduct.sku,
          qty: billQty,
          price: fallbackProduct.wholesalePrice ?? fallbackProduct.price,
        }
      ];
    });

    setPartSearchResetKey(k => k + 1);
    setNewProductFromInvoiceModalOpen(false);
    setSupabaseSyncStatus('online');
    showToast(`✓ Repuesto ${sku} creado en inventario y agregado a la factura (${billQty} und).`);
  };

  // Registrar Abono a Factura de Crédito en el Módulo CxC
  const handleRegisterPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;

    const amountNum = parseFloat(String(paymentAmountUsd));
    const currentPending = paymentModalInvoice.balancePendingUsd !== undefined
      ? paymentModalInvoice.balancePendingUsd
      : (paymentModalInvoice.status === 'Cobrada' ? 0 : paymentModalInvoice.totalUsd);

    if (isNaN(amountNum) || amountNum <= 0) {
      showToast('Por favor ingresa un monto válido mayor a 0');
      return;
    }
    if (amountNum > currentPending + 0.005) {
      showToast(`El monto no puede ser mayor al saldo pendiente ($${currentPending.toFixed(2)})`);
      return;
    }

    const appliedAmount = Number(Math.min(amountNum, currentPending).toFixed(2));
    const effectivePaymentDate = paymentDate || getTodayLocalDateStr();
    const newPayment: PaymentInstallment = {
      id: `ABN-${Date.now().toString().slice(-5)}`,
      date: effectivePaymentDate,
      amountUsd: appliedAmount,
      amountVed: Number((appliedAmount * bcvRate).toFixed(2)),
      bcvRate: Number(bcvRate.toFixed(2)),
      method: paymentMethod,
      reference: paymentReference || 'PAGO-REGISTRADO',
      notes: paymentNotes || 'Abono a cuenta',
      registeredBy: 'Administración Sotomayor'
    };

    const newAmountPaid = Number(((paymentModalInvoice.amountPaidUsd || 0) + appliedAmount).toFixed(2));
    const newBalancePending = Math.max(0, Number((currentPending - appliedAmount).toFixed(2)));
    const isNowFullyPaid = newBalancePending < 0.01;

    const updatedInvoice: Invoice = {
      ...paymentModalInvoice,
      amountPaidUsd: newAmountPaid,
      balancePendingUsd: newBalancePending,
      status: isNowFullyPaid ? 'Cobrada' : 'Parcial',
      payments: [newPayment, ...(paymentModalInvoice.payments || [])]
    };

    setInvoices(prev =>
      prev.map(inv => (inv.id === paymentModalInvoice.id ? updatedInvoice : inv))
    );

    // Persistencia directa en Supabase del abono y nuevo saldo
    setSupabaseSyncStatus('syncing');
    updateWholesaleInvoicePayment(
      updatedInvoice.id,
      updatedInvoice.payments || [],
      updatedInvoice.amountPaidUsd || 0,
      updatedInvoice.balancePendingUsd || 0,
      updatedInvoice.status
    ).then(ok => {
      setSupabaseSyncStatus(ok ? 'online' : 'offline');
    });

    showToast(`Abono de $${appliedAmount.toFixed(2)} registrado y sincronizado en ${paymentModalInvoice.id}`);
    setPaymentModalInvoice(null);
    setPaymentAmountUsd('');
    setPaymentReference('');
    setPaymentNotes('');
    setPaymentDate(getTodayLocalDateStr());
    setPaymentHistoryInvoice(updatedInvoice);
  };

  // Revertir / eliminar un abono registrado por error en CxC
  const handleDeletePayment = (inv: Invoice, paymentId: string) => {
    const remainingPayments = (inv.payments || []).filter(p => p.id !== paymentId);
    const newAmountPaid = Number(
      remainingPayments.reduce((acc, p) => acc + (p.amountUsd || 0), 0).toFixed(2)
    );
    const newBalancePending = Math.max(0, Number((inv.totalUsd - newAmountPaid).toFixed(2)));
    const newStatus: Invoice['status'] =
      newBalancePending < 0.01
        ? 'Cobrada'
        : newAmountPaid > 0.009
        ? 'Parcial'
        : 'Pendiente';

    const updatedInvoice: Invoice = {
      ...inv,
      payments: remainingPayments,
      amountPaidUsd: newAmountPaid,
      balancePendingUsd: newBalancePending,
      status: newStatus,
    };

    setInvoices(prev => prev.map(item => (item.id === inv.id ? updatedInvoice : item)));
    if (paymentHistoryInvoice?.id === inv.id) {
      setPaymentHistoryInvoice(updatedInvoice);
    }

    setSupabaseSyncStatus('syncing');
    updateWholesaleInvoicePayment(
      updatedInvoice.id,
      remainingPayments,
      newAmountPaid,
      newBalancePending,
      newStatus
    ).then(ok => {
      setSupabaseSyncStatus(ok ? 'online' : 'offline');
    });

    showToast(`Abono ${paymentId} revertido. Nuevo saldo pendiente: $${newBalancePending.toFixed(2)}`);
  };

  // Duplicar un documento o convertir una cotización hacia Facturación
  const handleDuplicateInvoice = (inv: Invoice) => {
    const activeClientsList = clients.filter(c => !c.isDeleted);
    const matchedClient = activeClientsList.find(
      c =>
        (inv.clientId && c.id === inv.clientId) ||
        (inv.clientRif && (c.rif || '').toLowerCase().trim() === inv.clientRif.toLowerCase().trim()) ||
        (inv.clientName && (c.name || '').toLowerCase().trim() === inv.clientName.toLowerCase().trim())
    );
    if (matchedClient) {
      setSelectedClientId(matchedClient.id);
    }

    const activeSellerMatch = sellers.find(s => !s.isDeleted && s.id === inv.sellerId);
    if (activeSellerMatch) {
      setSelectedSellerId(activeSellerMatch.id);
    }

    setInvoiceDispatchAddress(inv.clientAddress || matchedClient?.address || matchedClient?.city || 'Valencia, Edo. Carabobo');
    setPaymentCondition(inv.paymentCondition || 'Contado (Divisas / Zelle)');
    setDocumentType(
      isQuoteInvoice(inv)
        ? 'Nota de Entrega Mayorista (Exenta)'
        : inv.documentType || 'Nota de Entrega Mayorista (Exenta)'
    );
    setInvoiceCommissionRate(isQuoteInvoice(inv) ? '' : String(inv.commissionRate ?? ''));
    setInvoiceCart((inv.lines || []).map(l => ({ ...l })));
    setActiveDraftId(null);
    setCustomInvoiceNumber(null);
    setActiveModule('invoicing');
    showToast(
      isQuoteInvoice(inv)
        ? `Cotización ${formatInvoiceDisplayNumber(inv.id)} convertida y cargada en Facturación`
        : `Documento ${formatInvoiceDisplayNumber(inv.id)} duplicado en Facturación`
    );
  };

  const deferredBatchSearchQuery = useDeferredValue(batchSearchQuery);
  const deferredQuickRowSku = useDeferredValue(quickRowSku);

  // Coincidencias para el buscador superior inteligente de recepción
  const batchSearchResults = useMemo(() => {
    const q = normalizeSearchText(deferredBatchSearchQuery.trim());
    if (!q) return [];
    return products
      .filter(p =>
        normalizeSearchText(p.sku).includes(q) ||
        normalizeSearchText(p.name).includes(q) ||
        normalizeSearchText(p.supplier).includes(q) ||
        normalizeSearchText(p.category).includes(q)
      )
      .slice(0, 8);
  }, [products, deferredBatchSearchQuery]);

  // Coincidencias para la fila rápida inline en la tabla
  const quickRowResults = useMemo(() => {
    const q = normalizeSearchText(deferredQuickRowSku.trim());
    if (!q || quickRowProduct) return [];
    return products
      .filter(p =>
        normalizeSearchText(p.sku).includes(q) ||
        normalizeSearchText(p.name).includes(q) ||
        normalizeSearchText(p.supplier).includes(q) ||
        normalizeSearchText(p.category).includes(q)
      )
      .slice(0, 6);
  }, [products, deferredQuickRowSku, quickRowProduct]);

  // Abrir modal de creación de repuesto nuevo al vuelo cuando no existe en el catálogo
  const handleOpenCreatePartFromSearch = (queryText: string) => {
    const clean = queryText.trim();
    const isLikelySku = clean.length <= 15 && !clean.includes(' ');
    setNewPartForm(prev => ({
      ...prev,
      sku: isLikelySku ? clean.toUpperCase() : '',
      name: !isLikelySku ? clean : '',
      supplier: receiptSupplier || 'MOOG Chassis',
    }));
    setBatchSearchOpen(false);
    setQuickRowDropdownOpen(false);
    setNewProductModalOpen(true);
  };

  // Agregar repuesto al lote desde el buscador superior
  const handleAddFromTopSearch = (prod: Product) => {
    const isDuplicate = receiptItems.some(
      i => i.productId === prod.id || i.sku.toUpperCase() === prod.sku.toUpperCase()
    );
    if (isDuplicate) {
      showToast(`⚠️ El repuesto con SKU ${prod.sku} ya está en la lista de este lote.`);
      return;
    }

    const defaultCost = prod.wholesaleCost && prod.wholesaleCost > 0 ? prod.wholesaleCost : prod.cost;
    const defaultPrice = prod.wholesalePrice && prod.wholesalePrice > 0 ? prod.wholesalePrice : prod.price;

    setReceiptItems(prev => [
      ...prev,
      {
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        brand: prod.supplier || 'GENÉRICO',
        brandLogo: prod.supplierLogo,
        qtyToEnter: 10,
        unitCost: defaultCost,
        newPrice: defaultPrice
      }
    ]);
    setBatchSearchQuery('');
    setBatchSearchOpen(false);
    showToast(`✅ ${prod.sku} agregado al lote de recepción`);
  };

  // Seleccionar repuesto en la fila rápida inline
  const handleSelectQuickRowProduct = (prod: Product) => {
    setQuickRowProduct(prod);
    setQuickRowSku(prod.sku);
    setQuickRowCost(prod.wholesaleCost && prod.wholesaleCost > 0 ? prod.wholesaleCost : prod.cost);
    setQuickRowPrice(prod.wholesalePrice && prod.wholesalePrice > 0 ? prod.wholesalePrice : prod.price);
    setQuickRowDropdownOpen(false);
    setTimeout(() => {
      quickRowQtyInputRef.current?.focus();
      quickRowQtyInputRef.current?.select();
    }, 50);
  };

  // Confirmar y agregar repuesto de la fila rápida al lote
  const handleCommitQuickRow = () => {
    let targetProd = quickRowProduct;
    if (!targetProd) {
      if (quickRowSku.trim()) {
        const exact = products.find(
          p => p.sku.toUpperCase() === quickRowSku.trim().toUpperCase()
        );
        if (exact) {
          targetProd = exact;
        } else if (quickRowResults.length > 0) {
          targetProd = quickRowResults[0];
        } else {
          showToast(`⚠️ Repuesto "${quickRowSku}" no encontrado en catálogo.`);
          return;
        }
      } else {
        showToast('⚠️ Ingresa el SKU o nombre del repuesto en la fila rápida.');
        return;
      }
    }

    // Validación de duplicado: no duplicar en el mismo lote
    const isDuplicate = receiptItems.some(
      i => i.productId === targetProd.id || i.sku.toUpperCase() === targetProd.sku.toUpperCase()
    );
    if (isDuplicate) {
      showToast(`⚠️ El repuesto con SKU ${targetProd.sku} ya está en la lista de este lote.`);
      return;
    }

    const finalCost = quickRowCost > 0 ? quickRowCost : (targetProd.wholesaleCost && targetProd.wholesaleCost > 0 ? targetProd.wholesaleCost : targetProd.cost);
    const finalPrice = quickRowPrice > 0 ? quickRowPrice : (targetProd.wholesalePrice && targetProd.wholesalePrice > 0 ? targetProd.wholesalePrice : targetProd.price);

    setReceiptItems(prev => [
      ...prev,
      {
        productId: targetProd.id,
        sku: targetProd.sku,
        name: targetProd.name,
        brand: targetProd.supplier || 'GENÉRICO',
        brandLogo: targetProd.supplierLogo,
        qtyToEnter: quickRowQty > 0 ? quickRowQty : 1,
        unitCost: finalCost,
        newPrice: finalPrice
      }
    ]);

    // Limpiar fila rápida y volver a enfocar SKU para flujo continuo
    setQuickRowSku('');
    setQuickRowProduct(null);
    setQuickRowQty(10);
    setQuickRowCost(0);
    setQuickRowPrice(0);
    setQuickRowDropdownOpen(false);
    showToast(`✅ ${targetProd.sku} añadido al lote`);
    setTimeout(() => {
      quickRowSkuInputRef.current?.focus();
    }, 50);
  };

  // Procesar Ingreso de Lote de Mercancía
  const handleProcessReceipt = () => {
    if (receiptItems.length === 0) {
      showToast('No hay repuestos en la lista de recepción');
      return;
    }

    const cleanSupplier = receiptSupplier.trim();
    const cleanRef = receiptRef.trim();
    if (!cleanSupplier) {
      showToast('Indica el proveedor o fabricante antes de aprobar el lote.');
      return;
    }
    if (!cleanRef) {
      showToast('Indica el N° de factura de compra o packing list.');
      return;
    }

    const invalidItem = receiptItems.find(
      item => !Number.isFinite(item.qtyToEnter) || item.qtyToEnter <= 0 || item.unitCost < 0 || item.newPrice < 0
    );
    if (invalidItem) {
      showToast(`Revisa cantidad (> 0) y costos/precios (>= 0) en ${invalidItem.sku}.`);
      return;
    }

    const totalUnits = receiptItems.reduce((acc, item) => acc + item.qtyToEnter, 0);
    const totalCost = receiptItems.reduce((acc, item) => acc + item.qtyToEnter * item.unitCost, 0);
    const now = new Date();
    const newRecId = `REC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Date.now().toString().slice(-4)}`;

    const newRec: Receipt = {
      id: newRecId,
      date: getTodayLocalDateStr(),
      supplier: cleanSupplier,
      invoiceRef: cleanRef,
      totalUnits,
      totalCostUsd: totalCost,
      receivedBy: 'Almacén Central Valencia',
      items: receiptItems.map(item => ({ ...item }))
    };

    // Siempre activa isWholesale: true para que ningún repuesto ingresado quede oculto.
    // Solo actualiza wholesaleCost/wholesalePrice si el usuario marcó updateCatalogOnReceipt.
    setProducts(prev =>
      prev.map(prod => {
        const item = receiptItems.find(r => r.productId === prod.id);
        if (!item) return prod;
        const currentWStock = prod.wholesaleStock ?? prod.stock ?? 0;
        const newWStock = currentWStock + item.qtyToEnter;

        const overridePayload: Partial<Product> = {
          isWholesale: true,
          wholesaleStock: newWStock,
        };
        const dbPayload: Record<string, unknown> = {
          is_wholesale: true,
          wholesale_stock: newWStock,
        };

        if (updateCatalogOnReceipt) {
          overridePayload.wholesaleCost = item.unitCost;
          overridePayload.wholesalePrice = item.newPrice;
          dbPayload.wholesale_cost = item.unitCost;
          dbPayload.wholesale_price = item.newPrice;
        }

        saveLocalWholesaleOverride(prod.id, overridePayload);

        supabase
          .from('products')
          .update(dbPayload)
          .eq('id', prod.id)
          .then();

        return {
          ...prod,
          isWholesale: true,
          wholesaleStock: newWStock,
          stock: newWStock,
          ...(updateCatalogOnReceipt
            ? {
                wholesaleCost: item.unitCost,
                cost: item.unitCost,
                wholesalePrice: item.newPrice,
                price: item.newPrice,
              }
            : {}),
        };
      })
    );

    const receiptTimestampLabel = formatLocalDateTimeNow();
    // Registro detallado en el historial de inventario con marca y costos de adquisición
    receiptItems.forEach(item => {
      setStockHistory(prev => [
        {
          id: Date.now() + Math.random(),
          date: receiptTimestampLabel,
          sku: item.sku,
          product: `${item.name} (${item.brand})`,
          type: `Recepción Lote (${newRec.id}) - Costo Adq: $${item.unitCost.toFixed(2)} | P. Mayor Ref: $${item.newPrice.toFixed(2)}`,
          qty: `+${item.qtyToEnter}`,
          user: 'Almacén Valencia'
        },
        ...prev
      ]);
    });

    // Guardar en el historial mayorista persistente de compras
    try {
      const historyKey = 'sotomayor_wholesale_cost_history';
      const existingHistory = JSON.parse(localStorage.getItem(historyKey) || '[]');
      const newEntries = receiptItems.map(item => ({
        id: `HIST-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        productId: item.productId,
        sku: item.sku,
        name: item.name,
        brand: item.brand,
        brandLogo: item.brandLogo,
        receiptId: newRec.id,
        date: newRec.date,
        supplier: cleanSupplier,
        invoiceRef: cleanRef,
        qty: item.qtyToEnter,
        unitCost: item.unitCost,
        newPrice: item.newPrice,
      }));
      localStorage.setItem(historyKey, JSON.stringify([...newEntries, ...existingHistory]));
    } catch (err) {
      console.warn('Error saving wholesale cost history', err);
    }

    setReceiptSupplier('');
    setReceiptRef('');

    setReceipts(prev => [newRec, ...prev]);
    setReceiptItems([]);

    // Persistencia en Supabase
    setSupabaseSyncStatus('syncing');
    insertWholesaleReceipt(newRec).then(ok => {
      setSupabaseSyncStatus(ok ? 'online' : 'offline');
    });

    showToast(`Recepción ${newRec.id} procesada y guardada en Supabase (+${totalUnits} unidades sumadas al stock)`);
    setActiveModule('inventory');
  };

  // Renderizado de la barra e indicador de stock
  const renderStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) {
      return (
        <div className="w-36">
          <div className="text-xs font-medium text-gray-500 mb-1.5">0 und • Agotado</div>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden" />
        </div>
      );
    }

    const isLow = stock <= minStock;
    const percentage = Math.min(100, Math.max(15, Math.round((stock / (minStock * 3)) * 100)));

    return (
      <div className="w-36">
        <div className="text-xs font-medium text-gray-800 mb-1.5 flex items-center gap-1">
          <span>{stock} und</span>
          <span className="text-gray-400">•</span>
          <span className={isLow ? 'text-red-600 font-semibold' : 'text-emerald-700 font-medium'}>
            {isLow ? 'Bajo' : 'Alto'}
          </span>
        </div>
        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isLow ? 'bg-red-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${isLow ? Math.min(35, percentage) : percentage}%` }}
          />
        </div>
      </div>
    );
  };

  const moduleTitles: Record<ModuleId, string> = {
    inventory: 'Inventario',
    invoicing: 'Facturación Mayorista',
    invoices_history: 'Historial de Facturas',
    receiving: 'Ingreso de Mercancía',
    cxc: 'Cuentas por Cobrar (CxC)',
    commissions: 'Comisiones de Vendedores',
    analytics: 'Estadísticas y Analítica',
    clients: 'Clientes y Aliados'
  };

  const pendingInvoicesCount = useMemo(() => {
    return invoices.filter(inv => !isQuoteInvoice(inv) && getInvoicePendingUsd(inv) > 0.009).length;
  }, [invoices]);

  // Paleta de Colores de Alto Contraste para Categorías (sin púrpuras/rosas)
  const CATEGORY_COLORS = [
    '#FF5C1B', // Naranja Sotomayor
    '#2947A9', // Azul Cobalto
    '#10B981', // Esmeralda
    '#0EA5E9', // Sky
    '#F59E0B', // Ámbar
    '#14B8A6', // Teal
    '#06B6D4', // Cyan
    '#64748B'  // Pizarra
  ];

  // Cálculo Ejecutivo para Estadísticas y Analítica de Negocio (BI)
  const analyticsData = useMemo(() => {
    const now = new Date();
    const todayStr = getTodayLocalDateStr();
    const sevenDaysObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
    const sevenDaysAgo = `${sevenDaysObj.getFullYear()}-${String(sevenDaysObj.getMonth() + 1).padStart(2, '0')}-${String(sevenDaysObj.getDate()).padStart(2, '0')}`;
    const currentMonthStr = todayStr.slice(0, 7);

    // Indexar productos para búsqueda O(1)
    const productsById = new Map<string, Product>();
    const productsBySku = new Map<string, Product>();
    for (const p of products) {
      productsById.set(p.id, p);
      if (p.sku) productsBySku.set(p.sku, p);
    }

    // Filtrar facturas reales (excluye cotizaciones) según el rango local seleccionado
    const filteredInvoices = invoices.filter(inv => {
      if (isQuoteInvoice(inv)) return false;
      if (analyticsTimeRange === 'today') return inv.date === todayStr;
      if (analyticsTimeRange === '7days') return inv.date >= sevenDaysAgo;
      if (analyticsTimeRange === 'month') return inv.date.startsWith(currentMonthStr);
      return true; // 'all'
    });

    let totalBilledUsd = 0;
    let totalNetSalesUsd = 0;
    let totalCostUsd = 0;
    let totalUnitsSold = 0;
    let totalCommissionsUsd = 0;
    let totalCollectedUsd = 0;
    let totalPendingUsd = 0;
    let totalOverdueUsd = 0;

    // Agrupación de productos por rotación y margen
    const productSalesMap = new Map<string, {
      sku: string;
      name: string;
      category: string;
      units: number;
      revenue: number;
      cost: number;
      profit: number;
    }>();

    // Agrupación de ventas por categoría
    const categorySalesMap = new Map<string, number>();

    // Agrupación por cliente
    const clientSalesMap = new Map<string, {
      name: string;
      rif: string;
      invoicesCount: number;
      totalUsd: number;
    }>();

    // Agrupación por asesor comercial
    const sellerSalesMap = new Map<string, {
      id: string;
      name: string;
      invoicesCount: number;
      totalUsd: number;
      commissionUsd: number;
      paidUsd: number;
      pendingUsd: number;
    }>();

    // Precargar vendedores registrados (excluyendo eliminados)
    sellers.filter(s => !s.isDeleted).forEach(s => {
      sellerSalesMap.set(s.id, {
        id: s.id,
        name: s.name,
        invoicesCount: 0,
        totalUsd: 0,
        commissionUsd: 0,
        paidUsd: 0,
        pendingUsd: 0
      });
    });

    filteredInvoices.forEach(inv => {
      const invTotal = inv.totalUsd || 0;
      const invNetSales = Math.max(0, (inv.subtotalUsd ?? invTotal) - (inv.discountUsd || 0));
      totalBilledUsd += invTotal;
      totalNetSalesUsd += invNetSales;
      totalCommissionsUsd += inv.commissionUsd || 0;

      const paid = inv.amountPaidUsd ?? (inv.status === 'Cobrada' ? invTotal : 0);
      const pending = getInvoicePendingUsd(inv);
      totalCollectedUsd += paid;
      totalPendingUsd += pending;
      if (isInvoiceOverdue(inv, todayStr)) {
        totalOverdueUsd += pending;
      }

      // Rendimiento del Asesor
      const sellerStats = sellerSalesMap.get(inv.sellerId) || {
        id: inv.sellerId,
        name: inv.sellerName || 'Vendedor',
        invoicesCount: 0,
        totalUsd: 0,
        commissionUsd: 0,
        paidUsd: 0,
        pendingUsd: 0
      };
      sellerStats.invoicesCount += 1;
      sellerStats.totalUsd += invTotal;
      sellerStats.commissionUsd += inv.commissionUsd || 0;
      sellerStats.paidUsd += paid;
      sellerStats.pendingUsd += pending;
      sellerSalesMap.set(inv.sellerId, sellerStats);

      // Cartera de Clientes
      const clientKey = inv.clientRif || inv.clientName;
      const clientStats = clientSalesMap.get(clientKey) || {
        name: inv.clientName,
        rif: inv.clientRif,
        invoicesCount: 0,
        totalUsd: 0
      };
      clientStats.invoicesCount += 1;
      clientStats.totalUsd += invTotal;
      clientSalesMap.set(clientKey, clientStats);

      // Líneas de Factura (Costo Real vs Venta por SKU)
      if (inv.lines && inv.lines.length > 0) {
        inv.lines.forEach(l => {
          totalUnitsSold += l.qty;
          const prod = productsById.get(l.productId) || productsBySku.get(l.sku);
          const unitCost = l.assignedWholesaleCost ?? prod?.wholesaleCost ?? prod?.retailCost ?? prod?.cost ?? (l.price * 0.75);
          const lineRevenue = l.qty * l.price;
          const lineCost = l.qty * unitCost;
          const lineProfit = lineRevenue - lineCost;

          totalCostUsd += lineCost;

          const pKey = l.sku || l.productId;
          const pStats = productSalesMap.get(pKey) || {
            sku: l.sku,
            name: l.name,
            category: prod?.category || 'Repuestos',
            units: 0,
            revenue: 0,
            cost: 0,
            profit: 0
          };
          pStats.units += l.qty;
          pStats.revenue += lineRevenue;
          pStats.cost += lineCost;
          pStats.profit += lineProfit;
          productSalesMap.set(pKey, pStats);

          const cat = prod?.category || 'General';
          categorySalesMap.set(cat, (categorySalesMap.get(cat) || 0) + lineRevenue);
        });
      } else {
        const estCost = invTotal * 0.75;
        totalCostUsd += estCost;
        totalUnitsSold += inv.itemsCount || 1;
        categorySalesMap.set('General', (categorySalesMap.get('General') || 0) + invTotal);
      }
    });

    const totalGrossProfitUsd = totalNetSalesUsd - totalCostUsd;
    const grossMarginPct = totalNetSalesUsd > 0 ? (totalGrossProfitUsd / totalNetSalesUsd) * 100 : 0;
    const avgTicketUsd = filteredInvoices.length > 0 ? totalBilledUsd / filteredInvoices.length : 0;

    // Valoración del Almacén Mayorista a Costo vs Venta (Inventario Mayorista Activo)
    const wholesaleProds = products.filter(p => p.isWholesale);
    let inventoryValCost = 0;
    let inventoryValSale = 0;
    let totalWholesaleUnits = 0;

    wholesaleProds.forEach(p => {
      const stock = p.wholesaleStock ?? p.stock ?? 0;
      const cost = p.wholesaleCost ?? p.retailCost ?? p.cost ?? 0;
      const price = p.wholesalePrice ?? p.price ?? 0;
      inventoryValCost += stock * cost;
      inventoryValSale += stock * price;
      totalWholesaleUnits += stock;
    });

    // Top productos ordenados por volumen de rotación
    const topProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 6);
    const maxUnitsSold = topProducts.length > 0 ? Math.max(...topProducts.map(p => p.units)) : 1;

    // Categorías ordenadas por monto facturado
    const categorySales = Array.from(categorySalesMap.entries())
      .map(([name, amount], index) => ({
        name,
        amount,
        percentage: totalBilledUsd > 0 ? (amount / totalBilledUsd) * 100 : 0,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length]
      }))
      .sort((a, b) => b.amount - a.amount);

    // Vendedores ordenados por ventas generadas
    const sellersRanking = Array.from(sellerSalesMap.values())
      .sort((a, b) => b.totalUsd - a.totalUsd);
    const maxSellerSales = sellersRanking.length > 0 ? Math.max(...sellersRanking.map(s => s.totalUsd), 1) : 1;

    // Clientes de mayor volumen
    const topClients = Array.from(clientSalesMap.values())
      .sort((a, b) => b.totalUsd - a.totalUsd)
      .slice(0, 5);

    // Histórico diario de facturas
    const sortedInvoices = [...filteredInvoices].sort((a, b) => a.date.localeCompare(b.date));
    const dailyMap = new Map<string, number>();
    sortedInvoices.forEach(inv => {
      dailyMap.set(inv.date, (dailyMap.get(inv.date) || 0) + (inv.totalUsd || 0));
    });
    const dailyTrend = Array.from(dailyMap.entries()).map(([date, amount]) => ({
      date,
      amount,
      label: date.slice(5) // MM-DD
    }));
    const maxDailyAmount = dailyTrend.length > 0 ? Math.max(...dailyTrend.map(d => d.amount), 1) : 1;

    return {
      filteredInvoices,
      totalBilledUsd,
      totalBilledBs: totalBilledUsd * bcvRate,
      totalCostUsd,
      totalGrossProfitUsd,
      grossMarginPct,
      avgTicketUsd,
      totalUnitsSold,
      totalCommissionsUsd,
      totalCollectedUsd,
      totalPendingUsd,
      totalOverdueUsd,
      inventoryValCost,
      inventoryValSale,
      totalWholesaleUnits,
      wholesaleActiveCount: wholesaleProds.length,
      topProducts,
      maxUnitsSold,
      categorySales,
      sellersRanking,
      maxSellerSales,
      topClients,
      dailyTrend,
      maxDailyAmount
    };
  }, [invoices, products, sellers, analyticsTimeRange, bcvRate]);


  const handleLoginSuccess = (session: AuthSession) => {
    setAuthSession(session);
    showToast(`Bienvenido, ${session.displayName}`);
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthSession(null);
    setMobileSidebarOpen(false);
    setIsInvoiceDrawerOpen(false);
    setThemeModalOpen(false);
    setRateDropdownOpen(false);
    showToast('Sesión cerrada correctamente');
  };

  if (!authSession) {
    return (
      <div className="min-h-screen bg-transparent text-gray-900 flex font-sans antialiased relative">
        <ThemeBackdrop />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-[#161F33] text-white px-4 py-3 rounded-xl border border-slate-700/80 shadow-xl flex items-center gap-2.5 text-xs font-semibold max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FF5C1B] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <LoginScreen isDarkMode={isDarkMode} onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-gray-900 flex font-sans antialiased relative">
      <ThemeBackdrop />

      {/* NOTIFICACIÓN TOAST */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-[#161F33] text-white px-4 py-3 rounded-xl border border-slate-700/80 shadow-xl flex items-center gap-2.5 text-xs font-semibold max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#FF5C1B] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Sidebar
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        isDarkMode={isDarkMode}
        activeTheme={activeTheme}
        setThemeModalOpen={setThemeModalOpen}
        setCurrentThemeId={setCurrentThemeId}
        showToast={showToast}
        productsCount={products.length}
        invoiceCartCount={invoiceCart.length}
        invoicesCount={invoices.length}
        pendingInvoicesCount={pendingInvoicesCount}
        clientsCount={clients.filter(c => !c.isDeleted).length}
        authUsername={authSession.displayName}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10 bg-transparent transition-colors">
        <TopHeader
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          moduleTitles={moduleTitles}
          isDarkMode={isDarkMode}
          supabaseSyncStatus={supabaseSyncStatus}
          onRefreshSync={handleRefreshAllSync}
          setTutorialModalOpen={setTutorialModalOpen}
          rateMode={rateMode}
          bcvRate={bcvRate}
          bcvOfficialRate={bcvOfficialRate}
          binanceRate={binanceRate}
          binanceBidRate={binanceBidRate}
          manualRate={manualRate}
          manualInputVal={manualInputVal}
          setManualInputVal={setManualInputVal}
          rateDropdownOpen={rateDropdownOpen}
          setRateDropdownOpen={setRateDropdownOpen}
          rateLoading={rateLoading}
          bcvLastUpdated={bcvLastUpdated}
          binanceLastUpdated={binanceLastUpdated}
          fetchAllRates={fetchAllRates}
          handleSelectRateMode={handleSelectRateMode}
          setActiveCategoryTab={setActiveCategoryTab}
          products={products}
        />

        <Suspense fallback={<ModuleLoadingFallback />}>
          {activeModule === 'inventory' && (
            <InventoryModule
              products={products}
              filteredProducts={filteredProducts}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              searchInputRef={searchInputRef}
              catalogFilterMode={catalogFilterMode}
              setCatalogFilterMode={setCatalogFilterMode}
              activeCategoryTab={activeCategoryTab}
              setActiveCategoryTab={setActiveCategoryTab}
              categoryTabs={categoryTabs}
              selectedSupplier={selectedSupplier}
              setSelectedSupplier={setSelectedSupplier}
              suppliersList={suppliersList}
              selectedStockLevel={selectedStockLevel}
              setSelectedStockLevel={setSelectedStockLevel}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              categoriesList={categoriesList}
              isLoadingSupabase={isLoadingSupabase}
              bcvRate={bcvRate}
              activeRateLabel={activeRateLabel}
              setActiveModule={setActiveModule}
              setEditingWholesaleProduct={setEditingWholesaleProduct}
              handleToggleWholesale={handleToggleWholesale}
              handleSendToInvoice={handleSendToInvoice}
              handleExportCsv={handleExportCsv}
            />
          )}

          {activeModule === 'invoicing' && (
            <InvoicingModule
              activeClient={activeClient}
              activeSeller={activeSeller}
              activeDraftId={activeDraftId}
              setActiveDraftId={setActiveDraftId}
              bcvRate={bcvRate}
              activeRateLabel={activeRateLabel}
              clients={clients}
              sellers={sellers}
              products={products}
              invoices={invoices}
              drafts={drafts}
              selectedClientId={selectedClientId}
              setSelectedClientId={setSelectedClientId}
              selectedSellerId={selectedSellerId}
              setSelectedSellerId={setSelectedSellerId}
              paymentCondition={paymentCondition}
              setPaymentCondition={setPaymentCondition}
              documentType={documentType}
              setDocumentType={setDocumentType}
              invoiceDispatchAddress={invoiceDispatchAddress}
              setInvoiceDispatchAddress={setInvoiceDispatchAddress}
              invoiceCommissionRate={invoiceCommissionRate}
              setInvoiceCommissionRate={setInvoiceCommissionRate}
              invoiceCart={invoiceCart}
              setInvoiceCart={setInvoiceCart}
              partSearchResetKey={partSearchResetKey}
              customInvoiceNumber={customInvoiceNumber}
              setCustomInvoiceNumber={setCustomInvoiceNumber}
              defaultNextInvoiceNumber={defaultNextInvoiceNumber}
              isDuplicateInvoiceNumber={isDuplicateInvoiceNumber}
              editingInvoicePrices={editingInvoicePrices}
              handleInvoiceLinePriceChange={handleInvoiceLinePriceChange}
              handleInvoiceLinePriceBlur={handleInvoiceLinePriceBlur}
              invoiceTotals={invoiceTotals}
              isDarkMode={isDarkMode}
              getFormulaBPrice={getFormulaBPrice}
              openExpressActivationModal={openExpressActivationModal}
              handleOpenCreatePartFromInvoice={handleOpenCreatePartFromInvoice}
              handleSendToInvoice={handleSendToInvoice}
              handleSaveDraft={handleSaveDraft}
              handleEmitInvoice={handleEmitInvoice}
              setDraftsModalOpen={setDraftsModalOpen}
              setNewClientModalOpen={setNewClientModalOpen}
              setNewSellerModalOpen={setNewSellerModalOpen}
              setPreviewInvoice={setPreviewInvoice}
              setActiveModule={setActiveModule}
              showToast={showToast}
            />
          )}

          {activeModule === 'invoices_history' && (
            <InvoicesHistoryModule
              invoices={invoices}
              sellers={sellers}
              bcvRate={bcvRate}
              activeRateLabel={activeRateLabel}
              setActiveModule={setActiveModule}
              setPreviewInvoice={setPreviewInvoice}
              onDeleteInvoice={handleDeleteIssuedInvoice}
              onDuplicateInvoice={handleDuplicateInvoice}
              showToast={showToast}
            />
          )}

          {activeModule === 'receiving' && (
            <ReceivingModule
              bcvRate={bcvRate}
              receipts={receipts}
              receiptItems={receiptItems}
              setReceiptItems={setReceiptItems}
              receiptSupplier={receiptSupplier}
              setReceiptSupplier={setReceiptSupplier}
              receiptRef={receiptRef}
              setReceiptRef={setReceiptRef}
              batchSearchContainerRef={batchSearchContainerRef}
              batchSearchQuery={batchSearchQuery}
              setBatchSearchQuery={setBatchSearchQuery}
              batchSearchOpen={batchSearchOpen}
              setBatchSearchOpen={setBatchSearchOpen}
              batchSearchResults={batchSearchResults}
              quickRowContainerRef={quickRowContainerRef}
              quickRowSkuInputRef={quickRowSkuInputRef}
              quickRowQtyInputRef={quickRowQtyInputRef}
              quickRowSku={quickRowSku}
              setQuickRowSku={setQuickRowSku}
              quickRowProduct={quickRowProduct}
              setQuickRowProduct={setQuickRowProduct}
              quickRowQty={quickRowQty}
              setQuickRowQty={setQuickRowQty}
              quickRowCost={quickRowCost}
              setQuickRowCost={setQuickRowCost}
              quickRowPrice={quickRowPrice}
              setQuickRowPrice={setQuickRowPrice}
              quickRowDropdownOpen={quickRowDropdownOpen}
              setQuickRowDropdownOpen={setQuickRowDropdownOpen}
              quickRowResults={quickRowResults}
              handleAddFromTopSearch={handleAddFromTopSearch}
              handleSelectQuickRowProduct={handleSelectQuickRowProduct}
              handleCommitQuickRow={handleCommitQuickRow}
              handleOpenCreatePartFromSearch={handleOpenCreatePartFromSearch}
              handleProcessReceipt={handleProcessReceipt}
              updateCatalogOnReceipt={updateCatalogOnReceipt}
              setUpdateCatalogOnReceipt={setUpdateCatalogOnReceipt}
            />
          )}

          {activeModule === 'cxc' && (
            <CxcModule
              invoices={invoices}
              sellers={sellers}
              cxcFilteredInvoices={cxcFilteredInvoices}
              cxcFilterStatus={cxcFilterStatus}
              setCxcFilterStatus={setCxcFilterStatus}
              cxcSearch={cxcSearch}
              setCxcSearch={setCxcSearch}
              cxcSearchInputRef={cxcSearchInputRef}
              rateMode={rateMode}
              bcvRate={bcvRate}
              activeRateLabel={activeRateLabel}
              rateLoading={rateLoading}
              isDarkMode={isDarkMode}
              fetchAllRates={fetchAllRates}
              setPaymentModalInvoice={setPaymentModalInvoice}
              setPaymentHistoryInvoice={setPaymentHistoryInvoice}
              setPaymentAmountUsd={setPaymentAmountUsd}
              setPaymentMethod={setPaymentMethod}
              setPaymentReference={setPaymentReference}
              setPaymentNotes={setPaymentNotes}
              setPaymentDate={setPaymentDate}
              setPreviewInvoice={setPreviewInvoice}
              showToast={showToast}
            />
          )}

          {activeModule === 'commissions' && (
            <CommissionsModule
              sellers={sellers}
              invoices={invoices}
              bcvRate={bcvRate}
              activeRateLabel={activeRateLabel}
              commissionFilterSeller={commissionFilterSeller}
              setCommissionFilterSeller={setCommissionFilterSeller}
              commissionFilterStatus={commissionFilterStatus}
              setCommissionFilterStatus={setCommissionFilterStatus}
              handleRequestDeleteSeller={handleRequestDeleteSeller}
              handleToggleSellerActive={handleToggleSellerActive}
              handleToggleCommissionPaid={handleToggleCommissionPaid}
              onOpenNewSeller={handleOpenCreateSeller}
              onEditSeller={handleOpenEditSeller}
              setSellerSalesHistoryModal={setSellerSalesHistoryModal}
              setSellerSalesSearch={setSellerSalesSearch}
              setSellerSalesStatusFilter={setSellerSalesStatusFilter}
              showToast={showToast}
            />
          )}

          {activeModule === 'analytics' && (
            <AnalyticsModule
              analyticsTimeRange={analyticsTimeRange}
              setAnalyticsTimeRange={setAnalyticsTimeRange}
              analyticsCurrency={analyticsCurrency}
              setAnalyticsCurrency={setAnalyticsCurrency}
              analyticsData={analyticsData}
              bcvRate={bcvRate}
              sellers={sellers}
              hoveredTrendIdx={hoveredTrendIdx}
              setHoveredTrendIdx={setHoveredTrendIdx}
            />
          )}

          {activeModule === 'clients' && (
            <ClientsModule
              clients={clients}
              sellers={sellers}
              invoices={invoices}
              handleRequestDeleteClient={handleRequestDeleteClient}
              setActiveModule={setActiveModule}
              setClientHistoryModal={setClientHistoryModal}
              onOpenNewClient={handleOpenCreateClient}
              onEditClient={handleOpenEditClient}
              setSelectedClientId={setSelectedClientId}
              showToast={showToast}
            />
          )}
        </Suspense>
      </div>

      {(newClientModalOpen ||
        newSellerModalOpen ||
        sellerToDelete ||
        clientBlockedWarning ||
        clientToDelete ||
        clientHistoryModal ||
        sellerSalesHistoryModal) && (
        <Suspense fallback={null}>
          <ClientSellerModals
            newClientModalOpen={newClientModalOpen}
            setNewClientModalOpen={setNewClientModalOpen}
            editingClient={editingClient}
            setEditingClient={setEditingClient}
            newClientForm={newClientForm}
            setNewClientForm={setNewClientForm}
            handleCreateClient={handleCreateClient}
            sellers={sellers}
            newSellerModalOpen={newSellerModalOpen}
            setNewSellerModalOpen={setNewSellerModalOpen}
            editingSeller={editingSeller}
            setEditingSeller={setEditingSeller}
            newSellerForm={newSellerForm}
            setNewSellerForm={setNewSellerForm}
            handleCreateSeller={handleCreateSeller}
            getAvatarInitials={getAvatarInitials}
            sellerToDelete={sellerToDelete}
            setSellerToDelete={setSellerToDelete}
            handleConfirmDeleteSeller={handleConfirmDeleteSeller}
            clientBlockedWarning={clientBlockedWarning}
            setClientBlockedWarning={setClientBlockedWarning}
            clientToDelete={clientToDelete}
            setClientToDelete={setClientToDelete}
            handleConfirmDeleteClient={handleConfirmDeleteClient}
            clientHistoryModal={clientHistoryModal}
            setClientHistoryModal={setClientHistoryModal}
            sellerSalesHistoryModal={sellerSalesHistoryModal}
            setSellerSalesHistoryModal={setSellerSalesHistoryModal}
            sellerSalesSearch={sellerSalesSearch}
            setSellerSalesSearch={setSellerSalesSearch}
            sellerSalesStatusFilter={sellerSalesStatusFilter}
            setSellerSalesStatusFilter={setSellerSalesStatusFilter}
            handleToggleCommissionPaid={handleToggleCommissionPaid}
            invoices={invoices}
            bcvRate={bcvRate}
            activeRateLabel={activeRateLabel}
            setActiveModule={setActiveModule}
            setSelectedClientId={setSelectedClientId}
            setPreviewInvoice={setPreviewInvoice}
          />
        </Suspense>
      )}

      {(stockModalProduct ||
        newProductModalOpen ||
        paymentModalInvoice ||
        paymentHistoryInvoice ||
        expressActivationModalProduct ||
        draftsModalOpen ||
        newProductFromInvoiceModalOpen) && (
        <Suspense fallback={null}>
          <StockPaymentModals
            stockModalProduct={stockModalProduct}
            setStockModalProduct={setStockModalProduct}
            modalQtyInput={modalQtyInput}
            setModalQtyInput={setModalQtyInput}
            modalCostInput={modalCostInput}
            setModalCostInput={setModalCostInput}
            handleConfirmStockModal={handleConfirmStockModal}
            stockHistory={stockHistory}
            newProductModalOpen={newProductModalOpen}
            setNewProductModalOpen={setNewProductModalOpen}
            newPartForm={newPartForm}
            setNewPartForm={setNewPartForm}
            handleCreateNewPart={handleCreateNewPart}
            paymentModalInvoice={paymentModalInvoice}
            setPaymentModalInvoice={setPaymentModalInvoice}
            paymentHistoryInvoice={paymentHistoryInvoice}
            setPaymentHistoryInvoice={setPaymentHistoryInvoice}
            paymentAmountUsd={paymentAmountUsd}
            setPaymentAmountUsd={setPaymentAmountUsd}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            paymentReference={paymentReference}
            setPaymentReference={setPaymentReference}
            paymentNotes={paymentNotes}
            setPaymentNotes={setPaymentNotes}
            paymentDate={paymentDate}
            setPaymentDate={setPaymentDate}
            handleRegisterPayment={handleRegisterPayment}
            handleDeletePayment={handleDeletePayment}
            bcvRate={bcvRate}
            activeRateLabel={activeRateLabel}
            showToast={showToast}
            expressActivationModalProduct={expressActivationModalProduct}
            setExpressActivationModalProduct={setExpressActivationModalProduct}
            expressForm={expressForm}
            setExpressForm={setExpressForm}
            getFormulaBPrice={getFormulaBPrice}
            handleConfirmExpressActivation={handleConfirmExpressActivation}
            draftsModalOpen={draftsModalOpen}
            setDraftsModalOpen={setDraftsModalOpen}
            drafts={drafts}
            handleResumeDraft={handleResumeDraft}
            handleDeleteDraft={handleDeleteDraft}
            newProductFromInvoiceModalOpen={newProductFromInvoiceModalOpen}
            setNewProductFromInvoiceModalOpen={setNewProductFromInvoiceModalOpen}
            newProductInvoiceForm={newProductInvoiceForm}
            setNewProductInvoiceForm={setNewProductInvoiceForm}
            handleSaveNewProductFromInvoice={handleSaveNewProductFromInvoice}
          />
        </Suspense>
      )}

      {previewInvoice && (
        <Suspense fallback={null}>
          <InvoicePreviewModal
            previewInvoice={previewInvoice}
            setPreviewInvoice={setPreviewInvoice}
            activeClient={activeClient}
            bcvRate={bcvRate}
            activeRateLabel={activeRateLabel}
            handlePrintPdfDocument={handlePrintPdfDocument}
            showToast={showToast}
          />
        </Suspense>
      )}

      {editingWholesaleProduct && (
        <Suspense fallback={null}>
          <WholesaleConfigModal
            product={editingWholesaleProduct}
            bcvRate={bcvRate}
            activeRateLabel={activeRateLabel}
            onClose={() => setEditingWholesaleProduct(null)}
            onSave={handleSaveWholesaleModal}
          />
        </Suspense>
      )}

      {showSqlMigrationModal && (
        <Suspense fallback={null}>
          <SqlMigrationModal
            onClose={() => setShowSqlMigrationModal(false)}
            sqlCopied={sqlCopied}
            onCopy={handleCopySql}
          />
        </Suspense>
      )}

      {themeModalOpen && (
        <Suspense fallback={null}>
          <ThemeSelectorModal
            isOpen={themeModalOpen}
            onClose={() => setThemeModalOpen(false)}
            currentThemeId={currentThemeId}
            onSelectTheme={(id) => {
              setCurrentThemeId(id);
              const chosen = SYSTEM_THEMES.find(t => t.id === id);
              showToast(`Tema activado: ${chosen?.name}`);
            }}
          />
        </Suspense>
      )}

      {(tutorialModalOpen || isTourActive) && (
        <Suspense fallback={null}>
          <TutorialModals
            tutorialModalOpen={tutorialModalOpen}
            setTutorialModalOpen={setTutorialModalOpen}
            tutorialActiveTab={tutorialActiveTab}
            setTutorialActiveTab={setTutorialActiveTab}
            isTourActive={isTourActive}
            setIsTourActive={setIsTourActive}
            tourStep={tourStep}
            setTourStep={setTourStep}
            setActiveModule={setActiveModule}
            showToast={showToast}
          />
        </Suspense>
      )}

      <InvoiceDrawer
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        isInvoiceDrawerOpen={isInvoiceDrawerOpen}
        setIsInvoiceDrawerOpen={setIsInvoiceDrawerOpen}
        invoiceCart={invoiceCart}
        setInvoiceCart={setInvoiceCart}
        products={products}
        clients={clients}
        sellers={sellers}
        selectedClientId={selectedClientId}
        setSelectedClientId={setSelectedClientId}
        selectedSellerId={selectedSellerId}
        setSelectedSellerId={setSelectedSellerId}
        paymentCondition={paymentCondition}
        setPaymentCondition={setPaymentCondition}
        documentType={documentType}
        setDocumentType={setDocumentType}
        invoiceCommissionRate={invoiceCommissionRate}
        setInvoiceCommissionRate={setInvoiceCommissionRate}
        editingInvoicePrices={editingInvoicePrices}
        handleInvoiceLinePriceChange={handleInvoiceLinePriceChange}
        handleInvoiceLinePriceBlur={handleInvoiceLinePriceBlur}
        invoiceTotals={invoiceTotals}
        handleSaveDraft={handleSaveDraft}
        handleEmitInvoice={handleEmitInvoice}
        setNewClientModalOpen={setNewClientModalOpen}
        customInvoiceNumber={customInvoiceNumber}
        setCustomInvoiceNumber={setCustomInvoiceNumber}
        defaultNextInvoiceNumber={defaultNextInvoiceNumber}
        isDuplicateInvoiceNumber={isDuplicateInvoiceNumber}
      />
    </div>
  );
}
