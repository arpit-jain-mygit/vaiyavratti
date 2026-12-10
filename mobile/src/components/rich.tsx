// The look of the home screen, for every other page: white cards on a warm page, soft gold and green accents,
// and a short rise as things appear
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText } from './ui';
import { useLoop } from './use-loop';

// A white card with a soft warm shadow
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[card, style]}>{children}</View>;
}

export const card = {
  backgroundColor: colors.white, borderWidth: 1, borderColor: colors.cardLine, borderRadius: 16,
  paddingVertical: 14, paddingHorizontal: 14, boxShadow: '0 4px 14px rgba(122,106,79,0.08)',
} as const;

// Rises into place a moment after the one before it. Later items in a long list come in together.
export function Reveal({ order = 0, children, style }: { order?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(80 + Math.min(order, 8) * 60).duration(420)} style={style}>
      {children}
    </Animated.View>
  );
}

// The small warm heading used above groups, as on the home screen
export function SectionTitle({ children }: { children: string }) {
  return <AppText weight="semibold" accessibilityRole="header" style={styles.section}>{children}</AppText>;
}

// A round, tinted icon
export function IconBadge({ name, tone = 'green', size = 40 }: { name: IconName; tone?: 'green' | 'gold' | 'red'; size?: number }) {
  const { bg, fg } = TONES[tone];
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Icon name={name} color={fg} size={size * 0.5} />
    </View>
  );
}

const TONES = {
  green: { bg: colors.greenSoft, fg: colors.green },
  gold: { bg: colors.goldSoft, fg: colors.gold },
  red: { bg: colors.errorSoft, fg: colors.errorText },
};

// A banner at the top of a page: an icon, a line or two of guidance, and a faint mandala in the corner
export function Intro({ icon, title, children, tone = 'gold' }: { icon: IconName; title?: string; children?: ReactNode; tone?: 'green' | 'gold' }) {
  const gradient = tone === 'gold' ? (['#fbf3e2', '#f7eedb'] as const) : (['#eef5ef', '#e4eee6'] as const);
  return (
    <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.intro}>
      <Mandala color={tone === 'gold' ? colors.gold : colors.green} style={styles.introMandala} />
      <View style={[styles.introIcon, { backgroundColor: colors.white }]}>
        <Icon name={icon} color={tone === 'gold' ? colors.gold : colors.green} size={20} />
      </View>
      <View style={styles.fill}>
        {title ? <AppText weight="bold" style={styles.introTitle}>{title}</AppText> : null}
        {typeof children === 'string' ? <AppText style={styles.introText}>{children}</AppText> : children}
      </View>
    </LinearGradient>
  );
}

// A slim strip in a seva kind's own colours, at the top of its request form
export function KindBanner({ icon, gradient, shadow, text }: { icon: IconName; gradient: readonly [string, string, string]; shadow: string; text: string }) {
  return (
    <Reveal>
      <LinearGradient colors={gradient} locations={[0, 0.6, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.kind, { boxShadow: `0 6px 14px ${shadow}` }]}>
        <Mandala color={colors.white} style={styles.kindMandala} />
        <View style={styles.kindIcon}><Icon name={icon} color={colors.white} size={18} /></View>
        <AppText style={styles.kindText}>{text}</AppText>
      </LinearGradient>
    </Reveal>
  );
}

// An empty list: a calm icon and a line or two, with room for a button
export function EmptyState({ icon, title, text, children }: { icon: IconName; title: string; text?: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyHalo}><IconBadge name={icon} tone="gold" size={56} /></View>
      <AppText weight="bold" style={styles.emptyTitle}>{title}</AppText>
      {text ? <AppText weight="semibold" style={styles.emptyText}>{text}</AppText> : null}
      {children}
    </View>
  );
}

// The logo on the login and sign-up pages.
// The login page shows the whole logo, with the samiti's name and line, on a white card with a breathing gold glow.
// "small" is for pages with a long form (sign-up): the round mark only, scaled down, so the page still fits one screen.
export function Emblem({ small = false }: { small?: boolean }) {
  // Everything is drawn at full size and scaled; the margins give back the space the scaling frees
  return small ? <View style={styles.emblemSmall}><EmblemArt /></View> : <FullLogo />;
}

