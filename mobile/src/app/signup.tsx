// Sign up: the join form under a small logo, a way to log in instead, and the vision page. Fits one screen.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { loginStyles } from '@/components/code-step';
import { FormPage } from '@/components/form-page';
import { JoinForm } from '@/components/join-form';
import { Card, Emblem } from '@/components/rich';
import { AppText } from '@/components/ui';
import { colors } from '@/theme';

export default function SignupScreen() {
  const router = useRouter();
  return (
    <FormPage style={styles.body}>
      <Emblem small />
      <Card style={styles.card}>
        <AppText weight="bold" accessibilityRole="header" style={loginStyles.title}>इस अभियान से जुड़ें</AppText>
        <JoinForm />
        <View style={styles.links}>
          <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={styles.link}>
            <AppText weight="semibold" style={loginStyles.linkText}>लॉगिन करें</AppText>
          </Pressable>
          <AppText style={styles.dot}>·</AppText>
          <Pressable accessibilityRole="link" onPress={() => router.navigate('/about')} style={styles.link}>
            <AppText weight="semibold" style={loginStyles.linkText}>हमारा उद्देश्य जानें</AppText>
          </Pressable>
        </View>
      </Card>
    </FormPage>
  );
}

const styles = StyleSheet.create({
  body: { ...loginStyles.body, paddingTop: 4, gap: 8 },
  card: { ...loginStyles.card, gap: 10, paddingVertical: 16 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
  link: { paddingVertical: 6, paddingHorizontal: 6 },
  dot: { color: colors.muted },
});
