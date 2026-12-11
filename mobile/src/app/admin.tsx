// The admin home: a tile for each admin page with its count, this week against last week, and the activity timeline.
// What shows depends on the role; the server checks the role again for every list.
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { getActivity, getOverview, type Activity, type Overview } from '@/api/admin';
import { ApiError } from '@/api/client';
import { Icon, type IconName } from '@/components/icon';
import { Card, IconBadge, Reveal, SectionTitle } from '@/components/rich';
import { AppText, Button, Notice } from '@/components/ui';
import { describeActivity, isAdmin, ROLE_NAMES, whenText } from '@/data/admin';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | { overview: Overview; items: Activity[]; next: string | null };

const NOT_ALLOWED = 'यह पेज केवल एडमिन के लिए है।';

export default function AdminScreen() {
  const { info } = useSession();
  if (info && !isAdmin(info.role)) return <View style={styles.page}><Notice tone="error">{NOT_ALLOWED}</Notice></View>;
  return <AdminHome />;
}

function AdminHome() {
  const [state, setState] = useState<State>('loading');
  const [more, setMore] = useState<'idle' | 'busy' | 'failed'>('idle');

  const load = useCallback(async () => {
    try {
      const [overview, page] = await Promise.all([getOverview(), getActivity()]);
      setState({ overview, items: page.items, next: page.nextCursor });
    } catch (err) {
      setState(err instanceof ApiError && err.status === 403 ? 'refused' : 'failed');
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function loadMore() {
    if (typeof state !== 'object' || !state.next || more === 'busy') return;
    setMore('busy');
    try {
      const page = await getActivity(state.next);
      setState({ ...state, items: [...state.items, ...page.items], next: page.nextCursor });
      setMore('idle');
    } catch {
      setMore('failed');
    }
  }

  if (state === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state === 'refused') return <View style={styles.page}><Notice tone="error">{NOT_ALLOWED}</Notice></View>;
  if (state === 'failed') {
    return (
      <View style={styles.page}>
        <Notice tone="error">जानकारी लोड नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState('loading'); void load(); }} />
      </View>
    );
  }

  const { overview, items, next } = state;
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={items}
      keyExtractor={(a, i) => `${a.at}-${i}`}
      contentContainerStyle={styles.page}
      ListHeaderComponent={<Header overview={overview} />}
      ListEmptyComponent={<AppText style={styles.muted}>अभी कोई गतिविधि नहीं है।</AppText>}
      renderItem={({ item, index }) => <ActivityRow activity={item} order={index} />}
      ListFooterComponent={
        next ? (
          <View style={styles.footer}>
            {more === 'failed' ? <Notice tone="error">और गतिविधि लोड नहीं हो सकी।</Notice> : null}
            <Button label="और देखें" kind="outline" busy={more === 'busy'} onPress={() => void loadMore()} />
          </View>
        ) : undefined
      }
    />
  );
}

function Header({ overview }: { overview: Overview }) {
  const { counts } = overview;
  const tiles: TileProps[] = [];
  if (counts.requests) {
    const waiting = counts.requests.byStatus.review ?? 0;
    tiles.push({ icon: 'leaf', title: 'औषधि अनुरोध', to: '/aushadhi', big: waiting, note: 'जाँच बाकी', week: counts.requests });
  }
  if (counts.suggestions) {
    const fresh = counts.suggestions.byStatus.new ?? 0;
    tiles.push({ icon: 'message', title: 'आए हुए सुझाव', to: '/all-suggestions', big: fresh, note: 'नए', week: counts.suggestions });
  }
  if (counts.people) {
    tiles.push({ icon: 'people', title: 'जुड़े हुए लोग', to: '/volunteers', big: counts.people.total, note: 'कुल', week: counts.people });
  }
  return (
    <View style={styles.header}>
      <AppText style={styles.muted}>{ROLE_NAMES[overview.role]}</AppText>
      {tiles.map((tile, i) => <Tile key={tile.title} {...tile} order={i} />)}
      <SectionTitle>सूचियाँ बदलें</SectionTitle>
      <Card style={styles.lists}>
        {LISTS.filter((l) => l.roles.includes(overview.role)).map((l) => <ListLink key={l.title} {...l} />)}
      </Card>
      <SectionTitle>हाल की गतिविधि</SectionTitle>
    </View>
  );
}

