// A coloured service card on the home screen. It presses in softly and springs back.
// Without onPress the service is not ready yet, and the card says so.
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText } from './ui';

interface Props {
  title: string;
  subtitle: string;
  icon: IconName;
  gradient: readonly [string, string, string];
  order: number;
  onPress?: () => void;
}

export function ServiceTile({ title, subtitle, icon, gradient, order, onPress }: Props) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const soon = !onPress;
  return (
    <Animated.View entering={FadeInDown.delay(200 + order * 80).duration(500)} style={styles.cell}>
      <Animated.View style={[styles.fill, press]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={soon ? `${title}, जल्द आ रहा है` : `${title}, ${subtitle}`}
          accessibilityState={{ disabled: soon }}
          disabled={soon}
          onPress={onPress}
          onPressIn={() => scale.set(withTiming(0.96, { duration: 120 }))}
          onPressOut={() => scale.set(withSpring(1, { damping: 9, stiffness: 180 }))}
          style={styles.fill}
        >
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
            <View style={styles.ring} />
            <View style={styles.top}>
              <View style={[styles.icon, !soon && styles.iconReady]}>
                <Icon name={icon} size={20} color={soon ? colors.white : colors.gold} />
              </View>
              {soon ? <AppText weight="semibold" style={styles.soon}>जल्द</AppText> : null}
            </View>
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
  tile: { flex: 1, minHeight: 132, borderRadius: 18, padding: 13, gap: 3, overflow: 'hidden' },
  ring: { position: 'absolute', right: -38, bottom: -46, width: 112, height: 112, borderRadius: 56, borderWidth: 14, borderColor: 'rgba(255,255,255,0.09)' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)' },
  iconReady: { backgroundColor: colors.white },
  soon: {
    color: colors.white, fontSize: 12, lineHeight: 18, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9, overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.24)',
  },
  title: { color: colors.white, fontSize: 16, lineHeight: 24 },
  subtitle: { color: colors.white, fontSize: 13, lineHeight: 20 },
});
