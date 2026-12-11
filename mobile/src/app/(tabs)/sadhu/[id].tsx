// One sadhu or sadhvi: where they are and who to contact
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CopyButton } from '@/components/copy-button';
import { Icon } from '@/components/icon';
import { Card, IconBadge, Mandala, Reveal } from '@/components/rich';
import { TopBar } from '@/components/top-bar';
import { AppText, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { TEMPLE, useSadhus, titleLetter, travelLabel, UNCONFIRMED, type Sadhu } from '@/data/sadhus';
import { colors } from '@/theme';

const BACK = { label: 'सूची पर वापस', to: '/directory' } as const;
const openMap = () => void Linking.openURL(TEMPLE.mapUrl);

export default function SadhuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const sadhu = useSadhus().find((s) => s.id === id);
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
      <Reveal>
        <LinearGradient colors={['#f4e3bd', '#fbf6ea', '#dfeee3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.frame}>
          <Mandala color={colors.gold} style={styles.frameMandala} />
          {sadhu.photo ? (
            <View style={styles.photo}><Image source={sadhu.photo} style={styles.fill} contentFit="contain" accessibilityLabel={sadhu.name} /></View>
          ) : (
            <View style={styles.noPhoto}><AppText weight="bold" style={styles.letter}>{titleLetter(sadhu)}</AppText></View>
          )}
        </LinearGradient>
        <AppText weight="bold" accessibilityRole="header" style={styles.name}>{sadhu.name}</AppText>
        <View style={styles.meta}>
          <View style={[styles.status, { backgroundColor: sadhu.travelling ? colors.goldSoft : colors.greenSoft }]}>
            <AppText weight="semibold" style={{ fontSize: 12.5, color: sadhu.travelling ? colors.gold : colors.green }}>{travelLabel(sadhu)}</AppText>
          </View>
          <AppText style={styles.place}>{city}</AppText>
        </View>
      </Reveal>

      <View style={styles.cards}>
        <Reveal order={1}>
        <Card>
          <View style={styles.between}>
            <View style={styles.heading}>
              <IconBadge name="map" size={30} />
              <AppText weight="semibold" style={styles.key}>वर्तमान स्थान</AppText>
            </View>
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
        </Card>
        </Reveal>

        <Reveal order={2}>
        <Card>
          <View style={styles.heading}>
            <IconBadge name="person" tone="gold" size={30} />
            <AppText weight="semibold" style={styles.key}>प्रतिनिधि</AppText>
          </View>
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
        </Card>
        </Reveal>

        <Reveal order={3}>
        <Card>
          <View style={styles.heading}>
            <IconBadge name="clock" size={30} />
            <AppText weight="semibold" style={styles.key}>अंतिम स्थान अपडेट</AppText>
          </View>
          <AppText>{UNCONFIRMED}</AppText>
        </Card>
        </Reveal>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ask: { color: colors.white, fontSize: 14 },
  body: { padding: 16 },
  frame: { borderRadius: 20, padding: 8, overflow: 'hidden', borderWidth: 1, borderColor: colors.cardLine, boxShadow: '0 6px 18px rgba(122,106,79,0.12)' },
  frameMandala: { right: -50, top: -50, width: 170, height: 170, opacity: 0.12 },
  photo: { height: 124, borderRadius: 14, overflow: 'hidden' },
  noPhoto: { height: 120, alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.green, fontSize: 44 },
  name: { fontSize: 22, marginTop: 10, marginBottom: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  status: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 2 },
  place: { fontSize: 14, color: colors.muted },
  cards: { gap: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  key: { fontSize: 13, color: colors.muted },
  address: { flexDirection: 'row', gap: 8, marginTop: 4 },
  strong: { fontSize: 14 },
  more: { alignSelf: 'flex-start', marginTop: 4 },
  moreText: { fontSize: 13, color: colors.green },
  map: { width: '100%', height: 96, marginTop: 6 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  call: { borderWidth: 1, borderColor: colors.green, borderRadius: 8, padding: 6 },
  phone: { marginTop: 4 },
});
