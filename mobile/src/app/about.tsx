// Our vision: why Vaiyavratti exists, what it does, and a way to the sign-up page. Open to everyone, signed in or not,
// so it can be shared as a link or a QR code.
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FormPage } from '@/components/form-page';
import { type IconName } from '@/components/icon';
import { Card, IconBadge, Mandala, Reveal, SectionTitle } from '@/components/rich';
import { AppText, Button } from '@/components/ui';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const WORK: { icon: IconName; title: string; text: string }[] = [
  { icon: 'map', title: 'विहार की जानकारी', text: 'साधु-साध्वी कहाँ विराजमान हैं और किस ओर विहार है, यह सब एक जगह।' },
  { icon: 'heart', title: 'सेवा के अनुरोध', text: 'आहार-विहार, औषधि, शास्त्र और अन्य आवश्यकताएँ सही लोगों तक तुरंत पहुँचें।' },
  { icon: 'people', title: 'सेवाभावी श्रावक', text: 'हर शहर के सेवा करने वाले लोगों को एक साथ जोड़ना।' },
];

const VALUES = ['श्रद्धा', 'विनय', 'निःस्वार्थ सेवा', 'सबका साथ'];

export default function AboutScreen() {
  const router = useRouter();
  const { status } = useSession();
  const joined = status === 'signedIn';

  return (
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
            जैन साधु-साध्वी निरंतर विहार करते हैं, गाँव-गाँव और शहर-शहर। मार्ग में आहार, औषधि, शास्त्र और अन्य
            आवश्यकताओं के लिए उन्हें स्थानीय श्रावकों के सहयोग की आवश्यकता होती है।
          </AppText>
          <AppText style={styles.para}>
            <AppText weight="bold" style={styles.para}>वैयावृत्ति</AppText> इस सहयोग को सही समय पर, सही जगह पहुँचाने का एक सरल माध्यम है।
          </AppText>
          <View style={styles.quote}>
            <AppText weight="display" style={styles.quoteText}>वैयावृत्य छह आभ्यंतर तपों में से एक है।</AppText>
            <AppText style={styles.quoteNote}>सेवा स्वयं एक साधना है।</AppText>
          </View>
        </Card>
      </Reveal>

      <Reveal order={2}><SectionTitle>हम क्या करते हैं</SectionTitle></Reveal>
      {WORK.map((item, i) => (
        <Reveal key={item.title} order={3 + i}>
          <Card style={styles.row}>
            <IconBadge name={item.icon} tone={i === 1 ? 'gold' : 'green'} />
            <View style={styles.fill}>
              <AppText weight="bold">{item.title}</AppText>
              <AppText style={styles.small}>{item.text}</AppText>
            </View>
          </Card>
        </Reveal>
      ))}

      <Reveal order={6}><SectionTitle>हमारे मूल्य</SectionTitle></Reveal>
      <Reveal order={7}>
        <View style={styles.values}>
          {VALUES.map((v) => (
            <View key={v} style={styles.value}><AppText weight="semibold" style={styles.valueText}>{v}</AppText></View>
          ))}
        </View>
      </Reveal>

      <Reveal order={8}>
        {joined ? (
          <Card style={[styles.gap, styles.joined]}>
            <IconBadge name="check" />
            <AppText weight="bold" style={[styles.joinTitle, styles.center]}>आप इस अभियान से जुड़े हुए हैं</AppText>
            <AppText style={[styles.small, styles.center]}>इस पेज को अपने परिचितों के साथ साझा करें, ताकि वे भी जुड़ सकें।</AppText>
            <Button label="होम पर जाएँ" kind="outline" onPress={() => router.navigate('/')} />
          </Card>
        ) : (
          <Card style={[styles.gap, styles.joined]}>
            <IconBadge name="join" tone="gold" />
            <AppText weight="bold" style={[styles.joinTitle, styles.center]}>आप भी जुड़ें</AppText>
            <AppText style={[styles.small, styles.center]}>चार जानकारी दें। कोई शुल्क नहीं।</AppText>
            <Button label="अभी जुड़ें" onPress={() => router.navigate('/signup')} style={styles.joinButton} />
          </Card>
        )}
      </Reveal>
    </FormPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingTop: 14, paddingBottom: 28, gap: 12 },
  banner: { borderRadius: 20, padding: 20, overflow: 'hidden' },
  bannerMandala: { right: -50, top: -50, width: 180, height: 180, opacity: 0.25 },
  kicker: { color: colors.goldLight, fontSize: 13 },
  vision: { color: colors.white, fontSize: 20, lineHeight: 34, marginTop: 6 },
  gap: { gap: 10 },
  para: { fontSize: 15, lineHeight: 25 },
  quote: {
    paddingHorizontal: 12, paddingVertical: 10, borderLeftWidth: 3, borderLeftColor: colors.gold,
    backgroundColor: colors.goldSoft, borderTopRightRadius: 10, borderBottomRightRadius: 10,
  },
  quoteText: { fontSize: 16, color: colors.text },
  quoteNote: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  small: { fontSize: 13.5, lineHeight: 20, color: colors.muted },
  values: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  value: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.goldLight },
  valueText: { fontSize: 13.5, color: colors.gold },
  joined: { alignItems: 'center' },
  joinTitle: { fontSize: 19 },
  center: { textAlign: 'center' },
  joinButton: { alignSelf: 'stretch', marginTop: 4 },
});
