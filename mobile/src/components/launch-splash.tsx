// The whole logo on white for a moment, then it fades away. A close button lets anyone skip it at once.
// Used when the app opens (one second), and as an animated opening for "हमारा उद्देश्य" (two seconds):
// there the logo grows in with a breathing gold glow and a slowly turning mandala behind it.
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Mandala } from './rich';
import { AppText } from './ui';
import { useLoop } from './use-loop';

export const SPLASH_MS = 1000;
export const INTRO_MS = 2000;

interface Props {
  onDone: () => void;
  ms?: number;
  // Grow the logo in, with a glow and a mandala behind it
  animated?: boolean;
  // Inside a page, under its top bar, so no room is left for the phone's status bar
  inPage?: boolean;
}

export function LaunchSplash({ onDone, ms = SPLASH_MS, animated = false, inPage = false }: Props) {
  const { top } = useSafeAreaInsets();
  useEffect(() => {
    const timer = setTimeout(onDone, ms);
    return () => clearTimeout(timer);
  }, [onDone, ms]);
  const logo = (
    <Image
      source={require('@/assets/logo-full.png')} style={styles.logo} contentFit="contain"
      accessibilityLabel="वैयावृत्ति — अहिंसा संस्कार साधु सेवा समिति"
    />
  );
  return (
    <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(300)} style={styles.splash} accessibilityViewIsModal>
      <Pressable
        accessibilityRole="button" accessibilityLabel="बंद करें" hitSlop={8} onPress={onDone}
        style={[styles.close, { top: (inPage ? 0 : top) + 12 }]}
      >
        <AppText weight="bold" style={styles.closeText}>✕</AppText>
      </Pressable>
      <View style={styles.middle}>{animated ? <Animated.View entering={ZoomIn.duration(800)} style={styles.stage}><Halo />{logo}</Animated.View> : logo}</View>
    </Animated.View>
  );
}

function Halo() {
  const turn = useLoop(20_000);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const glow = useLoop(1000, { backAndForth: true });
  const breathe = useAnimatedStyle(() => ({ opacity: 0.75 - glow.get() * 0.35, transform: [{ scale: 0.95 + glow.get() * 0.1 }] }));
  return (
    <>
      <Animated.View style={[styles.glow, breathe]} aria-hidden />
      <Animated.View style={[styles.mandala, spin]} aria-hidden><Mandala color={colors.gold} style={StyleSheet.absoluteFill} /></Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  splash: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.white, zIndex: 10 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  stage: { width: '100%', maxWidth: 320, alignItems: 'center', justifyContent: 'center' },
  logo: { width: '100%', maxWidth: 320, aspectRatio: 895 / 918 },
  glow: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: colors.goldSoft, boxShadow: '0 0 60px rgba(244,215,154,0.9)' },
  mandala: { position: 'absolute', width: 340, height: 340, opacity: 0.25 },
  close: {
    position: 'absolute', right: 16, zIndex: 1, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(45,90,61,0.08)',
  },
  closeText: { fontSize: 18, color: colors.muted },
});
