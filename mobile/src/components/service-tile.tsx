// A coloured service card on the home screen. It presses in softly and springs back.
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
  onPress: () => void;
}

export function ServiceTile({ title, subtitle, icon, gradient, order, onPress }: Props) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View entering={FadeInDown.delay(200 + order * 80).duration(500)} style={styles.cell}>
      <Animated.View style={[styles.fill, press]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${subtitle}`}
          onPress={onPress}
          onPressIn={() => scale.set(withTiming(0.96, { duration: 120 }))}
          onPressOut={() => scale.set(withSpring(1, { damping: 9, stiffness: 180 }))}
          style={styles.fill}
        >
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
            <View style={styles.ring} />
            <View style={styles.icon}>
              <Icon name={icon} size={20} color={colors.white} />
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
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 5, backgroundColor: 'rgba(255,255,255,0.18)' },
  title: { color: colors.white, fontSize: 16, lineHeight: 24 },
  subtitle: { color: colors.white, fontSize: 13, lineHeight: 20 },
});
