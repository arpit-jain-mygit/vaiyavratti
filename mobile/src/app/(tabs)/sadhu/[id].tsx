// One sadhu or sadhvi: where they are and who to contact
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CopyButton } from '@/components/copy-button';
import { Icon } from '@/components/icon';
import { TopBar } from '@/components/top-bar';
import { AppText, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { SADHUS, TEMPLE, titleLetter, travelLabel, UNCONFIRMED, type Sadhu } from '@/data/sadhus';
import { colors } from '@/theme';

const BACK = { label: 'सूची पर वापस', to: '/directory' } as const;
const openMap = () => void Linking.openURL(TEMPLE.mapUrl);

export default function SadhuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const sadhu = SADHUS.find((s) => s.id === id);
  if (!sadhu) {
    return (
      <>
        <TopBar back={BACK} />
        <View style={styles.body}><Notice tone="error">यह परिचय नहीं मिला।</Notice></View>
      </>
    );
  }
  return (
    <>
      <TopBar back={BACK}>
        <View style={styles.links}>
          <Pressable accessibilityRole="link" hitSlop={12} onPress={() => router.navigate({ pathname: '/request-medicine', params: { sadhu: sadhu.name } })}>
            <AppText weight="semibold" style={styles.ask}>अनुरोध करें</AppText>
          </Pressable>
          <Pressable accessibilityRole="link" accessibilityLabel="DJCHC मंदिर का नक्शा खोलें" hitSlop={12} onPress={openMap}>
            <Icon name="map" color={colors.white} size={16} />
          </Pressable>
        </View>
      </TopBar>
      {/* The key opens each profile from the top, with the address closed */}
      <Profile key={id} sadhu={sadhu} />
    </>
  );
}

function Profile({ sadhu }: { sadhu: Sadhu }) {
  const { contact } = sadhu;
  const [fullAddress, setFullAddress] = useState(false);
  const city = sadhu.city ?? UNCONFIRMED;
  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      {sadhu.photo ? (
        <View style={styles.photo}><Image source={sadhu.photo} style={styles.fill} contentFit="contain" accessibilityLabel={sadhu.name} /></View>
      ) : (
        <LinearGradient colors={['#cfe3df', '#eee3c9']} style={styles.noPhoto}>
          <AppText weight="bold" style={styles.letter}>{titleLetter(sadhu)}</AppText>
        </LinearGradient>
      )}
      <AppText weight="bold" accessibilityRole="header" style={styles.name}>{sadhu.name}</AppText>
      <AppText style={styles.place}>{city} · {travelLabel(sadhu)}</AppText>

      <View style={styles.cards}>
        <View style={styles.card}>
          <View style={styles.between}>
            <AppText weight="semibold" style={styles.key}>वर्तमान स्थान</AppText>
            <CopyButton text={TEMPLE.address} label="पता कॉपी करें" />
          </View>
          <AppText>{city}</AppText>
          <View style={styles.address}>
            <Pressable accessibilityRole="link" accessibilityLabel="नक्शे पर खोलें" hitSlop={10} onPress={openMap}>
              <Icon name="map" color={colors.green} size={16} />
            </Pressable>
            <View style={styles.fill}>
              <AppText weight="semibold" numberOfLines={fullAddress ? undefined : 1} style={styles.strong}>{TEMPLE.address}</AppText>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setFullAddress(!fullAddress)} style={styles.more}>
                <AppText weight="semibold" style={styles.moreText}>{fullAddress ? 'कम पढ़ें' : 'और पढ़ें'}</AppText>
              </Pressable>
            </View>
          </View>
          <Pressable accessibilityRole="link" accessibilityLabel="नक्शे पर खोलें" onPress={openMap}>
            <Image source={require('@/assets/map-djchc.jpg')} style={styles.map} contentFit="contain" />
          </Pressable>
        </View>

        <View style={styles.card}>
          <AppText weight="semibold" style={styles.key}>प्रतिनिधि</AppText>
          {contact ? (
            <>
              <View style={styles.contact}>
                <AppText>{contact.name}</AppText>
                <Pressable
                  accessibilityRole="link" accessibilityLabel="प्रतिनिधि को फ़ोन करें" hitSlop={8}
                  onPress={() => void Linking.openURL(`tel:${contact.phone}`)} style={styles.call}
                >
                  <Icon name="phone" color={colors.green} size={16} />
                </Pressable>
              </View>
              <View style={[styles.between, styles.phone]}>
                <AppText weight="semibold" style={styles.strong}>{formatMobile(contact.phone)}</AppText>
                <CopyButton text={formatMobile(contact.phone)} label="नंबर कॉपी करें" />
              </View>
            </>
          ) : (
            <AppText>{UNCONFIRMED}</AppText>
          )}
        </View>

        <View style={styles.card}>
          <AppText weight="semibold" style={styles.key}>अंतिम स्थान अपडेट</AppText>
          <AppText>{UNCONFIRMED}</AppText>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ask: { color: colors.white, fontSize: 14 },
  body: { padding: 16 },
  photo: { height: 150, borderRadius: 18, overflow: 'hidden', backgroundColor: '#efebe1' },
  noPhoto: { height: 130, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.green, fontSize: 44 },
  name: { fontSize: 22, marginTop: 14, marginBottom: 4 },
  place: { fontSize: 14, color: colors.muted, marginBottom: 12 },
  cards: { gap: 10 },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  key: { fontSize: 13, color: colors.muted },
  address: { flexDirection: 'row', gap: 8, marginTop: 4 },
  strong: { fontSize: 14 },
  more: { alignSelf: 'flex-start', marginTop: 4 },
  moreText: { fontSize: 13, color: colors.green },
  map: { width: '100%', height: 120, marginTop: 8 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  call: { borderWidth: 1, borderColor: colors.green, borderRadius: 8, padding: 6 },
  phone: { marginTop: 4 },
});
