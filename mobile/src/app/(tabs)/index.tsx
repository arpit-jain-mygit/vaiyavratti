// Home: greeting, quotes, the kinds of seva and the way to the directory
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { Avatar } from '@/components/avatar';
import { Hero } from '@/components/hero';
import { Icon } from '@/components/icon';
import { GlowingLogo } from '@/components/launch-splash';
import { IconBadge } from '@/components/rich';
import { ServiceTile } from '@/components/service-tile';
import { AppText } from '@/components/ui';
import { useLoop } from '@/components/use-loop';
import { CATEGORIES, requestPathFor } from '@/data/categories';
import { SADHUS, titleLetter } from '@/data/sadhus';
import { colors } from '@/theme';

const FACES = ['1', '2', '11'].flatMap((id) => SADHUS.filter((s) => s.id === id));

export default function HomeScreen() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={styles.page} bounces={false} showsVerticalScrollIndicator={false}>
      <Hero />
      {/* Between the green top and the tiles: the logo as "हमारा उद्देश्य" opens with it; it leads there too */}
      <Pressable accessibilityRole="link" accessibilityLabel="वैयावृत्ति — हमारा उद्देश्य" onPress={() => router.navigate('/about')} style={styles.logo}>
        <GlowingLogo size={220} />
      </Pressable>
      <View style={styles.section}>
        <AppText weight="semibold" accessibilityRole="header" style={styles.heading}>सेवा के क्षेत्र</AppText>
        <View style={styles.grid}>
          {CATEGORIES.map(({ key, ...tile }, order) => (
            <ServiceTile
              key={key} {...tile} order={order} featured={key === 'medicine'}
              onPress={() => router.navigate(requestPathFor(key))}
            />
          ))}
        </View>
        <Pressable accessibilityRole="link" accessibilityLabel="साधु-साध्वी निर्देशिका" onPress={() => router.navigate('/directory')} style={styles.directory}>
          <View style={styles.faces}>
            {FACES.map((s, i) => (
              <View key={s.id} style={[styles.face, { zIndex: 3 - i, marginLeft: i ? -10 : 0 }]}><Avatar letter={titleLetter(s)} photo={s.photo} size={34} /></View>
            ))}
          </View>
          <View style={styles.fill}>
            <AppText weight="bold">साधु-साध्वी निर्देशिका</AppText>
            <AppText style={styles.small}>विहार और दर्शन की जानकारी</AppText>
          </View>
          <Arrow />
        </Pressable>
        <Pressable accessibilityRole="link" accessibilityLabel="हमारा उद्देश्य" onPress={() => router.navigate('/about')} style={styles.directory}>
          <IconBadge name="heart" tone="gold" size={36} />
          <View style={styles.fill}>
            <AppText weight="bold">हमारा उद्देश्य</AppText>
            <AppText style={styles.small}>अभियान के बारे में जानें और साझा करें</AppText>
          </View>
          <Icon name="next" color={colors.gold} size={20} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

// Nudges forward now and then
function Arrow() {
  const progress = useLoop(4000);
  const nudge = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(progress.get(), [0, 0.125, 0.5, 0.625, 1], [0, 4, 4, 0, 0]) }] }));
  return <Animated.View style={nudge}><Icon name="next" color={colors.gold} size={20} /></Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { paddingBottom: 16 },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  heading: { fontSize: 13, letterSpacing: 0.3, color: '#7a6a4f', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  directory: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, paddingVertical: 12, paddingHorizontal: 14,
    backgroundColor: colors.white, borderWidth: 1, borderColor: '#ece6d8', borderRadius: 16,
  },
  logo: { alignItems: 'center', marginTop: 14, marginBottom: -6 },
  faces: { flexDirection: 'row' },
  face: { borderWidth: 2, borderColor: colors.white, borderRadius: 19, boxShadow: '0 0 0 1px #e3d7bd', backgroundColor: colors.white },
  small: { fontSize: 12.5, color: colors.muted },
});
