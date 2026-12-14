import AsyncStorage from '@react-native-async-storage/async-storage';
import { addToCart, cartCount, removeLine, setQuantity, type CartLine } from '@sitchill/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

// v2: menu v2 changed option ids, so carts saved by older builds are dropped.
const KEY = 'sitchill.cart.v2';

interface Cart {
  lines: CartLine[];
  count: number;
  add: (line: Omit<CartLine, 'key'>) => void;
  update: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const Ctx = createContext<Cart | null>(null);

/** Same cart logic as the web app (from @sitchill/core), persisted in AsyncStorage. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      try {
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setLines(parsed as CartLine[]);
      } catch {
        // ignore corrupt cart
      }
    });
  }, []);
  const commit = useCallback((fn: (prev: CartLine[]) => CartLine[]) => {
    setLines((prev) => {
      const next = fn(prev);
      void AsyncStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const value = useMemo<Cart>(
    () => ({
      lines,
      count: cartCount(lines),
      add: (l) => commit((p) => addToCart(p, l)),
      update: (k, q) => commit((p) => setQuantity(p, k, q)),
      remove: (k) => commit((p) => removeLine(p, k)),
      clear: () => commit(() => []),
    }),
    [lines, commit],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): Cart {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCart outside CartProvider');
  return ctx;
}
