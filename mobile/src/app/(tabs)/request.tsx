// Ask for a kind of seva other than medicine. /request?category=... says which; it is chosen from the
// home screen tiles or the अनुरोध menu in the bottom bar, and the top bar shows it (see (tabs)/_layout.tsx).
// Medicine has its own form at /request-medicine. Like that form, this one fits one phone screen.
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSendRequest } from '@/api/use-send-request';
import { FormPage } from '@/components/form-page';
import { Card, KindBanner, SectionTitle } from '@/components/rich';
import { Button, Field, Notice } from '@/components/ui';
import { generalKind, requestPathFor } from '@/data/categories';
import { parseMobile } from '@/data/mobile-number';
import { loginFirst, takeDraft } from '@/session/login-gate';
import { useSession } from '@/session/session';

// Each visit, and each change of kind, starts with an empty form, except the return from login
export default function RequestScreen() {
  const kind = generalKind(useLocalSearchParams<{ category?: string }>().category);
  return useIsFocused() ? <RequestForm key={kind.key} kind={kind} /> : null;
}

const EMPTY = { sadhu: '', need: '', name: '', mobile: '' };

function RequestForm({ kind }: { kind: ReturnType<typeof generalKind> }) {
  const category = kind.key;
  const router = useRouter();
  const signedIn = useSession().status === 'signedIn';
  const draftKey = `request:${category}`;
  // A guest who went to log in comes back to what they typed
  const [form, setForm] = useState(() => takeDraft<typeof EMPTY>(draftKey) ?? EMPTY);
  const [showErrors, setShowErrors] = useState(false);
  const { busy, failure, send } = useSendRequest(() => router.replace('/done'));
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const sadhu = form.sadhu.trim();
  const need = form.need.trim();
  const name = form.name.trim();
  const mobile = parseMobile(form.mobile);

  function submit() {
    if (!sadhu || !need || !name || !mobile) return setShowErrors(true);
    if (!signedIn) return loginFirst(router, draftKey, form, requestPathFor(category));
    void send({ category, sadhu, med: need, place: '', name, mobile });
  }

  return (
    <FormPage style={styles.page}>
      <KindBanner icon={kind.icon} gradient={kind.gradient} shadow={kind.shadow} text={`${kind.subtitle}। समन्वयक हर अनुरोध की जाँच करके ही व्यवस्था करेंगे।`} />
      <SectionTitle>अनुरोध</SectionTitle>
      <Card style={styles.group}>
        <Field
          label="साधु" hideLabel placeholder="साधु का नाम" value={form.sadhu} onChangeText={set('sadhu')} maxLength={200}
          error={showErrors && !sadhu ? 'साधु का नाम लिखें।' : undefined}
        />
        <Field
          label="क्या चाहिए" hideLabel placeholder="क्या चाहिए" value={form.need} onChangeText={set('need')} maxLength={300} multiline style={styles.need}
          error={showErrors && !need ? 'क्या चाहिए, यह लिखें।' : undefined}
        />
      </Card>
      <SectionTitle>संपर्क</SectionTitle>
      <Card style={styles.group}>
        <Field
          label="आपका नाम" hideLabel placeholder="आपका नाम" value={form.name} onChangeText={set('name')} maxLength={200} autoComplete="name"
          error={showErrors && !name ? 'अपना नाम लिखें।' : undefined}
        />
        <Field
          label="आपका मोबाइल नंबर" hideLabel placeholder="आपका मोबाइल नंबर" value={form.mobile} onChangeText={set('mobile')} maxLength={20}
          keyboardType="phone-pad" autoComplete="tel" error={showErrors && !mobile ? '10 अंकों का मोबाइल नंबर लिखें।' : undefined}
        />
      </Card>
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      <Button label={signedIn ? 'अनुरोध भेजें' : 'लॉगिन करके अनुरोध भेजें'} onPress={submit} busy={busy} style={styles.send} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: 12, paddingBottom: 12, gap: 10 },
  group: { gap: 10 },
  need: { minHeight: 96, lineHeight: 24, textAlignVertical: 'top' },
  send: { marginTop: 'auto', minHeight: 50 },
});
