// Shown after a request or a registration was saved
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, ZoomIn } from 'react-native-reanimated';
import { FormPage } from '@/components/form-page';
import { Icon } from '@/components/icon';
import { Card, Mandala, Reveal } from '@/components/rich';
import { AppText, Button } from '@/components/ui';
import { useLoop } from '@/components/use-loop';
import { colors } from '@/theme';

const STEPS = [
  { label: 'भेजा गया', note: 'हो गया', bg: colors.green, fg: colors.white },
  { label: 'जाँच', note: 'समन्वयक की प्रतीक्षा', bg: colors.goldSoft, fg: colors.gold },
  { label: 'पहुँचाया और दर्ज', note: 'अभी नहीं', bg: colors.line, fg: colors.muted },
];

export default function DoneScreen() {
  const router = useRouter();
  return (
    <FormPage style={styles.page}>
      <Reveal>
        <Card style={styles.card}>
          <Mandala color={colors.gold} style={styles.mandala} />
          <Tick />
          <AppText weight="bold" style={styles.title}>अनुरोध मिल गया</AppText>
          <AppText style={styles.text}>समन्वयक इसकी जाँच करेंगे। आपको मोबाइल पर जवाब मिलेगा।</AppText>
        </Card>
      </Reveal>
      <Reveal order={1}>
        <Card>
          <AppText weight="bold" accessibilityRole="header" style={styles.heading}>स्थिति</AppText>
          {STEPS.map((step, i) => (
            <View key={step.label} style={styles.step}>
              <View style={styles.rail}>
                <View style={[styles.dot, { backgroundColor: step.bg }]}><AppText weight="bold" style={{ color: step.fg, fontSize: 15 }}>{i + 1}</AppText></View>
                {i < STEPS.length - 1 ? <View style={[styles.line, { backgroundColor: i === 0 ? colors.green : colors.line }]} /> : null}
              </View>
              <View style={i < STEPS.length - 1 ? styles.stepGap : undefined}>
                <AppText weight="bold" style={styles.label}>{step.label}</AppText>
                <AppText style={styles.note}>{step.note}</AppText>
              </View>
            </View>
          ))}
        </Card>
      </Reveal>
      <Button label="होम पर वापस" kind="outline" onPress={() => router.navigate('/')} style={styles.home} />
    </FormPage>
  );
}

// A green tick that pops in, with a soft gold glow breathing behind it
function Tick() {
  const glow = useLoop(2600, { backAndForth: true });
  const breathe = useAnimatedStyle(() => ({ opacity: 0.55 - glow.get() * 0.25, transform: [{ scale: 1 + glow.get() * 0.15 }] }));
  return (
    <View style={styles.tickBox} aria-hidden>
      <Animated.View style={[styles.glow, breathe]} />
      <Animated.View entering={ZoomIn.delay(200).springify().damping(12)} style={styles.tick}>
        <Icon name="check" color={colors.white} size={30} strokeWidth={3} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  card: { alignItems: 'center', paddingVertical: 24, gap: 6, overflow: 'hidden' },
  mandala: { right: -60, top: -60, width: 180, height: 180, opacity: 0.1 },
  tickBox: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  glow: { position: 'absolute', width: 84, height: 84, borderRadius: 42, backgroundColor: colors.goldLight },
  tick: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(45,90,61,0.3)' },
  title: { fontSize: 20, color: colors.green },
  text: { lineHeight: 24, textAlign: 'center', color: colors.muted },
  heading: { fontSize: 17, marginBottom: 12 },
  step: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center' },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, minHeight: 12, marginVertical: 3, borderRadius: 1 },
  stepGap: { paddingBottom: 14 },
  label: { fontSize: 16 },
  note: { fontSize: 14, color: colors.muted },
  home: { marginTop: 'auto', backgroundColor: colors.white },
});
