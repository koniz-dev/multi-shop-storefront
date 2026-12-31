'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { createStore, useStore } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { maxQuantity } from '@/lib/catalog';
import type { CartItem, ProductInfo } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  removeAll: () => void;
}

const legacyCartKey = 'cart-storage';

function cartStorage(migrateLegacyCart: boolean) {
  return createJSONStorage<{ items: CartItem[] }>(() => ({
    getItem: (key) => {
      try {
        const scoped = localStorage.getItem(key);
        if (scoped !== null || !migrateLegacyCart) return scoped;
        const legacy = localStorage.getItem(legacyCartKey);
        if (!legacy || !Array.isArray(JSON.parse(legacy)?.state?.items)) return null;

        // Copy once for this shop. Leave the old payload available to a rollback.
        try {
          localStorage.setItem(key, legacy);
        } catch {
          // The hydrated cart can still be used in memory.
        }
        return legacy;
      } catch {
        return null;
      }
    },
    setItem: (key, value) => {
      try { localStorage.setItem(key, value); } catch { /* Keep the in-memory cart. */ }
    },
    removeItem: (key) => {
      try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
    },
  }));
}

function createCart(storeId: string, migrateLegacyCart: boolean) {
  return createStore<CartStore>()(persist(
    (set, get) => ({
      items: [],

      addItem: (item: CartItem) => {
        const items = get().items;
        const existing = items.find((i) => i.variantId === item.variantId);
        set({
          items: existing
            ? items.map((i) => i.variantId === item.variantId
                ? { ...item, quantity: Math.min(i.quantity + item.quantity, maxQuantity) }
                : i)
            : [...items, item],
        });
      },

      setQuantity: (variantId: string, quantity: number) => {
        const next = Math.min(Math.max(Math.trunc(quantity), 1), maxQuantity);
        set({ items: get().items.map((i) => i.variantId === variantId ? { ...i, quantity: next } : i) });
      },

      removeItem: (variantId: string) => {
        set({ items: get().items.filter((i) => i.variantId !== variantId) });
      },

      removeAll: () => set({ items: [] }),
    }),
    {
      name: `cart-storage:${storeId}`,
      storage: cartStorage(migrateLegacyCart),
      partialize: ({ items }) => ({ items }),
      skipHydration: true,
    },
  ));
}

interface PreviewState {
  data?: ProductInfo;
  isOpen: boolean;
  onOpen: (data: ProductInfo) => void;
  onClose: () => void;
}

function createPreview() {
  return createStore<PreviewState>((set) => ({
    data: undefined,
    isOpen: false,
    onOpen: (data) => set({ data, isOpen: true }),
    onClose: () => set({ data: undefined, isOpen: false }),
  }));
}

const ShopContext = createContext<{
  cart: ReturnType<typeof createCart>;
  preview: ReturnType<typeof createPreview>;
  basePath: string;
  checkoutPath: string;
  ready: boolean;
} | null>(null);

export function ShopProvider({ storeId, slug, migrateLegacyCart, children }: {
  storeId: string;
  slug: string | null;
  migrateLegacyCart: boolean;
  children: ReactNode;
}) {
  const [cart] = useState(() => createCart(storeId, migrateLegacyCart));
  const [preview] = useState(createPreview);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    void Promise.resolve(cart.persist.rehydrate()).finally(() => {
      if (mounted) setReady(true);
    });
    return () => { mounted = false; };
  }, [cart]);

  return (
    <ShopContext.Provider value={{
      cart,
      preview,
      basePath: slug ? `/s/${slug}` : '',
      checkoutPath: slug ? `/api/checkout/${slug}` : '/api/checkout',
      ready,
    }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShopScope() {
  const scope = useContext(ShopContext);
  if (!scope) throw new Error('ShopProvider is required');
  return scope;
}

export function usePreviewModal<T>(selector: (state: PreviewState) => T) {
  return useStore(useShopScope().preview, selector);
}

export default function useCart<T>(selector: (state: CartStore) => T) {
  return useStore(useShopScope().cart, selector);
}
