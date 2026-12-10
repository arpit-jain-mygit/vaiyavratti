// When the app opens: the whole logo on white for a second, then it fades away.
// A close button lets anyone skip it at once.
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { AppText } from './ui';

export const SPLASH_MS = 1000;

export function LaunchSplash({ onDone }: { onDone: () => void }) {
  const { top } = useSafeAreaInsets();
  useEffect(() => {
    const timer = setTimeout(onDone, SPLASH_MS);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(300)} style={styles.splash} accessibilityViewIsModal>
      <Pressable
        accessibilityRole="button" accessibilityLabel="बंद करें" hitSlop={8} onPress={onDone}
        style={[styles.close, { top: top + 12 }]}
      >
        <AppText weight="bold" style={styles.closeText}>✕</AppText>
      </Pressable>
      <View style={styles.middle}>
        <Image
          source={require('@/assets/logo-full.png')} style={styles.logo} contentFit="contain"
          accessibilityLabel="वैयावृत्ति — अहिंसा संस्कार साधु सेवा समिति"
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  splash: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.white, zIndex: 10 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { width: '100%', maxWidth: 320, aspectRatio: 895 / 918 },
  close: {
    position: 'absolute', right: 16, zIndex: 1, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(45,90,61,0.08)',
  },
  closeText: { fontSize: 18, color: colors.muted },
});
