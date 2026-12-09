// The person's own name, place and mobile, given at sign-up. They can change them here.
import { useEffect, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { myRegistration, saveRegistration } from '@/api/volunteers';
import { DetailsFields, detailsFormOf, EMPTY_DETAILS, registrationOf, type DetailsForm } from '@/components/details-fields';
import { FormPage } from '@/components/form-page';
import { Card, Mandala, Reveal } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

export default function MyDetailsScreen() {
  const { info } = useSession();
  const [form, setForm] = useState<DetailsForm>(EMPTY_DETAILS);
  // Typing before the saved details arrive keeps what was typed
  const touched = useRef(false);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'saved' | 'failed' | null>(null);

  useEffect(() => {
    myRegistration().then(
      (saved) => {
        if (saved && !touched.current) setForm(detailsFormOf(saved));
      },
      () => {}, // Without an answer the form stays empty and still works
    );
  }, []);

  async function save() {
    if (busy) return;
    setResult(null);
    const registration = registrationOf(form);
    if (!registration) return setShowErrors(true);
    setBusy(true);
    try {
      await saveRegistration(registration);
      setShowErrors(false);
      setResult('saved');
    } catch {
      setResult('failed');
    }
    setBusy(false);
  }

  return (
    <FormPage style={styles.page}>
      <Reveal>
        <LinearGradient
          colors={[colors.greenLight, colors.green, colors.greenDeep]} locations={[0, 0.55, 1]}
          start={{ x: 0.9, y: 0 }} end={{ x: 0.1, y: 1 }} style={styles.profile}
        >
          <Mandala color={colors.goldLight} style={styles.mandala} />
          <View style={styles.initial}><AppText weight="bold" style={styles.initialText}>{(form.name.trim() || info?.email || '?')[0].toUpperCase()}</AppText></View>
          <View style={styles.fill}>
            <AppText weight="bold" numberOfLines={1} style={styles.name}>{form.name.trim() || 'जय जिनेन्द्र'}</AppText>
            <AppText numberOfLines={1} style={styles.email}>{info?.email ?? ''}</AppText>
          </View>
        </LinearGradient>
      </Reveal>
      <Reveal order={1}>
        <Card style={styles.group}>
          <DetailsFields value={form} onChange={(next) => { touched.current = true; setForm(next); }} showErrors={showErrors} />
          {/* The server always uses the email of the login, so it cannot be changed here */}
          <Field label="ईमेल" value={info?.email ?? ''} editable={false} style={styles.locked} />
        </Card>
      </Reveal>
      {result === 'failed' ? <Notice tone="error">जानकारी दर्ज नहीं हुई। कुछ देर बाद फिर कोशिश करें।</Notice> : null}
      {result === 'saved' ? <Notice tone="info">आपकी जानकारी सहेज दी गई है।</Notice> : null}
      <Button label="जानकारी सहेजें" onPress={() => void save()} busy={busy} style={styles.save} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { gap: 14 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, padding: 16, overflow: 'hidden', boxShadow: '0 8px 20px rgba(45,90,61,0.25)' },
  mandala: { right: -50, top: -60, width: 170, height: 170, opacity: 0.25 },
  initial: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.goldLight,
  },
  initialText: { fontSize: 22, color: colors.gold },
  name: { fontSize: 18, color: colors.white },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  group: { gap: 12 },
  locked: { backgroundColor: colors.cream, color: colors.muted },
  save: { marginTop: 'auto' },
});
