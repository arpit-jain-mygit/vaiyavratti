// Explains what deleting the account removes, then does it. Both app stores require this option.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icon';
import { Card, IconBadge, Reveal } from '@/components/rich';
import { AppText, Button, Notice } from '@/components/ui';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const REMOVED = [
  'आपके सभी अनुरोध, वे भी जो अभी पूरे नहीं हुए हैं',
  'अभियान से जुड़ने की जानकारी: नाम, शहर और मोबाइल नंबर',
  'आपकी भूमिका, अगर आप एडमिन या प्रतिनिधि हैं',
  'सभी फ़ोन और ब्राउज़र पर आपका लॉगिन',
];

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { info, deleteAccount } = useSession();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      // On success the login screen replaces this one
      await deleteAccount();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <Reveal style={styles.top}>
        <IconBadge name="alert" tone="red" size={56} />
        <AppText weight="bold" accessibilityRole="header" style={styles.title}>क्या आप अपना खाता हटाना चाहते हैं?</AppText>
        {info ? <AppText style={styles.muted}>{info.email}</AppText> : null}
      </Reveal>
      <Reveal order={1}>
        <Card style={styles.card}>
          <AppText weight="semibold">यह सब हमेशा के लिए हट जाएगा:</AppText>
          {REMOVED.map((text) => (
            <View key={text} style={styles.item}>
              <View style={styles.dot} />
              <AppText style={styles.fill}>{text}</AppText>
            </View>
          ))}
        </Card>
      </Reveal>
      <View style={styles.warning}>
        <Icon name="alert" color={colors.errorText} size={16} />
        <AppText weight="semibold" style={styles.warningText}>इसे वापस नहीं लाया जा सकता।</AppText>
      </View>
      {failed ? <Notice tone="error">खाता हटाने की पुष्टि नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice> : null}
      <Button label="हाँ, मेरा खाता हटाएँ" kind="danger" busy={busy} onPress={() => void remove()} />
      <Button label="रद्द करें" kind="outline" onPress={() => router.navigate('/')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, gap: 14 },
  fill: { flex: 1 },
  top: { alignItems: 'center', gap: 4, paddingTop: 8 },
  title: { fontSize: 18, lineHeight: 30, textAlign: 'center', marginTop: 6 },
  muted: { color: colors.muted },
  card: { gap: 10, borderLeftWidth: 4, borderLeftColor: colors.errorText },
  item: { flexDirection: 'row', gap: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 9, backgroundColor: colors.errorText },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 12, backgroundColor: colors.errorSoft },
  warningText: { flex: 1, color: colors.errorText },
});