// The lists admins keep, and which role may change each. The server checks the role again on saving.
const LISTS: { icon: IconName; title: string; note: string; to: Href; roles: string[] }[] = [
  { icon: 'leaf', title: 'दवाओं की सूची', note: 'दवाएँ, मात्राएँ और पहुँचाने का स्थान', to: '/edit-medicines', roles: ['platform_admin', 'aushadhi_admin'] },
  { icon: 'people', title: 'साधु सूची', note: 'नाम, शहर, विहार और संपर्क', to: '/edit-sadhus', roles: ['platform_admin'] },
  { icon: 'heart', title: 'सेवा के नाम', note: 'होम पेज की चार सेवाएँ', to: '/edit-categories', roles: ['platform_admin'] },
  { icon: 'book', title: 'सुविचार', note: 'होम पेज के हरे हिस्से में', to: '/edit-quotes', roles: ['platform_admin'] },
];

function ListLink({ icon, title, note, to }: { icon: IconName; title: string; note: string; to: Href }) {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={title} onPress={() => router.navigate(to)} style={({ pressed }) => [styles.listLink, pressed && styles.pressed]}>
      <IconBadge name={icon} tone="gold" size={32} />
      <View style={styles.fill}>
        <AppText weight="semibold" style={styles.rowTitle}>{title}</AppText>
        <AppText style={styles.small}>{note}</AppText>
      </View>
      <Icon name="next" color={colors.muted} size={18} />
    </Pressable>
  );
}

interface TileProps {
  icon: IconName;
  title: string;
  to: Href;
  // The number that needs attention, and what it counts
  big: number;
  note: string;
  week: { thisWeek: number; lastWeek: number };
  order?: number;
}

function Tile({ icon, title, to, big, note, week, order = 0 }: TileProps) {
  const router = useRouter();
  return (
    <Reveal order={order}>
      <Pressable
        accessibilityRole="link" accessibilityLabel={`${title}: ${big} ${note}`}
        onPress={() => router.navigate(to)} style={({ pressed }) => [pressed && styles.pressed]}
      >
        <Card style={styles.tile}>
          <IconBadge name={icon} />
          <View style={styles.fill}>
            <AppText weight="bold" style={styles.tileTitle}>{title}</AppText>
            <AppText style={styles.muted}>इस हफ़्ते {week.thisWeek} · पिछले हफ़्ते {week.lastWeek}</AppText>
          </View>
          <View style={styles.count}>
            <AppText weight="bold" style={styles.countNumber}>{big}</AppText>
            <AppText style={styles.countNote}>{note}</AppText>
          </View>
          <Icon name="next" color={colors.muted} size={18} />
        </Card>
      </Pressable>
    </Reveal>
  );
}

function ActivityRow({ activity, order }: { activity: Activity; order: number }) {
  const line = describeActivity(activity);
  return (
    <Reveal order={order}>
      <View style={styles.row}>
        <IconBadge name={line.icon} tone={line.tone} size={32} />
        <View style={styles.fill}>
          <AppText weight="semibold" style={styles.rowTitle}>{line.title}</AppText>
          {line.detail ? <AppText numberOfLines={2} style={styles.rowDetail}>{line.detail}</AppText> : null}
          <AppText style={styles.small}>
            {whenText(activity.at)}{activity.actor ? ` · ${activity.actor}` : ''}
          </AppText>
        </View>
      </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  page: { padding: 16, gap: 10 },
  header: { gap: 10 },
  fill: { flex: 1, gap: 2 },
  muted: { fontSize: 13, color: colors.muted },
  small: { fontSize: 12, color: colors.muted },
  pressed: { opacity: 0.85 },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tileTitle: { fontSize: 16, color: colors.text },
  count: { alignItems: 'center', minWidth: 44 },
  countNumber: { fontSize: 22, color: colors.green },
  countNote: { fontSize: 11, color: colors.muted },
  row: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.cardLine },
  rowTitle: { fontSize: 14, color: colors.text },
  rowDetail: { fontSize: 13, color: colors.muted },
  footer: { gap: 8, marginTop: 6 },
  lists: { paddingVertical: 4 },
  listLink: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
});
