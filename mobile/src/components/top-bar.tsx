// The bar at the top, in the home screen's green gradient with a faint mandala. Main pages show only a title.
// Inner pages show a way back on the left and the title on the right.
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
        {title ? <AppText weight="bold" accessibilityRole="header" style={[styles.title, { fontSize: back ? 16 : 18 }]}>{title}</AppText> : null}
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  under: { backgroundColor: colors.cream },
  bar: {
    paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20, overflow: 'hidden', backgroundColor: colors.green,
  },
  mandala: { right: -36, top: -50, width: 150, height: 150, opacity: 0.22 },
  back: { paddingVertical: 2, paddingHorizontal: 10, marginLeft: -6, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.12)' },
  backText: { color: colors.white, fontSize: 14 },
  title: { color: colors.white },
});
