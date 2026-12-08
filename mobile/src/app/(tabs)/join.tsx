// Join as a volunteer. The email comes from the sign-in, so the form does not ask for it.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { myRegistration, saveRegistration } from '@/api/volunteers';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { formatMobile, parseMobile } from '@/data/mobile-number';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'new' | 'registered';

export default function JoinScreen() {
  const { info } = useSession();
  const [state, setState] = useState<State>('loading');
  const [form, setForm] = useState({ name: '', city: '', mobile: '' });
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'saved' | 'failed' | null>(null);

  const load = useCallback(async () => {
    try {
      const saved = await myRegistration();
      if (saved) setForm({ ...saved, mobile: formatMobile(saved.mobile) });
      setState(saved ? 'registered' : 'new');
    } catch {
      setState('failed');
    }
  }, []);
  // Only once: loading again on each visit would erase what the person is typing
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the server answers
    void load();
  }, [load]);

  if (state === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state === 'failed') {
    return (
      <View style={styles.body}>
        <Notice tone="error">जानकारी लोड नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState('loading'); void load(); }} />
      </View>
    );
  }

  const mobile = parseMobile(form.mobile);
  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setResult(null);
  };

  async function save() {
    if (busy) return;
    setResult(null);
    if (!form.name.trim() || !form.city.trim() || !mobile) {
      setShowErrors(true);
      return;
    }
    setBusy(true);
    try {
      await saveRegistration({ name: form.name.trim(), city: form.city.trim(), mobile });
      setState('registered');
      setResult('saved');
    } catch {
      setResult('failed');
    }
    setBusy(false);
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <AppText style={styles.muted}>
          {state === 'registered' ? 'आप इस अभियान से जुड़े हुए हैं। जानकारी बदलनी हो तो यहाँ बदलें।' : 'तीन जानकारी दें। कोई शुल्क नहीं।'}
        </AppText>
        <Field
          label="पूरा नाम" value={form.name} onChangeText={set('name')} maxLength={200} autoComplete="name"
          error={showErrors && !form.name.trim() ? 'अपना नाम लिखें।' : undefined}
        />
        <Field
          label="शहर" value={form.city} onChangeText={set('city')} maxLength={100}
          error={showErrors && !form.city.trim() ? 'शहर का नाम लिखें।' : undefined}
        />
        <Field
          label="मोबाइल नंबर" value={form.mobile} onChangeText={set('mobile')} maxLength={20} keyboardType="phone-pad" autoComplete="tel"
          error={showErrors && !mobile ? '10 अंकों का मोबाइल नंबर लिखें।' : undefined}
        />
        {info ? <AppText style={styles.muted}>ईमेल: {info.email}</AppText> : null}
        {result === 'saved' ? <Notice>जानकारी दर्ज हो गई। धन्यवाद!</Notice> : null}
        {result === 'failed' ? <Notice tone="error">जानकारी दर्ज नहीं हुई। कुछ देर बाद फिर कोशिश करें।</Notice> : null}
        <Button label={state === 'registered' ? 'बदलाव सहेजें' : 'पंजीकरण करें'} onPress={() => void save()} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { marginTop: 60 },
  body: { padding: 16, gap: 14 },
  muted: { fontSize: 14, color: colors.muted },
});
