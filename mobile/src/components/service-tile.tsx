// A coloured service card on the home screen. It presses in softly and springs back, and a light passes over it now and then.
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText } from './ui';
import { useLoop } from './use-loop';

interface Props {
  title: string;
  subtitle: string;
  icon: IconName;
  gradient: readonly [string, string, string];
  shadow: string;
  order: number;
  // The featured card has a white icon box
  featured: boolean;
  onPress: () => void;
}

export function ServiceTile({ title, subtitle, icon, gradient, shadow, order, featured, onPress }: Props) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const breath = useLoop(1600, { delay: 1500 + order * 400, backAndForth: true });
  const breathe = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.get() * 0.06 }] }));
  const pass = useLoop(8000, { delay: order * 500 });
  const shine = useAnimatedStyle(() => ({
    transform: [{ translateX: `${interpolate(pass.get(), [0, 0.7, 0.85, 1], [-140, -140, 260, 260])}%` }, { skewX: '-12deg' }],
  }));
  return (
    <Animated.View entering={FadeInDown.delay(450 + order * 70).duration(500)} style={styles.cell}>
      <Animated.View style={[styles.card, { boxShadow: `0 6px 16px ${shadow}` }, press]}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${title}, ${subtitle}`}
          onPress={onPress}
          onPressIn={() => scale.set(withTiming(0.96, { duration: 150 }))}
          onPressOut={() => scale.set(withSpring(1, { damping: 9, stiffness: 180 }))}
          style={styles.fill}
        >
          <LinearGradient colors={gradient} locations={[0, 0.6, 1]} start={{ x: 0.23, y: -0.2 }} end={{ x: 0.77, y: 1.2 }} style={styles.tile}>
            <View style={styles.ring} />
            <View style={styles.outerRing} />
            <Animated.View style={[styles.shine, shine]}>
              <LinearGradient
                colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']}
                start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.fill}
              />
            </Animated.View>
            <Animated.View style={[styles.icon, featured && styles.featured, breathe]}>
              <Icon name={icon} size={20} color={featured ? colors.gold : colors.white} />
            </Animated.View>
            <AppText weight="bold" style={styles.title}>{title}</AppText>
            <AppText style={styles.subtitle}>{subtitle}</AppText>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: { flexBasis: '47%', flexGrow: 1 },
  fill: { flex: 1 },
  card: { flex: 1, borderRadius: 18 },
  tile: { flex: 1, minHeight: 116, borderRadius: 18, paddingTop: 14, paddingHorizontal: 12, paddingBottom: 12, gap: 8, overflow: 'hidden' },
  ring: { position: 'absolute', right: -38, bottom: -46, width: 112, height: 112, borderRadius: 56, borderWidth: 14, borderColor: 'rgba(255,255,255,0.09)' },
  outerRing: { position: 'absolute', right: -48, bottom: -56, width: 132, height: 132, borderRadius: 66, borderWidth: 10, borderColor: 'rgba(255,255,255,0.04)' },
  shine: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '60%', pointerEvents: 'none' },
  icon: {
    width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  featured: { backgroundColor: colors.white, borderColor: colors.white },
  title: { color: colors.white, fontSize: 15.5, lineHeight: 21 },
  subtitle: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5, lineHeight: 17 },
});
