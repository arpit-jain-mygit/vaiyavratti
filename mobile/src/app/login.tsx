// Login in two steps: type your email, then the 6-digit code from the email. New people sign up instead.
import { Card, Emblem } from '@/components/rich';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { requestCode, verifyCode } from '@/api/auth';
import { CodeStep, loginStyles as styles } from '@/components/code-step';
import { FormPage } from '@/components/form-page';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { EMAIL_PATTERN, messageFor, MSG } from '@/session/login-messages';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { endedBy, signIn } = useSession();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' } | null>(
    endedBy === 'expired' ? { text: MSG.expired, tone: 'error' } : endedBy === 'deleted' ? { text: MSG.deleted, tone: 'info' } : null,
  );
  const fail = (text: string) => setNotice({ text, tone: 'error' });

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
    if (!EMAIL_PATTERN.test(email.trim())) return fail(MSG.badEmail);
    void run(async () => {
      await requestCode(email.trim());
      setStep('code');
      setNotice({ text: MSG.sent, tone: 'info' });
    });
  }

  function checkCode() {
    if (code.length !== 6) return fail(MSG.badCode);
    void run(async () => {
      const { token } = await verifyCode(email.trim(), code);
      await signIn(token);
    });
  }

  return (
    <FormPage style={styles.body}>
      <Emblem />
      <Card style={styles.card}>
      {step === 'email' ? (
        <>
          <AppText weight="bold" accessibilityRole="header" style={styles.title}>अपना ईमेल लिखें</AppText>
          <AppText style={styles.hint}>हम आपके ईमेल पर 6 अंकों का कोड भेजेंगे।</AppText>
          <AppText weight="bold" style={styles.label}>ईमेल</AppText>
          <Field
            key="email" label="ईमेल" hideLabel value={email} onChangeText={setEmail} onSubmitEditing={sendCode} style={styles.field}
            placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
          />
          <Button label="कोड भेजें" onPress={sendCode} busy={busy} style={styles.button} />
          <Pressable accessibilityRole="link" onPress={() => router.replace('/signup')} style={styles.link}>
            <AppText style={[styles.linkText, { color: colors.muted }]}>क्या आप नए हैं? <AppText weight="semibold" style={styles.linkText}>इस पावन अभियान से जुड़ें</AppText></AppText>
          </Pressable>
        </>
      ) : (
        <CodeStep
          email={email.trim()} code={code} setCode={setCode} busy={busy} confirm={checkCode}
          back={() => { setStep('email'); setCode(''); setNotice(null); }}
        />
      )}
      </Card>
      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/about')} style={styles.link}>
        <AppText weight="semibold" style={styles.linkText}>हमारा उद्देश्य जानें</AppText>
      </Pressable>
    </FormPage>
  );
}
