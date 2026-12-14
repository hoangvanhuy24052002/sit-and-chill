import { fetchMenu, fetchSettings, fetchStore } from '@sitchill/api-client';
import type { MenuCategory, StoreInfo, StoreSettings } from '@sitchill/core';
import { useCallback, useEffect, useState } from 'react';
import { env } from './env';
import { supabase } from './supabase';

export function useStoreData() {
  const [menu, setMenu] = useState<MenuCategory[] | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [m, st, sh] = await Promise.all([
        fetchMenu(supabase, env.storeId),
        fetchSettings(supabase, env.storeId),
        fetchStore(supabase, env.storeId),
      ]);
      setMenu(m);
      setSettings(st);
      setStore(sh);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { menu, settings, store, error, refreshing, reload: load };
}
