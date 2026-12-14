import { useCallback, useMemo, useState } from 'react';
import { parseNumber } from '../../../utils/format';
import { InventoryItem, InventoryItemInput } from '../types';

export type ItemFormValues = {
  name: string;
  category: string;
  unit: string;
  currentStock: string;
  parLevel: string;
  cost: string;
  barcode: string;
};

export type ItemFormErrors = Partial<Record<keyof ItemFormValues, string>>;

function fromItem(item?: InventoryItem): ItemFormValues {
  return {
    name: item?.name ?? '',
    category: item?.category ?? 'Produce',
    unit: item?.unit ?? 'pcs',
    currentStock: item ? String(item.currentStock) : '',
    parLevel: item ? String(item.parLevel) : '',
    cost: item?.cost != null ? String(item.cost) : '',
    barcode: item?.barcode ?? '',
  };
}

export function useItemForm(item?: InventoryItem) {
  const [values, setValues] = useState<ItemFormValues>(() => fromItem(item));
  const [errors, setErrors] = useState<ItemFormErrors>({});

  const setField = useCallback((key: keyof ItemFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const validate = useCallback((): InventoryItemInput | null => {
    const next: ItemFormErrors = {};
    const name = values.name.trim();
    if (name.length < 2) {
      next.name = 'Enter a name with at least 2 characters';
    }
    if (!values.category.trim()) {
      next.category = 'Choose a category';
    }
    if (!values.unit.trim()) {
      next.unit = 'Choose a unit';
    }
    const currentStock = parseNumber(values.currentStock);
    if (currentStock == null || currentStock < 0) {
      next.currentStock = 'Enter a stock amount of 0 or more';
    }
    const parLevel = parseNumber(values.parLevel);
    if (parLevel == null || parLevel < 0) {
      next.parLevel = 'Enter a par level of 0 or more';
    }
    let cost: number | undefined;
    if (values.cost.trim()) {
      const parsedCost = parseNumber(values.cost);
      if (parsedCost == null || parsedCost < 0) {
        next.cost = 'Cost must be 0 or more';
      } else {
        cost = parsedCost;
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0 || currentStock == null || parLevel == null) {
      return null;
    }
    return {
      name,
      category: values.category.trim(),
      unit: values.unit.trim(),
      currentStock,
      parLevel,
      cost,
      barcode: values.barcode.trim() || undefined,
    };
  }, [values]);

  const reset = useCallback((next?: InventoryItem) => {
    setValues(fromItem(next));
    setErrors({});
  }, []);

  return useMemo(
    () => ({ values, errors, setField, validate, reset }),
    [errors, reset, setField, validate, values],
  );
}
