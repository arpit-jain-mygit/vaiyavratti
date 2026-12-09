// Ask for a kind of seva other than medicine. /request?category=... says which; it is chosen from the
// home screen tiles or the अनुरोध menu in the bottom bar. Medicine has its own form at /request-medicine.
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Category } from '@/api/requests';
import { useSendRequest } from '@/api/use-send-request';
import { FormPage } from '@/components/form-page';
import { Icon } from '@/components/icon';
import { Card, Mandala, Reveal, SectionTitle } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { CATEGORIES } from '@/data/categories';
import { parseMobile } from '@/data/mobile-number';
import { colors } from '@/theme';

// Each visit, and each change of kind, starts with an empty form
export default function RequestScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const kind = CATEGORIES.find((c) => c.key === params.category && c.key !== 'medicine') ?? CATEGORIES[0];
  return useIsFocused() ? <RequestForm key={kind.key} kind={kind} /> : null;
}

function RequestForm({ kind }: { kind: (typeof CATEGORIES)[number] }) {
  const router = useRouter();
  const category: Category = kind.key;
  const [form, setForm] = useState({ sadhu: '', need: '', name: '', mobile: '' });
  const [showErrors, setShowErrors] = useState(false);
  const { busy, failure, send } = useSendRequest(() => router.replace('/done'));
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const sadhu = form.sadhu.trim();
  const need = form.need.trim();
  const name = form.name.trim();
  const mobile = parseMobile(form.mobile);

  function submit() {
    if (!sadhu || !need || !name || !mobile) return setShowErrors(true);
    void send({ category, sadhu, med: need, place: '', name, mobile });
  }

  return (
    <FormPage style={styles.page}>
      <Reveal>
        <LinearGradient colors={kind.gradient} locations={[0, 0.6, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.kind, { boxShadow: `0 6px 14px ${kind.shadow}` }]}>
          <Mandala color={colors.white} style={styles.kindMandala} />
          <View style={styles.kindIcon}><Icon name={kind.icon} color={colors.white} size={20} /></View>
          <View style={styles.fill}>
            <AppText weight="bold" accessibilityRole="header" style={styles.kindTitle}>{kind.title}</AppText>
            <AppText style={styles.kindText}>समन्वयक हर अनुरोध की जाँच करके ही व्यवस्था करेंगे।</AppText>
          </View>
        </LinearGradient>
      </Reveal>
      <SectionTitle>अनुरोध</SectionTitle>
      <Card style={styles.group}>
        <Field label="साधु" value={form.sadhu} onChangeText={set('sadhu')} maxLength={200} error={showErrors && !sadhu ? 'साधु का नाम लिखें।' : undefined} />
        <Field
          label="क्या चाहिए" value={form.need} onChangeText={set('need')} maxLength={300} multiline style={styles.need}
          error={showErrors && !need ? 'क्या चाहिए, यह लिखें।' : undefined}
        />
      </Card>
      <SectionTitle>संपर्क</SectionTitle>
      <Card style={styles.group}>
        <Field
          label="आपका नाम" value={form.name} onChangeText={set('name')} maxLength={200} autoComplete="name"
          error={showErrors && !name ? 'अपना नाम लिखें।' : undefined}
        />
        <Field
          label="आपका मोबाइल नंबर" value={form.mobile} onChangeText={set('mobile')} maxLength={20} keyboardType="phone-pad" autoComplete="tel"
          error={showErrors && !mobile ? '10 अंकों का मोबाइल नंबर लिखें।' : undefined}
        />
      </Card>
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      <Button label="अनुरोध भेजें" onPress={submit} busy={busy} style={styles.send} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { gap: 12 },
  kind: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 14, overflow: 'hidden' },
  kindMandala: { right: -40, top: -40, width: 130, height: 130, opacity: 0.18 },
  kindIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)' },
  kindTitle: { fontSize: 16, color: colors.white },
  kindText: { fontSize: 13, lineHeight: 19, color: 'rgba(255,255,255,0.85)' },
  group: { gap: 12 },
  need: { minHeight: 96, lineHeight: 24, textAlignVertical: 'top' },
  send: { marginTop: 'auto' },
});