function FullLogo() {
  const glow = useLoop(4000, { backAndForth: true });
  const breathe = useAnimatedStyle(() => ({ opacity: 0.55 - glow.get() * 0.3, transform: [{ scale: 1 + glow.get() * 0.05 }] }));
  return (
    <Animated.View entering={FadeInDown.duration(600)} style={styles.full}>
      <Animated.View style={[styles.fullGlow, breathe]} aria-hidden />
      <View style={styles.fullCard}>
        <Image
          source={require('@/assets/logo-full.png')} style={styles.fullLogo} contentFit="contain"
          accessibilityLabel="वैयावृत्ति — अहिंसा संस्कार साधु सेवा समिति"
        />
      </View>
    </Animated.View>
  );
}

function EmblemArt() {
  const turn = useLoop(120_000);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const glow = useLoop(4000, { backAndForth: true });
  const breathe = useAnimatedStyle(() => ({ opacity: 0.6 - glow.get() * 0.3, transform: [{ scale: 1 + glow.get() * 0.08 }] }));
  return (
    <Animated.View entering={FadeInDown.duration(600)} style={styles.emblem}>
      <Animated.View style={[styles.emblemGlow, breathe]} aria-hidden />
      <Animated.View style={[styles.emblemMandala, spin]} aria-hidden><Mandala color={colors.gold} style={StyleSheet.absoluteFill} /></Animated.View>
      <View style={styles.logoDisc}><Image source={require('@/assets/logo.png')} style={styles.logo} accessibilityLabel="वैयावृत्ति" /></View>
    </Animated.View>
  );
}

// The home screen's mandala, still and faint, for corners
export function Mandala({ color, style }: { color: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.mandala, style]} aria-hidden>
      <Svg width="100%" height="100%" viewBox="-100 -100 200 200" fill="none" stroke={color} strokeWidth={1.2}>
        {[96, 78, 30].map((r) => <Circle key={r} r={r} />)}
        {Array.from({ length: 12 }, (_, i) => <Ellipse key={i} rx={12} ry={34} cy={-50} transform={`rotate(${i * 30})`} />)}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  section: { fontSize: 13, letterSpacing: 0.3, color: colors.heading, marginTop: 4 },
  badge: { alignItems: 'center', justifyContent: 'center' },
  intro: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.cardLine },
  introMandala: { right: -40, top: -40, width: 130, height: 130, opacity: 0.12 },
  introIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(122,106,79,0.15)' },
  introTitle: { fontSize: 15.5, lineHeight: 22 },
  introText: { fontSize: 13.5, lineHeight: 20, color: colors.muted },
  kind: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 9, paddingHorizontal: 12, overflow: 'hidden' },
  kindMandala: { right: -30, top: -30, width: 100, height: 100, opacity: 0.18 },
  kindIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)' },
  kindText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.white },
  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 16, gap: 6 },
  emptyHalo: { padding: 8, borderRadius: 40, backgroundColor: 'rgba(247,238,219,0.5)', marginBottom: 6 },
  emptyTitle: { fontSize: 16, textAlign: 'center' },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  mandala: { position: 'absolute', pointerEvents: 'none' },
  emblemSmall: { alignSelf: 'center', transform: [{ scale: 0.62 }], marginVertical: -32 },
  emblem: { width: 190, height: 170, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  emblemGlow: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: colors.goldSoft, boxShadow: '0 0 40px rgba(244,215,154,0.9)' },
  emblemMandala: { position: 'absolute', width: 180, height: 180, opacity: 0.22 },
  logoDisc: {
    width: 136, height: 136, borderRadius: 68, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    backgroundColor: colors.white, borderWidth: 2, borderColor: colors.goldLight, boxShadow: '0 6px 18px rgba(168,116,28,0.18)',
  },
  logo: { width: 118, height: 118 },
  full: { width: 236, height: 236, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  fullGlow: { position: 'absolute', width: 220, height: 220, borderRadius: 40, backgroundColor: colors.goldSoft, boxShadow: '0 0 40px rgba(244,215,154,0.9)' },
  fullCard: {
    width: 220, height: 220, borderRadius: 24, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 8,
    backgroundColor: colors.white, borderWidth: 2, borderColor: colors.goldLight, boxShadow: '0 6px 18px rgba(168,116,28,0.18)',
  },
  fullLogo: { width: '100%', height: '100%' },
});
