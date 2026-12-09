// Top of the home screen: the group's logo and name, a greeting, a slowly turning mandala, and a quote that changes
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { myRegistration } from '@/api/volunteers';
import { QUOTES } from '@/data/quotes';
import { useSession } from '@/session/session';
import { colors } from '@/theme';
import { AppText } from './ui';
import { useLoop } from './use-loop';

// The group that runs the seva
const SAMITI = 'अहिंसा संस्कार साधु सेवा समिति';
const QUOTE_MS = 2000;
const FADE_MS = 400;

function Background() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <Defs>
        <RadialGradient id="hero" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform="translate(80 0) scale(120 90)">
          <Stop offset="0" stopColor="#3f7552" />
          <Stop offset="0.45" stopColor={colors.green} />
          <Stop offset="1" stopColor="#1f4230" />
        </RadialGradient>
      </Defs>
      <Rect width={100} height={100} fill="url(#hero)" />
    </Svg>
  );
}

function Halo() {
  const progress = useLoop(4500, { backAndForth: true });
  const glow = useAnimatedStyle(() => ({ opacity: 1 - progress.get() * 0.3, transform: [{ scale: 1 + progress.get() * 0.12 }] }));
  return (
    <Animated.View style={[styles.halo, glow]} aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#f4c978" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#f4c978" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={50} fill="url(#halo)" />
      </Svg>
    </Animated.View>
  );
}

const LINES = { width: '100%', height: '100%', viewBox: '-100 -100 200 200', fill: 'none', stroke: colors.goldLight, strokeWidth: 0.9 } as const;

function Mandala() {
  const turn = useLoop(120_000);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const fade = useLoop(4000, { backAndForth: true });
  const petals = useAnimatedStyle(() => ({ opacity: 1 - fade.get() * 0.45 }));
  return (
    <Animated.View style={[styles.mandala, spin]} aria-hidden>
      <Svg {...LINES}>
        {[96, 78, 30, 14].map((r) => <Circle key={r} r={r} />)}
        {Array.from({ length: 8 }, (_, i) => <Path key={i} d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform={`rotate(${i * 45})`} />)}
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, petals]}>
        <Svg {...LINES}>
          {Array.from({ length: 12 }, (_, i) => <Ellipse key={i} rx={12} ry={34} cy={-50} transform={`rotate(${i * 30})`} />)}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

// Small lights that rise and fade
const MOTES = [
  { left: '14%', top: '70%' }, { left: '38%', top: '82%' }, { left: '62%', top: '64%' }, { left: '80%', top: '86%' }, { left: '27%', top: '55%' },
] as const;

function Mote({ order }: { order: number }) {
  const progress = useLoop(7000 + order * 1300, { delay: 1000 + order * 1400 });
  const rise = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.4, 0.6, 1], [0, 0.85, 0.85, 0]),
    transform: [{ translateY: -progress.get() * (80 + order * 6) }],
  }));
  return <Animated.View style={[styles.mote, MOTES[order], rise]} aria-hidden />;
}

function Quotes() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % QUOTES.length), QUOTE_MS);
    return () => clearInterval(timer);
  }, [reduced]);
  return <View style={styles.quote}><Quote key={index} {...QUOTES[index]} still={reduced} /></View>;
}

function Quote({ text, meaning, still }: { text: string; meaning: string; still: boolean }) {
  const shown = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    shown.set(withSequence(withTiming(1, { duration: FADE_MS }), withDelay(QUOTE_MS - 2 * FADE_MS, withTiming(0, { duration: FADE_MS }))));
  }, [still, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.get(), transform: [{ translateY: (1 - shown.get()) * 6 }] }));
  return (
    <Animated.View style={fade}>
      <AppText weight="display" style={styles.quoteMain}>{text}</AppText>
      <AppText style={styles.quoteMeaning}>{meaning}</AppText>
    </Animated.View>
  );
}

// The logged-in person's name from their registration, read again each time home opens, so a change on
// मेरी जानकारी shows at once. Empty for a guest, and until the server answers.
function useMyName(): string {
  const signedIn = useSession().status === 'signedIn';
  const [name, setName] = useState('');
  useFocusEffect(
    useCallback(() => {
      if (!signedIn) {
        setName('');
        return;
      }
      let closed = false;
      myRegistration().then(
        (saved) => {
          if (!closed) setName(saved?.name.trim() ?? '');
        },
        () => {}, // Without an answer the greeting stays without a name
      );
      return () => {
        closed = true;
      };
    }, [signedIn]),
  );
  return name;
}

