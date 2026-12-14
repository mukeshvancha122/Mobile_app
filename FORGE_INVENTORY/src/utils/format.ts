export function formatStock(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return value.toFixed(2).replace(/\.?0+$/, '');
}

export function formatCurrency(value?: number): string {
  if (value == null || Number.isNaN(value)) {
    return '—';
  }
  return `$${value.toFixed(2)}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isLowStock(currentStock: number, parLevel: number): boolean {
  return currentStock < parLevel;
}

export function parseNumber(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '');
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
