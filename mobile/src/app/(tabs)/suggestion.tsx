// Anyone can send a suggestion, logged in or not. The name and mobile number are optional; for a
// logged-in person they start filled in from their details. Fits one phone screen.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ApiError } from '@/api/client';
import { sendSuggestion } from '@/api/suggestions';
import { myRegistration } from '@/api/volunteers';
import { FormPage } from '@/components/form-page';
import { Card, EmptyState, Intro, SectionTitle } from '@/components/rich';
import { Button, Field, Notice } from '@/components/ui';
import { formatMobile, parseMobile } from '@/data/mobile-number';
import { useSession } from '@/session/session';

const MSG = {
  noText: 'अपना सुझाव लिखें।',
  badMobile: '10 अंकों का मोबाइल नंबर लिखें, या इसे खाली छोड़ दें।',
  noAnswer: 'सर्वर से जवाब नहीं मिला। इंटरनेट देखकर फिर भेजें।',
  refused: 'सुझाव नहीं भेजा जा सका। कुछ देर बाद फिर कोशिश करें।',
};

export default function SuggestionScreen() {
  const router = useRouter();
  const signedIn = useSession().status === 'signedIn';
  const [form, setForm] = useState({ text: '', name: '', mobile: '' });
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [sent, setSent] = useState(false);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  // The tab stays open in the background: after a suggestion is sent, leaving it starts a new one,
  // keeping the person's name and number
  useFocusEffect(
    useCallback(() => () => {
      if (!sent) return;
      setSent(false);
      setShowErrors(false);
      setForm((f) => ({ ...f, text: '' }));
    }, [sent]),
  );

  // A logged-in person's name and number start filled in; they can still clear them
  useEffect(() => {
    if (!signedIn) return;
    let closed = false;
    myRegistration().then(
      (saved) => {
        if (closed || !saved) return;
        setForm((f) => (f.name || f.mobile ? f : { ...f, name: saved.name, mobile: formatMobile(saved.mobile) }));
      },
      () => {},
    );
    return () => {
      closed = true;
    };
  }, [signedIn]);

  const text = form.text.trim();
  const mobileTyped = form.mobile.trim() !== '';
  const mobile = mobileTyped ? parseMobile(form.mobile) : '';

  async function send() {
    if (!text || mobile === null) return setShowErrors(true);
    if (busy) return;
    setBusy(true);
    setFailure('');
    try {
      await sendSuggestion({ text, name: form.name.trim(), mobile: mobile ?? '' });
      setSent(true);
    } catch (err) {
      setFailure(err instanceof ApiError && err.status === 0 ? MSG.noAnswer : MSG.refused);
    }
    setBusy(false);
  }

  if (sent) {
    return (
      <FormPage style={styles.page}>
        <EmptyState icon="check" title="धन्यवाद!" text="आपका सुझाव मिल गया। समिति इस पर ज़रूर विचार करेगी।">
          <Button label="होम पर जाएँ" onPress={() => router.navigate('/')} style={styles.home} />
        </EmptyState>
      </FormPage>
    );
  }

  return (
    <FormPage style={styles.page}>
      <Intro icon="mail">सेवा को बेहतर बनाने के लिए आपका कोई भी सुझाव, विचार या शिकायत हमें लिखें।</Intro>
      <SectionTitle>आपका सुझाव</SectionTitle>
      <Card>
        <Field
          label="सुझाव" hideLabel placeholder="अपना सुझाव यहाँ लिखें" value={form.text} onChangeText={set('text')} maxLength={2000}
          multiline style={styles.text} error={showErrors && !text ? MSG.noText : undefined}
        />
      </Card>
      <SectionTitle>संपर्क (वैकल्पिक)</SectionTitle>
      <Card style={styles.group}>
        <Field label="आपका नाम" hideLabel placeholder="आपका नाम (वैकल्पिक)" value={form.name} onChangeText={set('name')} maxLength={200} autoComplete="name" />
        <Field
          label="आपका मोबाइल नंबर" hideLabel placeholder="आपका मोबाइल नंबर (वैकल्पिक)" value={form.mobile} onChangeText={set('mobile')}
          maxLength={20} keyboardType="phone-pad" autoComplete="tel" error={showErrors && mobile === null ? MSG.badMobile : undefined}
        />
      </Card>
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      <Button label="सुझाव भेजें" onPress={() => void send()} busy={busy} style={styles.send} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: 12, paddingBottom: 12, gap: 10 },
  group: { gap: 10 },
  text: { minHeight: 150, lineHeight: 24, textAlignVertical: 'top' },
  send: { marginTop: 'auto', minHeight: 50 },
  home: { marginTop: 16, alignSelf: 'stretch' },
});
