// Who is signed in, and log out
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Role } from '@/api/auth';
import { AppText, Button } from '@/components/ui';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const ROLE_NAMES: Record<Role, string> = {
  platform_admin: 'प्लेटफ़ॉर्म एडमिन',
  sadhu_pratinidhi: 'साधु प्रतिनिधि',
  aushadhi_admin: 'औषधि एडमिन',
};

export default function ProfileScreen() {
  const { info, refresh, signOut } = useSession();
  const [busy, setBusy] = useState(false);
  return (
    <View style={styles.body}>
      {info ? (
        <View style={styles.card}>
          <AppText style={styles.key}>ईमेल</AppText>
          <AppText weight="semibold" selectable>{info.email}</AppText>
          {info.role ? (
            <>
              <AppText style={[styles.key, styles.gap]}>भूमिका</AppText>
              <AppText weight="semibold">{ROLE_NAMES[info.role]}</AppText>
            </>
          ) : null}
        </View>
      ) : (
        <Button label="प्रोफ़ाइल फिर से लोड करें" kind="outline" onPress={() => void refresh()} />
      )}
      <Button label="लॉग आउट" kind="danger" busy={busy} onPress={() => { setBusy(true); void signOut(); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, gap: 14 },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14 },
  key: { fontSize: 13, color: colors.muted },
  gap: { marginTop: 10 },
});