// "जय जिनेन्द्र" with the folded hands on a light circle: an emoji keeps its own colours, and on the
// dark green it was hard to see
function JaiJinendra({ size }: { size: number }) {
  return (
    <View style={styles.hello}>
      <AppText weight="semibold" style={[styles.helloText, { fontSize: size, lineHeight: size + 8 }]}>जय जिनेन्द्र</AppText>
      <View style={[styles.hands, { width: size + 10, height: size + 10, borderRadius: (size + 10) / 2 }]}>
        <AppText style={{ fontSize: size - 2, lineHeight: size + 4 }}>🙏</AppText>
      </View>
    </View>
  );
}

// On the right of the app's name, in a small box: "जय जिनेन्द्र 🙏" with the
// logged-in person's name under it, and their first letter in a gold circle at the edge
function Greeting({ name }: { name: string }) {
  return (
    <View style={styles.greeting} accessible accessibilityLabel={`जय जिनेन्द्र, ${name} जी`}>
      <View style={styles.greetingText}>
        <JaiJinendra size={13} />
        <AppText weight="semibold" numberOfLines={1} style={styles.greetingName}>{name} जी</AppText>
      </View>
      <View style={styles.initial}>
        <AppText weight="bold" style={styles.initialText}>{Array.from(name)[0]}</AppText>
      </View>
    </View>
  );
}

export function Hero() {
  const { top } = useSafeAreaInsets();
  const name = useMyName();
  return (
    <View style={[styles.hero, { paddingTop: top + 18 }]}>
      <Background />
      <Halo />
      <Mandala />
      {MOTES.map((_, i) => <Mote key={i} order={i} />)}
      <Animated.View entering={FadeInDown.delay(150).duration(600)}>
        {/* The group's name in the middle; under it the app's logo and name on the left, the greeting on the right */}
        <AppText weight="display" numberOfLines={1} adjustsFontSizeToFit style={styles.samiti}>{SAMITI}</AppText>
        <View style={styles.brand}>
          <View style={styles.app}>
            <View style={styles.logoDisc}>
              <Image source={require('@/assets/logo.png')} style={styles.logo} accessibilityIgnoresInvertColors aria-hidden />
            </View>
            <AppText weight="display" accessibilityRole="header" style={styles.name}>वैयावृत्ति</AppText>
          </View>
          {name ? <Greeting name={name} /> : <JaiJinendra size={14} />}
        </View>
        <AppText style={styles.tagline}>साधु-साध्वियों की सेवा में इस अभियान से जुड़ें।</AppText>
        <Quotes />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden', backgroundColor: colors.green,
  },
  mandala: { position: 'absolute', right: -70, top: -60, width: 260, height: 260, opacity: 0.32, pointerEvents: 'none' },
  halo: { position: 'absolute', right: -10, top: 0, width: 140, height: 140, pointerEvents: 'none' },
  mote: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: colors.goldLight, pointerEvents: 'none' },
  samiti: { color: colors.goldLight, fontSize: 20, lineHeight: 32, textAlign: 'center', marginBottom: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  app: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoDisc: {
    width: 44, height: 44, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.white,
    borderWidth: 2, borderColor: colors.goldLight, boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
  },
  logo: { width: '100%', height: '100%' },
  hello: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  helloText: { color: colors.goldLight },
  hands: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,248,232,0.92)' },
  greeting: {
    flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, paddingVertical: 6, paddingLeft: 10, paddingRight: 6,
    borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(244,215,154,0.4)',
  },
  greetingText: { flexShrink: 1, alignItems: 'flex-end' },
  greetingName: { color: colors.white, fontSize: 14, lineHeight: 20 },
  initial: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldLight,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)',
  },
  initialText: { color: colors.green, fontSize: 15, lineHeight: 22 },
  // A tall line so the marks are not cut off; the margin takes back the extra space
  name: { color: colors.white, fontSize: 22, lineHeight: 34, marginVertical: -4 },
  tagline: { color: colors.white, fontSize: 16, lineHeight: 24, maxWidth: 270, marginTop: 14 },
  quote: {
    marginTop: 18, height: 78, paddingHorizontal: 12, paddingVertical: 10, borderLeftWidth: 3, borderLeftColor: '#e3b96a',
    backgroundColor: 'rgba(255,255,255,0.08)', borderTopRightRadius: 10, borderBottomRightRadius: 10,
  },
  quoteMain: { color: colors.white, fontSize: 17 },
  quoteMeaning: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
});
