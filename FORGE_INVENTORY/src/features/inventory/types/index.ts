export const CATEGORIES = [
  'Produce',
  'Dairy',
  'Meat',
  'Dry Goods',
  'Beverages',
  'Cleaning',
  'Packaging',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'box', 'pack', 'bottle', 'can'] as const;

export type Unit = (typeof UNITS)[number] | string;

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  parLevel: number;
  cost?: number;
  barcode?: string;
  updatedAt: string;
};

export type InventoryItemInput = {
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  parLevel: number;
  cost?: number;
  barcode?: string;
};

export type StockFilter = 'all' | 'low' | 'categories';

export type ImportRow = {
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  parLevel: number;
  cost?: number;
  barcode?: string;
};

export type ImportIssue = {
  row: number;
  message: string;
};

export const STORAGE_KEY = '@forge_inventory/items_v1';
export const SEEDED_KEY = '@forge_inventory/seeded_v1';
