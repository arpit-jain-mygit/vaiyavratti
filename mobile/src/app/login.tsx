// Login in two steps: type your email, then the 6-digit code from the email
import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { requestCode, verifyCode } from '@/api/auth';
import { ApiError } from '@/api/client';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { useSession } from '@/session/session';

const MSG = {
  sent: 'कोड आपके ईमेल पर भेज दिया गया है।',
  badEmail: 'कृपया सही ईमेल लिखें।',
  wait: 'कृपया एक मिनट बाद फिर से कोड माँगें।',
  wrongCode: 'कोड सही नहीं है या उसकी समय सीमा खत्म हो गई है।',
  locked: 'बहुत बार गलत कोड डाला गया। नया कोड माँगें।',
  badCode: 'कृपया 6 अंकों का कोड लिखें।',
  network: 'इंटरनेट में दिक्कत है। कुछ देर बाद फिर कोशिश करें।',
  server: 'अभी लॉगिन नहीं हो पा रहा है। कुछ देर बाद फिर कोशिश करें।',
  expired: 'आपका लॉगिन समाप्त हो गया है। फिर से लॉगिन करें। अगर आप अनुरोध भेज रहे थे, तो उसे दोबारा भेजें।',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// What to tell the person for each answer from the server
function messageFor(err: unknown): string {
  const byStatus: Record<number, string> = { 0: MSG.network, 401: MSG.wrongCode, 422: MSG.badEmail, 423: MSG.locked, 429: MSG.wait };
  return (err instanceof ApiError && byStatus[err.status]) || MSG.server;
}

export default function LoginScreen() {
  const { expired, signIn } = useSession();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' } | null>(
    expired ? { text: MSG.expired, tone: 'error' } : null,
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
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Image source={require('@/assets/logo.png')} style={styles.logo} accessibilityLabel="वैयावृत्ति" />
        {step === 'email' ? (
          <>
            <AppText weight="bold" accessibilityRole="header" style={styles.title}>अपना ईमेल लिखें</AppText>
            <AppText>हम आपके ईमेल पर 6 अंकों का कोड भेजेंगे।</AppText>
            <Field
              key="email" label="ईमेल" value={email} onChangeText={setEmail} onSubmitEditing={sendCode}
              placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
            />
            <Button label="कोड भेजें" onPress={sendCode} busy={busy} />
          </>
        ) : (
          <>
            <AppText weight="bold" accessibilityRole="header" style={styles.title}>कोड डालें</AppText>
            <AppText>{email.trim()} पर भेजा गया 6 अंकों का कोड लिखें।</AppText>
            <Field
              // Digits only, so a pasted code with spaces or dashes still works
              key="code" label="कोड" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))} onSubmitEditing={checkCode}
              placeholder="000000" keyboardType="number-pad" autoComplete="one-time-code" autoFocus style={styles.code}
            />
            <Button label="पुष्टि करें" onPress={checkCode} busy={busy} />
            <Button
              label="ईमेल बदलें या कोड दोबारा माँगें" kind="outline"
              onPress={() => { setStep('email'); setCode(''); setNotice(null); }}
            />
          </>
        )}
        {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { padding: 22, gap: 14 },
  logo: { width: 150, height: 150, borderRadius: 75, alignSelf: 'center' },
  title: { fontSize: 22 },
  code: { fontSize: 22, letterSpacing: 8, textAlign: 'center' },
});
