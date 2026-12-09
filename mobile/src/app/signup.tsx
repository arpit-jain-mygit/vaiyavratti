// Sign up: name, place, mobile and email, and the person is in. No email code for now (it comes later);
// the server only allows this for an email that has not joined, so nobody can enter someone else's account.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { ApiError } from '@/api/client';
import { signUp } from '@/api/volunteers';
import { loginStyles as styles } from '@/components/code-step';
import { DetailsFields, EMPTY_DETAILS, registrationOf, type DetailsForm } from '@/components/details-fields';
import { FormPage } from '@/components/form-page';
import { Card, Emblem } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { EMAIL_PATTERN, messageFor, MSG } from '@/session/login-messages';
import { useSession } from '@/session/session';

export default function SignupScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const [form, setForm] = useState<DetailsForm>(EMPTY_DETAILS);
  const [email, setEmail] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const registration = registrationOf(form);
  const emailOk = EMAIL_PATTERN.test(email.trim());

  async function join() {
    if (busy) return;
    if (!registration || !emailOk) return setShowErrors(true);
    setBusy(true);
    setProblem('');
    try {
      const { token } = await signUp(registration, email.trim());
      await signIn(token);
    } catch (err) {
      setProblem(err instanceof ApiError && err.status === 409 ? MSG.alreadyJoined : messageFor(err));
      setBusy(false);
    }
  }

  return (
    <FormPage style={styles.body}>
      <Emblem />
      <Card style={styles.card}>
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>इस अभियान से जुड़ें</AppText>
        <DetailsFields value={form} onChange={setForm} showErrors={showErrors} />
        <Field
          label="ईमेल" value={email} onChangeText={setEmail} onSubmitEditing={() => void join()} placeholder="name@example.com"
          keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
          error={showErrors && !emailOk ? MSG.badEmail : undefined}
        />
        <Button label="जुड़ें" onPress={() => void join()} busy={busy} style={styles.button} />
        <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={styles.link}>
          <AppText weight="semibold" style={styles.linkText}>पहले से खाता है? लॉगिन करें</AppText>
        </Pressable>
      </Card>
      {problem ? <Notice tone="error">{problem}</Notice> : null}
    </FormPage>
  );
}
