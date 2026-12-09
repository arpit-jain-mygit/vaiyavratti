// Ask for any kind of seva. /request?category=... chooses the kind.
// Medicine has its own form, so its tile opens /request-medicine, the same as on the home screen.
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Category } from '@/api/requests';
import { useSendRequest } from '@/api/use-send-request';
import { FormPage } from '@/components/form-page';
import { Icon } from '@/components/icon';
import { Card, Intro, Reveal, SectionTitle } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { CATEGORIES } from '@/data/categories';
import { parseMobile } from '@/data/mobile-number';
import { colors } from '@/theme';

// Each visit starts with an empty form
export default function RequestScreen() {
  return useIsFocused() ? <RequestForm /> : null;
}

function RequestForm() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const [category, setCategory] = useState<Category>(CATEGORIES.find((c) => c.key === params.category && c.key !== 'medicine')?.key ?? 'ahar_vihar');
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
      <Reveal><Intro icon="heart">समन्वयक हर अनुरोध की जाँच करके ही व्यवस्था करेंगे।</Intro></Reveal>
      <SectionTitle>किस प्रकार की वैयावृत्य</SectionTitle>
      <View accessibilityRole="radiogroup" accessibilityLabel="किस प्रकार की वैयावृत्य" style={styles.grid}>
        {CATEGORIES.map(({ key, title, icon, gradient, shadow }, order) => {
          const on = key === category;
          return (
            <Reveal key={key} order={order + 1} style={styles.cell}>
              <Pressable
                accessibilityRole="radio" accessibilityLabel={title} accessibilityState={{ checked: on }}
                onPress={() => (key === 'medicine' ? router.navigate('/request-medicine') : setCategory(key))} style={({ pressed }) => [styles.kind, on && { boxShadow: `0 6px 14px ${shadow}` }, pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={on ? gradient : ['#ffffff', '#ffffff', '#fdfaf3']} locations={[0, 0.6, 1]}
                  start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.kindInner, !on && styles.kindOff]}
                >
                  <View style={[styles.kindIcon, { backgroundColor: on ? 'rgba(255,255,255,0.2)' : gradient[0] + '22' }]}>
                    <Icon name={on ? 'check' : icon} color={on ? colors.white : gradient[1]} size={16} strokeWidth={on ? 3 : 2} />
                  </View>
                  <AppText weight="semibold" style={[styles.kindText, { color: on ? colors.white : colors.text }]}>{title}</AppText>
                </LinearGradient>
              </Pressable>
            </Reveal>
          );
        })}
      </View>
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
  page: { gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '47%', flexGrow: 1 },
  kind: { flex: 1, borderRadius: 14 },
  kindInner: { flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 14 },
  kindOff: { borderWidth: 1, borderColor: colors.cardLine },
  kindIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kindText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  pressed: { transform: [{ scale: 0.97 }] },
  group: { gap: 12 },
  need: { minHeight: 96, lineHeight: 24, textAlignVertical: 'top' },
  send: { marginTop: 'auto' },
});
