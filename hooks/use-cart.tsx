'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { createStore, useStore } from 'zustand';
import { toast } from 'react-hot-toast';
import { persist, createJSONStorage } from 'zustand/middleware';

import type { CartItem, ProductInfo } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  decreaseItemQuantity: (variantId: string) => void;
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
        const currentItems = get().items;
        const existingItem = currentItems.find(
          (i) => i.variantId === item.variantId,
        );

        if (existingItem) {
          const updatedItems = currentItems.map((i) =>
            i.variantId === item.variantId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i,
          );
          set({ items: updatedItems });
          toast.success('Increased quantity in cart.');
        } else {
          set({ items: [...currentItems, item] });
          toast.success('Item added to cart.');
        }
      },

      decreaseItemQuantity: (variantId: string) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(
          (i) => i.variantId === variantId,
        );

        if (!existingItem) return;

        if (existingItem.quantity === 1) {
          set({ items: currentItems.filter((i) => i.variantId !== variantId) });
          toast.success('Item removed from cart.');
        } else {
          const updatedItems = currentItems.map((i) =>
            i.variantId === variantId ? { ...i, quantity: i.quantity - 1 } : i,
          );
          set({ items: updatedItems });
          toast.success('Decreased quantity.');
        }
      },

      removeItem: (variantId: string) => {
        set({
          items: get().items.filter((i) => i.variantId !== variantId),
        });
        toast.success('Item removed from cart.');
      },

      removeAll: () => {
        set({ items: [] });
        toast.success('Cart cleared.');
      },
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
