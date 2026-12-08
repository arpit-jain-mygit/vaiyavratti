// Top of the home screen: a slowly turning mandala, the name, and a quote that changes
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { QUOTES } from '@/data/quotes';
import { colors } from '@/theme';
import { AppText } from './ui';

const QUOTE_MS = 5000;

function Mandala() {
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (!reduced) turn.set(withRepeat(withTiming(360, { duration: 120_000, easing: Easing.linear }), -1));
  }, [reduced, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  return (
    <Animated.View style={[styles.mandala, spin]} aria-hidden>
      <Svg width="100%" height="100%" viewBox="-100 -100 200 200" fill="none" stroke={colors.goldLight} strokeWidth={0.9}>
        {[96, 78, 30, 14].map((r) => <Circle key={r} r={r} />)}
        {Array.from({ length: 12 }, (_, i) => <Ellipse key={i} rx={12} ry={34} cy={-50} transform={`rotate(${i * 30})`} />)}
        {Array.from({ length: 8 }, (_, i) => <Path key={i} d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform={`rotate(${i * 45})`} />)}
      </Svg>
    </Animated.View>
  );
}

function Quotes() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % QUOTES.length), QUOTE_MS);
    return () => clearInterval(timer);
  }, [reduced]);
  const quote = QUOTES[index];
  return (
    <View style={styles.quote}>
      <Animated.View key={index} entering={FadeIn.duration(700)}>
        <AppText weight="display" style={styles.quoteMain}>{quote.text}</AppText>
        <AppText style={styles.quoteMeaning}>{quote.meaning}</AppText>
      </Animated.View>
    </View>
  );
}

export function Hero() {
  const { top } = useSafeAreaInsets();
  return (
    <LinearGradient colors={['#3f7552', colors.green, '#1f4230']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={[styles.hero, { paddingTop: top + 26 }]}>
      <Mandala />
      <Animated.View entering={FadeInDown.duration(600)}>
        <AppText weight="semibold" style={styles.greeting}>जय जिनेन्द्र</AppText>
        <AppText weight="display" accessibilityRole="header" style={styles.name}>वैयावृत्ति</AppText>
        <AppText style={styles.tagline}>साधु-साध्वियों की सेवा में इस अभियान से जुड़ें।</AppText>
      </Animated.View>
      <Quotes />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  mandala: { position: 'absolute', right: -70, top: -50, width: 260, height: 260, opacity: 0.32, pointerEvents: 'none' },
  greeting: { color: colors.goldLight, fontSize: 14 },
  name: { color: colors.white, fontSize: 34, lineHeight: 52 },
  tagline: { color: colors.white, fontSize: 16, lineHeight: 25, maxWidth: 280, marginTop: 4 },
  // Same least height for every quote, so the page below does not jump when the quote changes
  quote: {
    marginTop: 18, minHeight: 92, paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'center', borderLeftWidth: 3, borderLeftColor: '#e3b96a',
    backgroundColor: 'rgba(255,255,255,0.08)', borderTopRightRadius: 10, borderBottomRightRadius: 10,
  },
  quoteMain: { color: colors.white, fontSize: 17, lineHeight: 26 },
  quoteMeaning: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 20 },
});
