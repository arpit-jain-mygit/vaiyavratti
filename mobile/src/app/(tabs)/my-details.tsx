// The person's own name, place and mobile, given at sign-up. They can change them here.
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { myRegistration, saveRegistration } from '@/api/volunteers';
import { DetailsFields, detailsFormOf, EMPTY_DETAILS, registrationOf, type DetailsForm } from '@/components/details-fields';
import { FormPage } from '@/components/form-page';
import { Button, Field, Notice } from '@/components/ui';
import { useSession } from '@/session/session';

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
    <FormPage>
      <DetailsFields value={form} onChange={(next) => { touched.current = true; setForm(next); }} showErrors={showErrors} />
      {/* The server always uses the email of the login, so it cannot be changed here */}
      <Field label="ईमेल" value={info?.email ?? ''} editable={false} />
      {result === 'failed' ? <Notice tone="error">जानकारी दर्ज नहीं हुई। कुछ देर बाद फिर कोशिश करें।</Notice> : null}
      {result === 'saved' ? <Notice tone="info">आपकी जानकारी सहेज दी गई है।</Notice> : null}
      <Button label="जानकारी सहेजें" onPress={() => void save()} busy={busy} style={styles.save} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  save: { marginTop: 'auto' },
});
