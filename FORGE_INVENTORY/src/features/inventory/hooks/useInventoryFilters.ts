import { useMemo } from 'react';
import { isLowStock } from '../../../utils/format';
import { InventoryItem, StockFilter } from '../types';

export function useInventoryFilters(
  items: InventoryItem[],
  query: string,
  filter: StockFilter,
  category: string | null,
) {
  return useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (needle) {
        const haystack = `${item.name} ${item.category} ${item.barcode ?? ''}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      if (filter === 'low' && !isLowStock(item.currentStock, item.parLevel)) {
        return false;
      }
      if (filter === 'categories' && category && item.category !== category) {
        return false;
      }
      return true;
    });
  }, [category, filter, items, query]);
}
