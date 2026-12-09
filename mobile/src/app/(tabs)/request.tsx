// Ask for any kind of seva. /request?category=... chooses the kind.
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Category } from '@/api/requests';
import { useSendRequest } from '@/api/use-send-request';
import { FormPage } from '@/components/form-page';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { CATEGORIES } from '@/data/categories';
import { parseMobile } from '@/data/mobile-number';
import { colors } from '@/theme';

// The person completes these lines
const NEED = 'दवा का नाम:\nमात्रा:\nकहाँ पहुँचाना है: ';

// Each visit starts with an empty form
export default function RequestScreen() {
  return useIsFocused() ? <RequestForm /> : null;
}

function RequestForm() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const [category, setCategory] = useState<Category>(CATEGORIES.find((c) => c.key === params.category)?.key ?? 'medicine');
  const [form, setForm] = useState({ sadhu: '', need: NEED, name: '', mobile: '' });
  const [showErrors, setShowErrors] = useState(false);
  const { busy, failure, send } = useSendRequest(() => router.replace('/done'));
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const sadhu = form.sadhu.trim();
  const need = form.need.trim() === NEED.trim() ? '' : form.need.trim();
  const name = form.name.trim();
  const mobile = parseMobile(form.mobile);

  function submit() {
    if (!sadhu || !need || !name || !mobile) return setShowErrors(true);
    void send({ category, sadhu, med: need, place: '', name, mobile });
  }

  return (
    <FormPage>
      <AppText style={styles.hint}>समन्वयक हर अनुरोध की जाँच करके ही व्यवस्था करेंगे।</AppText>
      <AppText weight="semibold" style={styles.label}>किस प्रकार की वैयावृत्य</AppText>
      <View accessibilityRole="radiogroup" accessibilityLabel="किस प्रकार की वैयावृत्य" style={styles.grid}>
        {CATEGORIES.map(({ key, title }) => {
          const on = key === category;
          return (
            <Pressable
              key={key} accessibilityRole="radio" accessibilityLabel={title} accessibilityState={{ checked: on }}
              onPress={() => setCategory(key)} style={[styles.kind, on && styles.kindOn]}
            >
              <AppText weight="semibold" style={[styles.label, on && { color: colors.green }]}>{title}</AppText>
            </Pressable>
          );
        })}
      </View>
      <Field label="साधु" value={form.sadhu} onChangeText={set('sadhu')} maxLength={200} error={showErrors && !sadhu ? 'साधु का नाम लिखें।' : undefined} />
      <Field
        label="क्या चाहिए" value={form.need} onChangeText={set('need')} maxLength={300} multiline style={styles.need}
        error={showErrors && !need ? 'क्या चाहिए, यह लिखें।' : undefined}
      />
      <Field
        label="आपका नाम" value={form.name} onChangeText={set('name')} maxLength={200} autoComplete="name"
        error={showErrors && !name ? 'अपना नाम लिखें।' : undefined}
      />
      <Field
        label="आपका मोबाइल नंबर" value={form.mobile} onChangeText={set('mobile')} maxLength={20} keyboardType="phone-pad" autoComplete="tel"
        error={showErrors && !mobile ? '10 अंकों का मोबाइल नंबर लिखें।' : undefined}
      />
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      <Button label="अनुरोध भेजें" onPress={submit} busy={busy} style={styles.send} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, color: colors.muted },
  label: { fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kind: {
    flexBasis: '47%', flexGrow: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.white,
  },
  kindOn: { borderWidth: 2, borderColor: colors.green, backgroundColor: colors.greenSoft },
  need: { minHeight: 96, lineHeight: 24, textAlignVertical: 'top' },
  send: { marginTop: 'auto' },
});
