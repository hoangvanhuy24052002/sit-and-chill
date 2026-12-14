'use client';

import {
  addToCart,
  cartCount,
  removeLine,
  setQuantity,
  type CartLine,
} from '@sitchill/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

// v2: menu v2 (shared option groups). Carts saved with v1 option ids are dropped.
const STORAGE_KEY = 'sitchill.cart.v2';

interface CartContextValue {
  lines: CartLine[];
  count: number;
  hydrated: boolean;
  add: (line: Omit<CartLine, 'key'>) => void;
  update: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

/** Cart lives on the device only (no account needed); the server re-prices at checkout. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage after mount to avoid SSR mismatches.
    setLines(load());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const commit = useCallback((updater: (prev: CartLine[]) => CartLine[]) => {
    setLines((prev) => {
      const next = updater(prev);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      hydrated,
      add: (line) => commit((prev) => addToCart(prev, line)),
      update: (key, quantity) => commit((prev) => setQuantity(prev, key, quantity)),
      remove: (key) => commit((prev) => removeLine(prev, key)),
      clear: () => commit(() => []),
    }),
    [lines, hydrated, commit],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
