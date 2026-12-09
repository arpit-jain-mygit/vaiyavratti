// Sign up: name, place, mobile and email, then the 6-digit code from the email.
// The details are saved before the person is let in, so everyone who signs up has them.
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { requestCode, verifyCode } from '@/api/auth';
import { setApiToken } from '@/api/client';
import { saveRegistration } from '@/api/volunteers';
import { CodeStep, loginStyles as styles } from '@/components/code-step';
import { DetailsFields, EMPTY_DETAILS, registrationOf, type DetailsForm } from '@/components/details-fields';
import { FormPage } from '@/components/form-page';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { EMAIL_PATTERN, messageFor, MSG } from '@/session/login-messages';
import { useSession } from '@/session/session';

export default function SignupScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const [step, setStep] = useState<'details' | 'code'>('details');
  const [form, setForm] = useState<DetailsForm>(EMPTY_DETAILS);
  const [email, setEmail] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [code, setCode] = useState('');
  // Kept once the code is right, so a failed save is retried without a new code
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);
  const fail = (text: string) => setNotice({ text, tone: 'error' });

  const registration = registrationOf(form);
  const emailOk = EMAIL_PATTERN.test(email.trim());

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (err) {
      fail(messageFor(err));
    }
    setBusy(false);
  }

  function sendCode() {
    if (!registration || !emailOk) return setShowErrors(true);
    void run(async () => {
      await requestCode(email.trim());
      setStep('code');
      setNotice({ text: MSG.sent, tone: 'info' });
    });
  }

  function checkCode() {
    if (!token && code.length !== 6) return fail(MSG.badCode);
    void run(async () => {
      const signedToken = token ?? (await verifyCode(email.trim(), code)).token;
      setToken(signedToken);
      setApiToken(signedToken);
      try {
        await saveRegistration(registration!);
      } catch {
        setApiToken(null);
        return fail(MSG.notSaved);
      }
      await signIn(signedToken);
    });
  }

  return (
    <FormPage style={styles.body}>
      <Image source={require('@/assets/logo.png')} style={styles.logo} accessibilityLabel="वैयावृत्ति" />
      {step === 'details' ? (
        <>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>इस अभियान से जुड़ें</AppText>
          <DetailsFields value={form} onChange={setForm} showErrors={showErrors} />
          <Field
            label="ईमेल" value={email} onChangeText={setEmail} onSubmitEditing={sendCode} placeholder="name@example.com"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
            error={showErrors && !emailOk ? MSG.badEmail : undefined}
          />
          <Button label="कोड भेजें" onPress={sendCode} busy={busy} style={styles.button} />
          <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={styles.link}>
            <AppText weight="semibold" style={styles.linkText}>पहले से खाता है? लॉगिन करें</AppText>
          </Pressable>
        </>
      ) : (
        <CodeStep
          email={email.trim()} code={code} setCode={setCode} busy={busy} confirm={checkCode}
          back={() => { setStep('details'); setCode(''); setToken(null); setNotice(null); }}
        />
      )}
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
    </FormPage>
  );
}
