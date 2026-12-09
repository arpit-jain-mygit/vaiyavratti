// Shown after a request or a registration was saved
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FormPage } from '@/components/form-page';
import { AppText, Button } from '@/components/ui';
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
      <View style={styles.card}>
        <AppText weight="bold" style={styles.title}>अनुरोध मिल गया</AppText>
        <AppText style={styles.text}>समन्वयक इसकी जाँच करेंगे। आपको मोबाइल पर जवाब मिलेगा।</AppText>
      </View>
      <AppText weight="bold" accessibilityRole="header" style={styles.heading}>स्थिति</AppText>
      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <View key={step.label} style={styles.step}>
            <View style={[styles.dot, { backgroundColor: step.bg }]}><AppText weight="bold" style={{ color: step.fg, fontSize: 16 }}>{i + 1}</AppText></View>
            <View>
              <AppText weight="bold" style={styles.label}>{step.label}</AppText>
              <AppText style={styles.note}>{step.note}</AppText>
            </View>
          </View>
        ))}
      </View>
      <Button label="होम पर वापस" kind="outline" onPress={() => router.navigate('/')} style={styles.home} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  card: { backgroundColor: colors.greenSoft, borderRadius: 16, padding: 18, gap: 6 },
  title: { fontSize: 19, color: colors.green },
  text: { lineHeight: 24 },
  heading: { fontSize: 18, marginTop: 4 },
  steps: { gap: 12 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16 },
  note: { fontSize: 14, color: colors.muted },
  home: { marginTop: 'auto' },
});
