// Sign up: the join form under the logo, and a way to log in instead
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { loginStyles as styles } from '@/components/code-step';
import { FormPage } from '@/components/form-page';
import { JoinForm } from '@/components/join-form';
import { Card, Emblem } from '@/components/rich';
import { AppText } from '@/components/ui';

export default function SignupScreen() {
  const router = useRouter();
  return (
    <FormPage style={styles.body}>
      <Emblem />
      <Card style={styles.card}>
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>इस अभियान से जुड़ें</AppText>
        <JoinForm />
        <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={styles.link}>
          <AppText weight="semibold" style={styles.linkText}>पहले से खाता है? लॉगिन करें</AppText>
        </Pressable>
      </Card>
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/about')} style={styles.link}>
        <AppText weight="semibold" style={styles.linkText}>हमारा उद्देश्य जानें</AppText>
      </Pressable>
    </FormPage>
  );
}
