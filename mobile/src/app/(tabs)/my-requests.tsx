// The requests this person submitted, newest first, with their real status
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { listRequests, type SavedRequest } from '@/api/requests';
import { AppText, Button, Notice } from '@/components/ui';
import { stageOf } from '@/data/status';
import { colors } from '@/theme';

export default function MyRequestsScreen() {
  const router = useRouter();
  // null until the first answer
  const [items, setItems] = useState<SavedRequest[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState<'refresh' | 'more' | null>(null);
  const [failed, setFailed] = useState(false);
  // Only the newest call may change the list, so a slow older answer cannot overwrite it
  const latest = useRef(0);

  const load = useCallback(async (cursor: string | null) => {
    const call = ++latest.current;
    try {
      const page = await listRequests(cursor);
      if (call !== latest.current) return;
      setItems((old) => (cursor ? [...(old ?? []), ...page.items] : page.items));
      setNextCursor(page.nextCursor);
      setFailed(false);
    } catch {
      if (call !== latest.current) return;
      setFailed(true);
    }
    setBusy(null);
  }, []);

  // Reload each time the tab opens, so a new request or a changed status shows
  useFocusEffect(
    useCallback(() => {
      void load(null);
    }, [load]),
  );

  const start = (kind: 'refresh' | 'more') => {
    setBusy(kind);
    void load(kind === 'more' ? nextCursor : null);
  };

  if (items === null && !failed) {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }

  return (
    <FlatList
      data={items ?? []}
      keyExtractor={(r) => `${r.created_at}#${r.id}`}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={busy === 'refresh'} onRefresh={() => start('refresh')} tintColor={colors.green} />}
      ListHeaderComponent={
        failed ? (
          <View style={styles.failed}>
            <Notice tone="error">अनुरोध लोड नहीं हो सके। इंटरनेट देखकर फिर कोशिश करें।</Notice>
            <Button label="फिर कोशिश करें" kind="outline" onPress={() => start('refresh')} busy={busy === 'refresh'} />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        failed ? undefined : (
          <View style={styles.empty}>
            <AppText weight="bold" style={styles.sadhu}>अभी कोई अनुरोध नहीं है</AppText>
            <AppText style={styles.emptyText}>जब आप औषधि का अनुरोध करेंगे, वह यहाँ दिखेगा।</AppText>
            <Button label="नया अनुरोध करें" onPress={() => router.push('/request-medicine')} />
          </View>
        )
      }
      ListFooterComponent={
        nextCursor && !failed ? <Button label="और अनुरोध देखें" kind="outline" busy={busy === 'more'} onPress={() => start('more')} /> : undefined
      }
      renderItem={({ item }) => {
        const stage = stageOf(item.status);
        return (
          <Pressable
            accessibilityRole="button" accessibilityLabel={`${item.sadhu}, ${item.med}, ${stage.label}`}
            onPress={() => router.push({ pathname: '/requests/[id]', params: { id: item.id } })}
            style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#faf9f5' }]}
          >
            <View style={styles.cardTop}>
              <AppText weight="semibold" style={styles.small}>{item.id}</AppText>
              <View style={[styles.chip, { backgroundColor: stage.bg }]}>
                <AppText weight="bold" style={{ color: stage.fg, fontSize: 12 }}>{stage.label}</AppText>
              </View>
            </View>
            <AppText weight="bold" style={styles.sadhu}>{item.sadhu}</AppText>
            <AppText>{item.med}</AppText>
            <AppText style={styles.small}>{item.sent}</AppText>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  list: { padding: 16, gap: 10 },
  failed: { gap: 10 },
  empty: { paddingVertical: 48, gap: 12, alignItems: 'center' },
  emptyText: { color: colors.muted, textAlign: 'center' },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 3 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  small: { fontSize: 13, color: colors.muted },
  sadhu: { fontSize: 16 },
});
