// The second step of login and sign-up: the 6-digit code from the email
import { Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { AppText, Button, Field } from './ui';

interface Props {
  email: string;
  code: string;
  setCode: (code: string) => void;
  busy: boolean;
  confirm: () => void;
  back: () => void;
}

export function CodeStep({ email, code, setCode, busy, confirm, back }: Props) {
  return (
    <>
      <AppText weight="bold" accessibilityRole="header" style={loginStyles.title}>कोड डालें</AppText>
      <AppText style={loginStyles.hint}><AppText weight="bold" style={loginStyles.hint}>{email}</AppText> पर भेजा गया 6 अंकों का कोड लिखें।</AppText>
      <AppText weight="bold" style={loginStyles.label}>कोड</AppText>
      <Field
        // Digits only, so a pasted code with spaces or dashes still works
        key="code" label="कोड" hideLabel value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))} onSubmitEditing={confirm}
        placeholder="000000" keyboardType="number-pad" autoComplete="one-time-code" autoFocus style={[loginStyles.field, styles.code]}
      />
      <Button label="पुष्टि करें" onPress={confirm} busy={busy} style={loginStyles.button} />
      <Pressable accessibilityRole="button" onPress={back} style={loginStyles.link}>
        <AppText weight="semibold" style={loginStyles.linkText}>ईमेल बदलें या कोड दोबारा माँगें</AppText>
      </Pressable>
    </>
  );
}

export const loginStyles = StyleSheet.create({
  body: { paddingVertical: 28, paddingHorizontal: 22 },
  logo: { width: 132, height: 132, alignSelf: 'center', marginTop: 4 },
  title: { fontSize: 22, marginTop: 8 },
  hint: { fontSize: 14, lineHeight: 21, color: colors.muted },
  label: { fontSize: 13, marginTop: 6 },
  field: { paddingHorizontal: 14, fontSize: 16 },
  button: { marginTop: 8 },
  link: { alignSelf: 'center', padding: 8 },
  linkText: { fontSize: 14, color: colors.green },
});

const styles = StyleSheet.create({
  code: { fontSize: 22, letterSpacing: 8, textAlign: 'center' },
});
