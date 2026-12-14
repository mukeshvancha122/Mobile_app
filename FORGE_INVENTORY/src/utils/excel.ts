import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import { ImportIssue, ImportRow, InventoryItem } from '../features/inventory/types';

export const EXPECTED_COLUMNS = [
  'Item Name',
  'Category',
  'Unit',
  'Current Stock',
  'Par Level',
  'Cost',
  'Barcode',
] as const;

export type ExpectedColumn = (typeof EXPECTED_COLUMNS)[number];

export type ColumnMapping = Record<ExpectedColumn, string | null>;

const REQUIRED_COLUMNS: ExpectedColumn[] = [
  'Item Name',
  'Category',
  'Unit',
  'Current Stock',
  'Par Level',
];

const ALIASES: Record<ExpectedColumn, string[]> = {
  'Item Name': ['item name', 'name', 'item', 'product', 'product name'],
  Category: ['category', 'cat', 'type'],
  Unit: ['unit', 'uom', 'units'],
  'Current Stock': ['current stock', 'stock', 'qty', 'quantity', 'on hand', 'current qty'],
  'Par Level': ['par level', 'par', 'min', 'minimum', 'reorder', 'reorder point'],
  Cost: ['cost', 'price', 'unit cost'],
  Barcode: ['barcode', 'sku', 'upc', 'ean'],
};

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function autoMapColumns(headers: string[]): { mapping: ColumnMapping; exact: boolean } {
  const mapping = {} as ColumnMapping;
  let exact = true;
  EXPECTED_COLUMNS.forEach((column) => {
    const exactMatch = headers.find((header) => header.trim() === column);
    if (exactMatch) {
      mapping[column] = exactMatch;
      return;
    }
    exact = false;
    const aliasMatch = headers.find((header) => ALIASES[column].includes(normalizeHeader(header)));
    mapping[column] = aliasMatch ?? null;
  });
  return { mapping, exact };
}

export function missingRequired(mapping: ColumnMapping): ExpectedColumn[] {
  return REQUIRED_COLUMNS.filter((column) => !mapping[column]);
}

function cellValue(row: Record<string, unknown>, header: string | null): unknown {
  if (!header) {
    return '';
  }
  return row[header];
}

function toNumber(value: unknown): number | null {
  if (value == null || value === '') {
    return null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  const parsed = Number(String(value).replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : null;
}

function isEmptyRow(row: Record<string, unknown>): boolean {
  return Object.values(row).every((value) => String(value ?? '').trim() === '');
}

export function applyMapping(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping,
): { items: ImportRow[]; issues: ImportIssue[]; skippedEmpty: number } {
  const items: ImportRow[] = [];
  const issues: ImportIssue[] = [];
  let skippedEmpty = 0;

  rows.forEach((row, index) => {
    const excelRow = index + 2;
    if (isEmptyRow(row)) {
      skippedEmpty += 1;
      return;
    }
    const name = String(cellValue(row, mapping['Item Name']) ?? '').trim();
    const category = String(cellValue(row, mapping.Category) ?? '').trim();
    const unit = String(cellValue(row, mapping.Unit) ?? '').trim();
    const currentStock = toNumber(cellValue(row, mapping['Current Stock']));
    const parLevel = toNumber(cellValue(row, mapping['Par Level']));
    const costRaw = cellValue(row, mapping.Cost);
    const barcode = String(cellValue(row, mapping.Barcode) ?? '').trim();

    if (!name) {
      issues.push({ row: excelRow, message: 'Missing item name' });
      return;
    }
    if (!category) {
      issues.push({ row: excelRow, message: `${name}: missing category` });
      return;
    }
    if (!unit) {
      issues.push({ row: excelRow, message: `${name}: missing unit` });
      return;
    }
    if (currentStock == null || currentStock < 0) {
      issues.push({ row: excelRow, message: `${name}: invalid current stock` });
      return;
    }
    if (parLevel == null || parLevel < 0) {
      issues.push({ row: excelRow, message: `${name}: invalid par level` });
      return;
    }
    let cost: number | undefined;
    if (costRaw != null && String(costRaw).trim() !== '') {
      const parsedCost = toNumber(costRaw);
      if (parsedCost == null || parsedCost < 0) {
        issues.push({ row: excelRow, message: `${name}: invalid cost` });
        return;
      }
      cost = parsedCost;
    }

    items.push({
      name,
      category,
      unit,
      currentStock,
      parLevel,
      cost,
      barcode: barcode || undefined,
    });
  });

  return { items, issues, skippedEmpty };
}

export type ParsedWorkbook = {
  headers: string[];
  rows: Record<string, unknown>[];
  preview: Record<string, unknown>[];
  sheetName: string;
};

export function parseWorkbook(data: ArrayBuffer | Uint8Array): ParsedWorkbook {
  const workbook = XLSX.read(data, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('The workbook has no sheets.');
  }
  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, {
    header: 1,
    defval: '',
    raw: true,
  });
  if (!matrix.length) {
    throw new Error('The sheet is empty.');
  }
  const headers = (matrix[0] ?? []).map((cell) => String(cell ?? '').trim()).filter(Boolean);
  if (!headers.length) {
    throw new Error('No column headers were found in the first row.');
  }
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: true,
  });
  return {
    headers,
    rows,
    preview: rows.slice(0, 25),
    sheetName,
  };
}

async function readPickedFile(uri: string, webFile?: Blob): Promise<ArrayBuffer> {
  if (webFile) {
    return webFile.arrayBuffer();
  }
  const file = new File(uri);
  return file.arrayBuffer();
}

export async function pickExcelFile(): Promise<ParsedWorkbook | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      '*/*',
    ],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.[0]) {
    return null;
  }
  const asset = result.assets[0];
  const name = asset.name?.toLowerCase() ?? '';
  if (name && !name.endsWith('.xlsx') && !name.endsWith('.xls')) {
    throw new Error('Please choose an .xlsx file.');
  }
  const buffer = await readPickedFile(asset.uri, asset.file);
  return parseWorkbook(buffer);
}

function workbookBytes(rows: (string | number)[][]): Uint8Array {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Inventory');
  const output = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Uint8Array(output);
}

async function shareBytes(filename: string, bytes: Uint8Array) {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  file.create();
  await file.write(bytes);
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    dialogTitle: filename,
    UTI: 'org.openxmlformats.spreadsheetml.sheet',
  });
}

export async function downloadTemplate() {
  const bytes = workbookBytes([
    [...EXPECTED_COLUMNS],
    ['Hass Avocado', 'Produce', 'pcs', 24, 40, 1.2, '4011'],
    ['Whole Milk', 'Dairy', 'L', 10, 12, 1.15, '04122001'],
  ]);
  await shareBytes('inventory-template.xlsx', bytes);
}

export async function exportInventory(items: InventoryItem[]) {
  const rows: (string | number)[][] = [
    [...EXPECTED_COLUMNS],
    ...items.map((item) => [
      item.name,
      item.category,
      item.unit,
      item.currentStock,
      item.parLevel,
      item.cost ?? '',
      item.barcode ?? '',
    ]),
  ];
  await shareBytes('inventory-export.xlsx', workbookBytes(rows));
}
