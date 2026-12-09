// Explains what deleting the account removes, then does it. Both app stores require this option.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
    <ScrollView contentContainerStyle={styles.body}>
      <AppText weight="bold" accessibilityRole="header" style={styles.title}>क्या आप अपना खाता हटाना चाहते हैं?</AppText>
      {info ? <AppText style={styles.muted}>{info.email}</AppText> : null}
      <View style={styles.card}>
        <AppText weight="semibold">यह सब हमेशा के लिए हट जाएगा:</AppText>
        {REMOVED.map((text) => <AppText key={text}>• {text}</AppText>)}
      </View>
      <AppText>इसे वापस नहीं लाया जा सकता।</AppText>
      {failed ? <Notice tone="error">खाता हटाने की पुष्टि नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice> : null}
      <Button label="हाँ, मेरा खाता हटाएँ" kind="danger" busy={busy} onPress={() => void remove()} />
      <Button label="रद्द करें" kind="outline" onPress={() => router.navigate('/')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, gap: 14 },
  title: { fontSize: 18, lineHeight: 30 },
  muted: { color: colors.muted },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 8 },
});
