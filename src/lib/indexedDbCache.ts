import type { Product } from '../types';

const DB_NAME = 'sotomayor_wholesale_cache_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const PRODUCTS_KEY = 'products_catalog_v1';

export interface CachedProductsPayload {
  products: Product[];
  updatedAt: number;
}

function openCacheDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) {
        resolve(null);
        return;
      }
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.warn('IndexedDB open error:', request.error);
        resolve(null);
      };
    } catch (err) {
      console.warn('IndexedDB unavailable:', err);
      resolve(null);
    }
  });
}

export async function getCachedProducts(): Promise<CachedProductsPayload | null> {
  try {
    const db = await openCacheDb();
    if (!db) return null;

    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(PRODUCTS_KEY);
        req.onsuccess = () => {
          const val = req.result as CachedProductsPayload | undefined;
          db.close();
          if (val && Array.isArray(val.products) && val.products.length > 0) {
            resolve(val);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => {
          db.close();
          resolve(null);
        };
      } catch {
        db.close();
        resolve(null);
      }
    });
  } catch {
    return null;
  }
}

export async function setCachedProducts(products: Product[]): Promise<void> {
  try {
    const db = await openCacheDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const payload: CachedProductsPayload = {
          products,
          updatedAt: Date.now(),
        };
        store.put(payload, PRODUCTS_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          resolve();
        };
      } catch {
        db.close();
        resolve();
      }
    });
  } catch {
    // Graceful no-op in restricted browser environments
  }
}

export async function clearCachedProducts(): Promise<void> {
  try {
    const db = await openCacheDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(PRODUCTS_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      } catch {
        db.close();
        resolve();
      }
    });
  } catch {
    // Graceful no-op
  }
}
