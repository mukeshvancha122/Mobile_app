import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Download, FileUp, ShieldAlert, Upload } from 'lucide-react-native';
import { Button, EmptyState, Screen, useToast } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import {
  applyMapping,
  autoMapColumns,
  ColumnMapping,
  downloadTemplate,
  EXPECTED_COLUMNS,
  ExpectedColumn,
  missingRequired,
  ParsedWorkbook,
  pickExcelFile,
} from '../../../utils/excel';
import { ColumnMappingCard } from '../components/ColumnMappingCard';
import { ImportPreviewTable } from '../components/ImportPreviewTable';
import { useRole } from '../../../hooks/useRole';
import { useInventory } from '../hooks/InventoryContext';
import { InventoryStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<InventoryStackParamList, 'ExcelImport'>;

export function ExcelImportScreen({ navigation }: Props) {
  const { importRows } = useInventory();
  const { canManageInventory } = useRole();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [parsed, setParsed] = useState<ParsedWorkbook | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [needsMapping, setNeedsMapping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDownload = useCallback(async () => {
    setDownloading(true);
    setError(null);
    try {
      await downloadTemplate();
      showToast('Template ready');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not download the template';
      setError(message);
      showToast(message, 'error');
    } finally {
      setDownloading(false);
    }
  }, [showToast]);

  const onUpload = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const workbook = await pickExcelFile();
      if (!workbook) {
        return;
      }
      const detected = autoMapColumns(workbook.headers);
      const missing = missingRequired(detected.mapping);
      setParsed(workbook);
      setMapping(detected.mapping);
      setNeedsMapping(!detected.exact || missing.length > 0);
      if (missing.length && detected.exact) {
        setError(`Missing columns: ${missing.join(', ')}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not read that file';
      setParsed(null);
      setError(message);
      showToast(message, 'error');
    } finally {
      setBusy(false);
    }
  }, [showToast]);

  const onMap = useCallback((column: ExpectedColumn, header: string | null) => {
    setMapping((prev) => (prev ? { ...prev, [column]: header } : prev));
  }, []);

  const preview = useMemo(() => {
    if (!parsed || !mapping) {
      return null;
    }
    return applyMapping(parsed.rows, mapping);
  }, [mapping, parsed]);

  const onImport = useCallback(async () => {
    if (!parsed || !mapping) {
      return;
    }
    const missing = missingRequired(mapping);
    if (missing.length) {
      setError(`Missing columns: ${missing.join(', ')}`);
      showToast('Map the required columns first', 'error');
      return;
    }
    const result = applyMapping(parsed.rows, mapping);
    if (!result.items.length) {
      setError('No valid rows to import. Check empty rows and required fields.');
      showToast('Nothing to import', 'error');
      return;
    }
    setBusy(true);
    try {
      const summary = await importRows(result.items);
      const extras = [
        result.issues.length ? `${result.issues.length} skipped` : null,
        result.skippedEmpty ? `${result.skippedEmpty} empty` : null,
      ]
        .filter(Boolean)
        .join(' · ');
      showToast(
        `Imported ${summary.created} new, ${summary.updated} updated${extras ? ` · ${extras}` : ''}`,
      );
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  }, [importRows, mapping, navigation, parsed, showToast]);

  if (!canManageInventory) {
    return (
      <Screen>
        <EmptyState
          icon={<ShieldAlert size={28} color={colors.textSecondary} />}
          title="Owners only"
          message="Excel import is limited to owners."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Import from Excel</Text>
        <Text style={styles.copy}>
          Use the template columns: {EXPECTED_COLUMNS.join(' · ')}
        </Text>
        <Button
          label="Download Template"
          variant="secondary"
          onPress={onDownload}
          loading={downloading}
          icon={<Download size={18} color={colors.text} />}
        />
        <Button
          label="Upload Excel"
          onPress={onUpload}
          icon={<Upload size={18} color={colors.white} />}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {parsed ? (
          <View style={styles.preview}>
            <View style={styles.previewHeader}>
              <FileUp size={18} color={colors.accent} />
              <Text style={styles.previewTitle}>Preview · {parsed.sheetName}</Text>
            </View>
            <ImportPreviewTable headers={parsed.headers} rows={parsed.preview} />
            {needsMapping && mapping ? (
              <ColumnMappingCard headers={parsed.headers} mapping={mapping} onChange={onMap} />
            ) : null}
            {preview ? (
              <Text style={styles.summary}>
                {preview.items.length} ready
                {preview.issues.length ? ` · ${preview.issues.length} issues` : ''}
                {preview.skippedEmpty ? ` · ${preview.skippedEmpty} empty rows` : ''}
              </Text>
            ) : null}
            {preview?.issues.slice(0, 6).map((issue) => (
              <Text key={`${issue.row}-${issue.message}`} style={styles.issue}>
                Row {issue.row}: {issue.message}
              </Text>
            ))}
            <Button label="Import" onPress={onImport} loading={busy} icon={<FileUp size={18} color={colors.white} />} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
  error: {
    ...typography.caption,
    color: colors.error,
  },
  preview: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  previewTitle: {
    ...typography.heading,
    color: colors.text,
  },
  summary: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  issue: {
    ...typography.caption,
    color: colors.warning,
  },
});
