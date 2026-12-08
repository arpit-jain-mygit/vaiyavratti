// Home: greeting, quotes, the kinds of seva and the way to the directory
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { Hero } from '@/components/hero';
import { Icon } from '@/components/icon';
import { ServiceTile } from '@/components/service-tile';
import { AppText } from '@/components/ui';
import { CATEGORIES } from '@/data/categories';
import { SADHUS } from '@/data/sadhus';
import { colors } from '@/theme';

const FACES = SADHUS.filter((s) => ['1', '2', '11'].includes(s.id));

export default function HomeScreen() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={styles.page} bounces={false}>
      <Hero />
      <View style={styles.section}>
        <AppText weight="semibold" accessibilityRole="header" style={styles.heading}>सेवा के क्षेत्र</AppText>
        <View style={styles.grid}>
          {CATEGORIES.map(({ key, ...tile }, order) => (
            <ServiceTile key={key} {...tile} order={order} onPress={() => router.push({ pathname: '/request', params: { category: key } })} />
          ))}
        </View>
        <Pressable
          accessibilityRole="button" accessibilityLabel="साधु और साध्वी, सूची देखें"
          onPress={() => router.navigate('/directory')} style={({ pressed }) => [styles.directory, pressed && { opacity: 0.8 }]}
        >
          <View style={styles.faces}>
            {FACES.map((s, i) => (
              <View key={s.id} style={[styles.face, i > 0 && { marginLeft: -14 }]}><Avatar name={s.name} photo={s.photo} size={42} /></View>
            ))}
          </View>
          <View style={styles.fill}>
            <AppText weight="bold">साधु और साध्वी</AppText>
            <AppText style={styles.small}>स्थान, विहार और प्रतिनिधि</AppText>
          </View>
          <Icon name="next" color={colors.gold} size={20} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { paddingBottom: 24 },
  section: { paddingHorizontal: 16, paddingTop: 20, gap: 10 },
  heading: { fontSize: 15, color: '#6b5c42' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  directory: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.goldSoft, borderRadius: 18, padding: 14 },
  faces: { flexDirection: 'row' },
  face: { borderWidth: 2, borderColor: colors.goldSoft, borderRadius: 23 },
  small: { fontSize: 13, color: colors.muted },
});
