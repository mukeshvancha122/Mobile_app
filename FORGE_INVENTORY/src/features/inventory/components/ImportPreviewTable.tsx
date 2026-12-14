import React, { memo, useCallback } from 'react';
import { FlatList, ListRenderItem, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme';

type Props = {
  headers: string[];
  rows: Record<string, unknown>[];
};

const ROW_HEIGHT = 44;

function keyExtractor(_: Record<string, unknown>, index: number) {
  return String(index);
}

function getItemLayout(_: ArrayLike<Record<string, unknown>> | null | undefined, index: number) {
  return { length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index };
}

function ImportPreviewTableComponent({ headers, rows }: Props) {
  const renderItem = useCallback<ListRenderItem<Record<string, unknown>>>(
    ({ item }) => (
      <View style={styles.row}>
        {headers.map((header) => (
          <Text key={header} style={styles.cell} numberOfLines={1}>
            {String(item[header] ?? '')}
          </Text>
        ))}
      </View>
    ),
    [headers],
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroller}>
      <View>
        <View style={[styles.row, styles.headerRow]}>
          {headers.map((header) => (
            <Text key={header} style={styles.headerCell} numberOfLines={1}>
              {header}
            </Text>
          ))}
        </View>
        <FlatList
          data={rows}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          windowSize={5}
          initialNumToRender={12}
          removeClippedSubviews
          scrollEnabled={rows.length > 8}
          style={styles.list}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  list: {
    maxHeight: 280,
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    backgroundColor: colors.backgroundSecondary,
  },
  cell: {
    width: 120,
    paddingHorizontal: spacing.sm,
    ...typography.caption,
    color: colors.text,
  },
  headerCell: {
    width: 120,
    paddingHorizontal: spacing.sm,
    ...typography.micro,
    color: colors.textSecondary,
  },
});

export const ImportPreviewTable = memo(ImportPreviewTableComponent);
