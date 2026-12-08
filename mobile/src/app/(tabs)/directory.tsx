// The sadhu and sadhvi directory, with search and filters
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { Chips } from '@/components/chips';
import { Icon } from '@/components/icon';
import { AppText, Field } from '@/components/ui';
import { SADHUS, TEMPLE, travelLabel, type Sadhu } from '@/data/sadhus';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

const KINDS = [{ key: 'all', label: 'सभी' }, { key: 'sadhu', label: 'साधु' }, { key: 'sadhvi', label: 'साध्वी' }] as const;
const TRAVEL = [{ key: 'all', label: 'सभी' }, { key: 'moving', label: 'विहार में' }, { key: 'staying', label: 'ठहराव पर' }] as const;

export default function DirectoryScreen() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<(typeof KINDS)[number]['key']>('all');
  const [travel, setTravel] = useState<(typeof TRAVEL)[number]['key']>('all');

  const found = SADHUS.filter(
    (s) =>
      (kind === 'all' || s.kind === kind) &&
      (travel === 'all' || s.travelling === (travel === 'moving')) &&
      (!query.trim() || [s.name, s.city, s.contact?.name].some((text) => text && textMatches(text, query))),
  );

  return (
    <FlatList
      data={found}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field label="खोजें" placeholder="नाम, शहर या प्रतिनिधि" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
          <Chips label="साधु या साध्वी" options={KINDS} value={kind} onChange={setKind} />
          <Chips label="विहार की स्थिति" options={TRAVEL} value={travel} onChange={setTravel} />
          <AppText accessibilityLiveRegion="polite" style={styles.small}>{found.length} परिणाम</AppText>
        </View>
      }
      ListEmptyComponent={<AppText style={styles.empty}>कोई नाम नहीं मिला। खोज या फ़िल्टर बदलकर देखें।</AppText>}
      renderItem={({ item }) => <SadhuCard sadhu={item} />}
    />
  );
}

function SadhuCard({ sadhu }: { sadhu: Sadhu }) {
  const router = useRouter();
  const place = `${sadhu.city ?? 'शहर की जाँच बाकी'} · ${travelLabel(sadhu)}`;
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={`${sadhu.name}, ${place}`}
        onPress={() => router.push({ pathname: '/sadhu/[id]', params: { id: sadhu.id } })}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <Avatar name={sadhu.name} photo={sadhu.photo} size={56} />
        <View style={styles.fill}>
          <AppText weight="bold">{sadhu.name}</AppText>
          <AppText style={styles.small}>{place}</AppText>
        </View>
      </Pressable>
      <Pressable accessibilityRole="link" accessibilityLabel={`${sadhu.name}, नक्शा खोलें`} onPress={() => void Linking.openURL(TEMPLE.mapUrl)} style={styles.map}>
        <Icon name="map" color={colors.green} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  small: { fontSize: 13, color: colors.muted },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 40 },
  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: 14, overflow: 'hidden' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  pressed: { backgroundColor: '#faf9f5' },
  map: { width: 48, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});
