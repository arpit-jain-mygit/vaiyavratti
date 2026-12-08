// The requests this person submitted, newest first, with their real status
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRequestList } from '@/api/use-request-list';
import { cardStyle, RequestList, RequestSummary } from '@/components/request-list';
import { AppText, Button } from '@/components/ui';
import { stageOf } from '@/data/status';
import { colors } from '@/theme';

export default function MyRequestsScreen() {
  const router = useRouter();
  const list = useRequestList('mine');
  return (
    <RequestList
      list={list}
      header={<Button label="नया अनुरोध करें" onPress={() => router.push('/request')} />}
      empty={
        <View style={styles.empty}>
          <AppText weight="bold" style={styles.title}>अभी कोई अनुरोध नहीं है</AppText>
          <AppText style={styles.text}>जब आप अनुरोध करेंगे, वह यहाँ दिखेगा।</AppText>
        </View>
      }
      renderItem={(request) => (
        <Pressable
          accessibilityRole="button" accessibilityLabel={`${request.sadhu}, ${request.med}, ${stageOf(request.status).label}`}
          onPress={() => router.push({ pathname: '/requests/[id]', params: { id: request.id } })}
          style={({ pressed }) => [cardStyle, pressed && { backgroundColor: '#faf9f5' }]}
        >
          <RequestSummary request={request} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: { paddingVertical: 48, gap: 8, alignItems: 'center' },
  title: { fontSize: 16 },
  text: { color: colors.muted, textAlign: 'center' },
});
