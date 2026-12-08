// Home: greeting, quotes and the kinds of seva
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Hero } from '@/components/hero';
import { ServiceTile } from '@/components/service-tile';
import { AppText } from '@/components/ui';

export default function HomeScreen() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={styles.page} bounces={false}>
      <Hero />
      <View style={styles.section}>
        <AppText weight="semibold" accessibilityRole="header" style={styles.heading}>सेवा के क्षेत्र</AppText>
        <View style={styles.grid}>
          <ServiceTile
            order={0} icon="leaf" title="औषधि और स्वास्थ्य" subtitle="दवा, जाँच और वैद्य" gradient={['#b9822a', '#95650f', '#7d540f']}
            onPress={() => router.push('/request-medicine')}
          />
          <ServiceTile order={1} icon="route" title="आहार और विहार" subtitle="चौका व मार्ग में सहयोग" gradient={['#3d7a56', '#2d5a3d', '#224832']} />
          <ServiceTile order={2} icon="book" title="शास्त्र और सामग्री" subtitle="ग्रंथ व आवश्यक वस्तुएँ" gradient={['#c4662e', '#ad5523', '#8f4319']} />
          <ServiceTile order={3} icon="heart" title="अन्य वैयावृत्य" subtitle="सेवा के अन्य अवसर" gradient={['#9b3a46', '#7a1f2c', '#5f1621']} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingBottom: 24 },
  section: { paddingHorizontal: 16, paddingTop: 20, gap: 10 },
  heading: { fontSize: 15, color: '#6b5c42' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
