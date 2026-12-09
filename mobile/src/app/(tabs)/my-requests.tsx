// The requests this person submitted, newest first, with their real status
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRequestList } from '@/api/use-request-list';
import { cardStyle, RequestList, RequestSummary, smallText } from '@/components/request-list';
import { AppText, Button } from '@/components/ui';

export default function MyRequestsScreen() {
  const router = useRouter();
  const list = useRequestList('mine');
  return (
    <RequestList
      list={list}
      empty={
        <View style={styles.empty}>
          <AppText weight="bold" style={styles.title}>अभी कोई अनुरोध नहीं है</AppText>
          <AppText weight="semibold" style={[smallText, styles.text]}>जब आप औषधि का अनुरोध करेंगे, वह यहाँ दिखेगा।</AppText>
          <Button label="नया अनुरोध करें" kind="small" onPress={() => router.navigate('/request')} style={styles.ask} />
        </View>
      }
      renderItem={(request) => (
        <Pressable accessibilityRole="link" onPress={() => router.navigate({ pathname: '/requests/[id]', params: { id: request.id } })} style={cardStyle}>
          <RequestSummary request={request} canCopy />
          <AppText weight="semibold" style={[smallText, styles.text]}>{request.sent}</AppText>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 12 },
  title: { fontSize: 16 },
  text: { marginTop: 6 },
  ask: { marginTop: 14 },
});
