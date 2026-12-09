// A list of requests with loading, error, empty and "load more" states
import type { ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import type { SavedRequest } from '@/api/requests';
import type { useRequestList } from '@/api/use-request-list';
import { stageOf } from '@/data/status';
import { colors } from '@/theme';
import { CopyButton } from './copy-button';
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
  const loading = list.items === null && !list.failed;
  return (
    <View style={styles.fill}>
      <FlatList
        data={visible ?? list.items ?? []}
        keyExtractor={(r) => `${r.created_at}#${r.id}`}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={list.busy === 'refresh'} onRefresh={list.refresh} tintColor={colors.green} />}
        ListHeaderComponent={
          header || list.failed ? (
            <View style={styles.header}>
              {header}
              {list.failed ? (
                <>
                  <Notice tone="error">अनुरोध लोड नहीं हो सके। इंटरनेट देखकर फिर कोशिश करें।</Notice>
                  <Button label="फिर कोशिश करें" kind="small" onPress={list.refresh} busy={list.busy === 'refresh'} />
                </>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={loading ? <Placeholders /> : list.failed ? undefined : empty}
        renderItem={({ item }) => renderItem(item)}
      />
      {list.hasMore && !list.failed ? (
        <View style={styles.more}><Button label="और अनुरोध देखें" kind="small" busy={list.busy === 'more'} onPress={list.loadMore} /></View>
      ) : null}
    </View>
  );
}

// Grey cards while the first answer is on its way
function Placeholders() {
  return (
    <View style={styles.header} accessible accessibilityLabel="लोड हो रहा है">
      {[1, 2, 3].map((n) => <View key={n} style={styles.placeholder} />)}
    </View>
  );
}

// The lines every request card starts with
export function RequestSummary({ request, canCopy = false }: { request: SavedRequest; canCopy?: boolean }) {
  const stage = stageOf(request.status);
  return (
    <>
      <View style={styles.top}>
        <View style={styles.id}>
          <AppText weight="semibold" style={smallText}>{request.id}</AppText>
          {canCopy ? <CopyButton small text={request.id} label="आईडी कॉपी करें" /> : null}
        </View>
        <View style={[styles.chip, { backgroundColor: stage.bg }]}>
          <AppText weight="bold" style={{ color: stage.fg, fontSize: 12 }}>{stage.label}</AppText>
        </View>
      </View>
      <AppText weight="bold" style={styles.sadhu}>{request.sadhu}</AppText>
      <AppText style={styles.med}>{request.med}</AppText>
    </>
  );
}

export const cardStyle = {
  borderWidth: 1, borderColor: colors.line, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: colors.white,
} as const;
export const smallText = { fontSize: 12, color: colors.muted } as const;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  header: { gap: 10 },
  more: { paddingTop: 10, paddingBottom: 6 },
  placeholder: { height: 96, borderRadius: 14, backgroundColor: '#f1efe9' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  sadhu: { fontSize: 16, marginTop: 6 },
  med: { fontSize: 14, marginTop: 2 },
});
