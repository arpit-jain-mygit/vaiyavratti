// One sadhu or sadhvi: where they are, who to contact, and a button to ask for seva
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { CopyButton } from '@/components/copy-button';
import { AppText, Button, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { SADHUS, TEMPLE, travelLabel } from '@/data/sadhus';
import { colors } from '@/theme';

const UNCONFIRMED = 'जाँच बाकी';

export default function SadhuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const sadhu = SADHUS.find((s) => s.id === id);
  if (!sadhu) return <View style={styles.body}><Notice tone="error">यह परिचय नहीं मिला।</Notice></View>;
  const { contact } = sadhu;
  const openMap = () => void Linking.openURL(TEMPLE.mapUrl);

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <View style={styles.top}>
        <Avatar name={sadhu.name} photo={sadhu.photo} size={128} />
        <AppText weight="bold" accessibilityRole="header" style={styles.name}>{sadhu.name}</AppText>
        <AppText style={styles.muted}>{sadhu.city ?? `शहर: ${UNCONFIRMED}`} · {travelLabel(sadhu)}</AppText>
      </View>

      <Button label="अनुरोध करें" onPress={() => router.push({ pathname: '/request', params: { sadhu: sadhu.name } })} />

      <View style={styles.card}>
        <AppText style={styles.key}>वर्तमान स्थान</AppText>
        <View style={styles.row}>
          <AppText selectable style={styles.fill}>{TEMPLE.address}</AppText>
          <CopyButton text={TEMPLE.address} label="पता कॉपी करें" />
        </View>
        <Pressable accessibilityRole="link" accessibilityLabel="नक्शे में देखें" onPress={openMap}>
          <Image source={require('@/assets/map-djchc.jpg')} style={styles.map} contentFit="cover" />
        </Pressable>
        <Button label="नक्शा खोलें" kind="outline" onPress={openMap} />
      </View>

      <View style={styles.card}>
        <AppText style={styles.key}>प्रतिनिधि</AppText>
        {contact ? (
          <>
            <View style={styles.row}>
              <View style={styles.fill}>
                <AppText weight="semibold">{contact.name}</AppText>
                <AppText selectable>{formatMobile(contact.phone)}</AppText>
              </View>
              <CopyButton text={contact.phone} label="फ़ोन नंबर कॉपी करें" />
            </View>
            <Button label="फ़ोन करें" kind="outline" onPress={() => void Linking.openURL(`tel:${contact.phone}`)} />
          </>
        ) : (
          <AppText>{UNCONFIRMED}</AppText>
        )}
      </View>

      <View style={styles.card}>
        <AppText style={styles.key}>अंतिम अपडेट</AppText>
        <AppText>{UNCONFIRMED}</AppText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { padding: 16, gap: 14, paddingBottom: 32 },
  top: { alignItems: 'center', gap: 4 },
  name: { fontSize: 20, lineHeight: 32, textAlign: 'center', marginTop: 8 },
  muted: { color: colors.muted },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 8 },
  key: { fontSize: 13, color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  map: { width: '100%', aspectRatio: 900 / 543, borderRadius: 10 },
});
