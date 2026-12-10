// Our vision: why Vaiyavratti exists, what it does, and a way to the sign-up page. Open to everyone, signed in or not,
// so it can be shared as a link or a QR code. Laid out to fit one phone screen.
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormPage } from '@/components/form-page';
import { type IconName } from '@/components/icon';
import { INTRO_MS, LaunchSplash } from '@/components/launch-splash';
import { Card, IconBadge, Mandala, Reveal, SectionTitle } from '@/components/rich';
import { AppText, Button } from '@/components/ui';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const WORK: { icon: IconName; title: string; tone: 'green' | 'gold' }[] = [
  { icon: 'map', title: 'विहार की जानकारी', tone: 'green' },
  { icon: 'heart', title: 'सेवा के अनुरोध', tone: 'gold' },
  { icon: 'people', title: 'सेवाभावी श्रावक', tone: 'green' },
];

const VALUES = ['श्रद्धा', 'विनय', 'निःस्वार्थ सेवा', 'सबका साथ'];

export default function AboutScreen() {
  const router = useRouter();
  const { status } = useSession();
  const joined = status === 'signedIn';
  // Each time the page opens: the logo, animated, for two seconds, then the page
  const [intro, setIntro] = useState(true);
  useFocusEffect(useCallback(() => setIntro(true), []));
  const endIntro = useCallback(() => setIntro(false), []);

  return (
    <View style={styles.page}>
      <FormPage style={styles.body}>
        <Reveal>
          <LinearGradient
            colors={[colors.greenLight, colors.green, colors.greenDeep]} locations={[0, 0.55, 1]}
            start={{ x: 0.9, y: 0 }} end={{ x: 0.1, y: 1 }} style={styles.banner}
          >
            <Mandala color={colors.goldLight} style={styles.bannerMandala} />
            <AppText weight="semibold" style={styles.kicker}>हमारा सपना</AppText>
            <AppText weight="display" accessibilityRole="header" style={styles.vision}>
              कोई भी साधु-साध्वी कहीं भी हों, उनकी हर आवश्यकता समय पर, श्रद्धा और विनय के साथ पूरी हो।
            </AppText>
          </LinearGradient>
        </Reveal>
  
        <Reveal order={1}>
          <Card style={styles.gap}>
            <AppText style={styles.para}>
              जैन साधु-साध्वी निरंतर विहार करते हैं। मार्ग में आहार, औषधि, शास्त्र और अन्य आवश्यकताओं के लिए उन्हें स्थानीय
              श्रावकों के सहयोग की आवश्यकता होती है। <AppText weight="bold" style={styles.para}>वैयावृत्ति</AppText> इस सहयोग को
              सही समय पर, सही जगह पहुँचाने का एक सरल माध्यम है।
            </AppText>
            <View style={styles.quote}>
              <AppText weight="display" style={styles.quoteText}>वैयावृत्य छह आभ्यंतर तपों में से एक है।</AppText>
              <AppText style={styles.quoteNote}>सेवा स्वयं एक साधना है।</AppText>
            </View>
          </Card>
        </Reveal>
  
        <Reveal order={2}><SectionTitle>हम क्या करते हैं</SectionTitle></Reveal>
        <View style={styles.work}>
          {WORK.map((item, i) => (
            <Reveal key={item.title} order={3 + i} style={styles.fill}>
              <Card style={styles.workCard}>
                <IconBadge name={item.icon} tone={item.tone} size={36} />
                <AppText weight="semibold" style={styles.workText}>{item.title}</AppText>
              </Card>
            </Reveal>
          ))}
        </View>
  
        <Reveal order={6}><SectionTitle>हमारे मूल्य</SectionTitle></Reveal>
        <Reveal order={7}>
          <View style={styles.values}>
            {VALUES.map((v) => (
              <View key={v} style={styles.value}><AppText weight="semibold" style={styles.valueText}>{v}</AppText></View>
            ))}
          </View>
        </Reveal>
  
        <Reveal order={8}>
          <Card style={styles.join}>
            <IconBadge name={joined ? 'check' : 'join'} tone={joined ? 'green' : 'gold'} />
            <View style={styles.fill}>
              <AppText weight="bold" style={styles.joinTitle}>{joined ? 'आप इस अभियान से जुड़े हुए हैं' : 'आप भी जुड़ें'}</AppText>
              <AppText style={styles.small}>{joined ? 'इस पेज को अपने परिचितों के साथ साझा करें।' : 'चार जानकारी दें। कोई शुल्क नहीं।'}</AppText>
            </View>
            {joined
              ? <Button label="होम पर जाएँ" kind="outline" onPress={() => router.navigate('/')} style={styles.joinButton} />
              : <Button label="अभी जुड़ें" onPress={() => router.navigate('/signup')} style={styles.joinButton} />}
          </Card>
        </Reveal>
      </FormPage>
      {intro ? <LaunchSplash onDone={endIntro} ms={INTRO_MS} animated inPage /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  fill: { flex: 1 },
  body: { paddingTop: 12, paddingBottom: 16, gap: 10 },
  banner: { borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18, overflow: 'hidden' },
  bannerMandala: { right: -50, top: -50, width: 180, height: 180, opacity: 0.25 },
  kicker: { color: colors.goldLight, fontSize: 13 },
  vision: { color: colors.white, fontSize: 18, lineHeight: 30, marginTop: 4 },
  gap: { gap: 10 },
  para: { fontSize: 14, lineHeight: 23 },
  quote: {
    paddingHorizontal: 12, paddingVertical: 8, borderLeftWidth: 3, borderLeftColor: colors.gold,
    backgroundColor: colors.goldSoft, borderTopRightRadius: 10, borderBottomRightRadius: 10,
  },
  quoteText: { fontSize: 15, color: colors.text },
  quoteNote: { fontSize: 12, color: colors.muted },
  work: { flexDirection: 'row', gap: 8 },
  workCard: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 6 },
  workText: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  small: { fontSize: 12.5, lineHeight: 18, color: colors.muted },
  values: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  value: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.goldLight },
  valueText: { fontSize: 13, color: colors.gold },
  join: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  joinTitle: { fontSize: 15 },
  joinButton: { minHeight: 44, paddingHorizontal: 14 },
});
