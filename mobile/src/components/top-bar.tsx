// The bar at the top, in the home screen's green gradient with a faint mandala. Main pages show only a title.
// Inner pages show a way back on the left and the title on the right.
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Mandala } from './rich';
import { AppText } from './ui';

interface Props {
  title?: string;
  back?: { label: string; to: Href };
  // Shown on the right in place of a title
  children?: ReactNode;
}

export function TopBar({ title, back, children }: Props) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    // The page colour fills the corners the curve leaves open
    <View style={styles.under}>
      <LinearGradient
        colors={[colors.greenLight, colors.green, colors.greenDeep]} locations={[0, 0.55, 1]}
        start={{ x: 0.9, y: 0 }} end={{ x: 0.1, y: 1 }} style={[styles.bar, { paddingTop: top + 14 }]}
      >
        <Mandala color={colors.goldLight} style={styles.mandala} />
        {back ? (
          <Pressable accessibilityRole="link" hitSlop={12} onPress={() => router.navigate(back.to)} style={styles.back}>
            <AppText weight="semibold" style={styles.backText}>← {back.label}</AppText>
          </Pressable>
        ) : null}
        {/* The app's logo beside the title, on every page */}
        <View style={styles.side}>
          <View style={styles.logoDisc}>
            <Image source={require('@/assets/logo.png')} style={styles.logo} accessibilityIgnoresInvertColors aria-hidden />
          </View>
          {title ? <AppText weight="bold" accessibilityRole="header" style={[styles.title, { fontSize: back ? 16 : 18 }]}>{title}</AppText> : null}
          {children}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  under: { backgroundColor: colors.white },
  bar: {
    paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20, overflow: 'hidden', backgroundColor: colors.green,
  },
  mandala: { right: -36, top: -50, width: 150, height: 150, opacity: 0.22 },
  back: { paddingVertical: 2, paddingHorizontal: 10, marginLeft: -6, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.12)' },
  backText: { color: colors.white, fontSize: 14 },
  title: { color: colors.white, flexShrink: 1 },
  side: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  logoDisc: {
    width: 32, height: 32, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.white,
    borderWidth: 1.5, borderColor: colors.goldLight, boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
  },
  logo: { width: '100%', height: '100%' },
});
