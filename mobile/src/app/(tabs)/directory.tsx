// The sadhu and sadhvi directory, with search and filters
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { card, EmptyState, Reveal } from '@/components/rich';
import { Select } from '@/components/select';
import { AppText, Field } from '@/components/ui';
import { TEMPLE, useSadhus, titleLetter, travelLabel, UNCONFIRMED, type Sadhu } from '@/data/sadhus';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

const KINDS = [{ key: 'sadhu', label: 'साधु' }, { key: 'sadhvi', label: 'साध्वी' }] as const;
const citiesOf = (list: Sadhu[]) => [
  { key: 'all', label: 'सभी शहर' },
  ...[...new Set(list.flatMap((s) => s.city ?? []))].sort((a, b) => a.localeCompare(b, 'hi')).map((city) => ({ key: city, label: city })),
];
const TRAVEL = [{ key: 'all', label: 'सभी स्थिति' }, { key: 'moving', label: 'विहार में' }, { key: 'staying', label: 'ठहराव पर' }] as const;

export default function DirectoryScreen() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Sadhu['kind']>('sadhu');
  const [city, setCity] = useState('all');
  const [travel, setTravel] = useState<(typeof TRAVEL)[number]['key']>('all');
  const all = useSadhus();
  const CITIES = useMemo(() => citiesOf(all), [all]);

  const found = all.filter(
    (s) =>
      s.kind === kind &&
      (city === 'all' || s.city === city) &&
      (travel === 'all' || s.travelling === (travel === 'moving')) &&
      (!query.trim() || [s.name, s.city, s.contact?.name].some((text) => text && textMatches(text, query))),
  );

  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={found}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field
            label="साधु खोजें" hideLabel placeholder="नाम, शहर या प्रतिनिधि से खोजें (हिंदी या English)" style={styles.search}
            value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search"
          />
          <View style={styles.filters}>
            <Select label="साधु या साध्वी" options={KINDS} value={kind} onChange={setKind} />
            <Select label="शहर" options={CITIES} value={city} onChange={setCity} />
            <Select label="स्थिति" options={TRAVEL} value={travel} onChange={setTravel} />
          </View>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="search" title="कोई नाम नहीं मिला। खोज या फ़िल्टर बदलकर देखें।" />}
      renderItem={({ item, index }) => <Reveal order={index}><SadhuCard sadhu={item} /></Reveal>}
    />
  );
}

function SadhuCard({ sadhu }: { sadhu: Sadhu }) {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="link" onPress={() => router.navigate({ pathname: '/sadhu/[id]', params: { id: sadhu.id } })}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.ring}><Avatar letter={titleLetter(sadhu)} photo={sadhu.photo} size={52} /></View>
        <View style={styles.fill}>
          <AppText weight="bold">{sadhu.name}</AppText>
          <View style={styles.meta}>
            <View style={[styles.status, { backgroundColor: sadhu.travelling ? colors.goldSoft : colors.greenSoft }]}>
              <AppText weight="semibold" style={{ fontSize: 11.5, color: sadhu.travelling ? colors.gold : colors.green }}>{travelLabel(sadhu)}</AppText>
            </View>
            <AppText style={styles.small}>{sadhu.city ?? UNCONFIRMED}</AppText>
          </View>
          {sadhu.contact ? <AppText style={styles.small}>प्रतिनिधि: {sadhu.contact.name}</AppText> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="link" accessibilityLabel="DJCHC मंदिर का नक्शा खोलें" hitSlop={8}
        onPress={() => void Linking.openURL(TEMPLE.mapUrl)} style={styles.map}
      >
        <View style={styles.mapIcon}><Icon name="map" color={colors.green} size={18} /></View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  search: { paddingHorizontal: 14 },
  filters: { flexDirection: 'row', gap: 8 },
  small: { fontSize: 13, color: colors.muted },
  card: { ...card, flexDirection: 'row', paddingVertical: 0, paddingHorizontal: 0 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  pressed: { opacity: 0.8 },
  ring: { padding: 2, borderRadius: 30, borderWidth: 2, borderColor: colors.goldLight },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3, marginBottom: 2 },
  status: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 1 },
  map: { alignSelf: 'flex-start', paddingTop: 12, paddingRight: 12, paddingLeft: 4 },
  mapIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
});
