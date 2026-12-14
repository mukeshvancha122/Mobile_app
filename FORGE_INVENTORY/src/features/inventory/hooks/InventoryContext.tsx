import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createId } from '../../../utils/id';
import { MOCK_INVENTORY } from '../mockData';
import {
  ImportRow,
  InventoryItem,
  InventoryItemInput,
  SEEDED_KEY,
  STORAGE_KEY,
} from '../types';

type InventoryContextValue = {
  items: InventoryItem[];
  loading: boolean;
  refreshing: boolean;
  refresh: () => Promise<void>;
  getItem: (id: string) => InventoryItem | undefined;
  addItem: (input: InventoryItemInput) => Promise<InventoryItem>;
  updateItem: (id: string, input: InventoryItemInput) => Promise<void>;
  receiveStock: (id: string, quantity: number) => Promise<void>;
  logUsage: (id: string, quantity: number) => Promise<void>;
  importRows: (rows: ImportRow[]) => Promise<{ created: number; updated: number }>;
  clearData: () => Promise<void>;
  restoreSample: () => Promise<void>;
};

const InventoryContext = createContext<InventoryContextValue | null>(null);

async function persist(items: InventoryItem[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (asRefresh = false) => {
    if (asRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      await new Promise((resolve) => setTimeout(resolve, asRefresh ? 450 : 650));
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const seeded = await AsyncStorage.getItem(SEEDED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as InventoryItem[];
        setItems(Array.isArray(parsed) ? parsed : []);
      } else if (!seeded) {
        setItems(MOCK_INVENTORY);
        await persist(MOCK_INVENTORY);
        await AsyncStorage.setItem(SEEDED_KEY, '1');
      } else {
        setItems([]);
      }
    } catch {
      setItems(MOCK_INVENTORY);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 650));
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const seeded = await AsyncStorage.getItem(SEEDED_KEY);
        if (cancelled) {
          return;
        }
        if (raw) {
          const parsed = JSON.parse(raw) as InventoryItem[];
          setItems(Array.isArray(parsed) ? parsed : []);
        } else if (!seeded) {
          setItems(MOCK_INVENTORY);
          await persist(MOCK_INVENTORY);
          await AsyncStorage.setItem(SEEDED_KEY, '1');
        } else {
          setItems([]);
        }
      } catch {
        if (!cancelled) {
          setItems(MOCK_INVENTORY);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  const getItem = useCallback((id: string) => items.find((item) => item.id === id), [items]);

  const addItem = useCallback(async (input: InventoryItemInput) => {
    const created: InventoryItem = {
      id: createId(),
      ...input,
      updatedAt: new Date().toISOString(),
    };
    setItems((prev) => {
      const next = [created, ...prev];
      void persist(next);
      return next;
    });
    return created;
  }, []);

  const updateItem = useCallback(async (id: string, input: InventoryItemInput) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, ...input, updatedAt: new Date().toISOString() } : item,
      );
      void persist(next);
      return next;
    });
  }, []);

  const receiveStock = useCallback(async (id: string, quantity: number) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              currentStock: Number((item.currentStock + quantity).toFixed(3)),
              updatedAt: new Date().toISOString(),
            }
          : item,
      );
      void persist(next);
      return next;
    });
  }, []);

  const logUsage = useCallback(async (id: string, quantity: number) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              currentStock: Number(Math.max(0, item.currentStock - quantity).toFixed(3)),
              updatedAt: new Date().toISOString(),
            }
          : item,
      );
      void persist(next);
      return next;
    });
  }, []);

  const importRows = useCallback(async (rows: ImportRow[]) => {
    let created = 0;
    let updated = 0;
    setItems((prev) => {
      const next = [...prev];
      rows.forEach((row) => {
        const barcode = row.barcode?.trim();
        const index = next.findIndex((item) => {
          if (barcode && item.barcode && item.barcode === barcode) {
            return true;
          }
          return item.name.trim().toLowerCase() === row.name.trim().toLowerCase();
        });
        const stamp = new Date().toISOString();
        if (index >= 0) {
          next[index] = {
            ...next[index],
            ...row,
            barcode: barcode || next[index].barcode,
            updatedAt: stamp,
          };
          updated += 1;
        } else {
          next.unshift({
            id: createId(),
            ...row,
            barcode: barcode || undefined,
            updatedAt: stamp,
          });
          created += 1;
        }
      });
      void persist(next);
      return next;
    });
    return { created, updated };
  }, []);

  const clearData = useCallback(async () => {
    setItems([]);
    await persist([]);
    await AsyncStorage.setItem(SEEDED_KEY, '1');
  }, []);

  const restoreSample = useCallback(async () => {
    setItems(MOCK_INVENTORY);
    await persist(MOCK_INVENTORY);
    await AsyncStorage.setItem(SEEDED_KEY, '1');
  }, []);

  const value = useMemo(
    () => ({
      items,
      loading,
      refreshing,
      refresh,
      getItem,
      addItem,
      updateItem,
      receiveStock,
      logUsage,
      importRows,
      clearData,
      restoreSample,
    }),
    [
      items,
      loading,
      refreshing,
      refresh,
      getItem,
      addItem,
      updateItem,
      receiveStock,
      logUsage,
      importRows,
      clearData,
      restoreSample,
    ],
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return ctx;
}
