// A list of requests with loading, error, empty and "load more" states
import type { ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import type { SavedRequest } from '@/api/requests';
import type { useRequestList } from '@/api/use-request-list';
import { categoryTitle } from '@/data/categories';
import { stageOf } from '@/data/status';
import { colors } from '@/theme';
import { AppText, Button, Notice } from './ui';

interface Props {
  list: ReturnType<typeof useRequestList>;
  // The requests to show, when the screen filters the list
  visible?: SavedRequest[];
  header?: ReactElement;
  empty: ReactElement;
  renderItem: (request: SavedRequest) => ReactElement;
}

export function RequestList({ list, visible, header, empty, renderItem }: Props) {
  if (list.items === null && !list.failed) {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  return (
    <FlatList
      data={visible ?? list.items ?? []}
      keyExtractor={(r) => `${r.created_at}#${r.id}`}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={list.busy === 'refresh'} onRefresh={list.refresh} tintColor={colors.green} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          {list.failed ? (
            <>
              <Notice tone="error">अनुरोध लोड नहीं हो सके। इंटरनेट देखकर फिर कोशिश करें।</Notice>
              <Button label="फिर कोशिश करें" kind="outline" onPress={list.refresh} busy={list.busy === 'refresh'} />
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={list.failed ? undefined : empty}
      ListFooterComponent={
        list.hasMore && !list.failed ? <Button label="और अनुरोध देखें" kind="outline" busy={list.busy === 'more'} onPress={list.loadMore} /> : undefined
      }
      renderItem={({ item }) => renderItem(item)}
    />
  );
}

// The lines every request card starts with
export function RequestSummary({ request }: { request: SavedRequest }) {
  const stage = stageOf(request.status);
  return (
    <>
      <View style={styles.top}>
        <AppText weight="semibold" style={styles.small}>{request.id}</AppText>
        <View style={[styles.chip, { backgroundColor: stage.bg }]}>
          <AppText weight="bold" style={{ color: stage.fg, fontSize: 12 }}>{stage.label}</AppText>
        </View>
      </View>
      <AppText weight="bold" style={styles.sadhu}>{request.sadhu}</AppText>
      <AppText>{request.med}</AppText>
      <AppText style={styles.small}>{categoryTitle(request.category)} · {request.sent}</AppText>
    </>
  );
}

export const cardStyle = { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 3 } as const;

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  small: { fontSize: 13, color: colors.muted },
  sadhu: { fontSize: 16 },
});
