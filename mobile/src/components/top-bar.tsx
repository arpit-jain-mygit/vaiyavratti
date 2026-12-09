// The green bar at the top. Main pages show only a title. Inner pages show a way back on the left and the title on the right.
import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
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
    <View style={[styles.bar, { paddingTop: top + 14 }]}>
      {back ? (
        <Pressable accessibilityRole="link" hitSlop={12} onPress={() => router.navigate(back.to)}>
          <AppText weight="semibold" style={styles.back}>← {back.label}</AppText>
        </Pressable>
      ) : null}
      {title ? <AppText weight="bold" accessibilityRole="header" style={[styles.title, { fontSize: back ? 16 : 18 }]}>{title}</AppText> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.green, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { color: colors.white, fontSize: 15 },
  title: { color: colors.white },
});
