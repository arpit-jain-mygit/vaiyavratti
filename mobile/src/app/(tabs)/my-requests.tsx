// The requests this person submitted, newest first, with their real status
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRequestList } from '@/api/use-request-list';
import { Icon } from '@/components/icon';
import { accentOf, cardStyle, RequestList, RequestSummary, smallText } from '@/components/request-list';
import { EmptyState } from '@/components/rich';
import { AppText, Button } from '@/components/ui';
import { colors } from '@/theme';

export default function MyRequestsScreen() {
  const router = useRouter();
  const list = useRequestList('mine');
  return (
    <RequestList
      list={list}
      empty={
        <EmptyState icon="list" title="अभी कोई अनुरोध नहीं है" text="जब आप औषधि का अनुरोध करेंगे, वह यहाँ दिखेगा।">
          <Button label="नया अनुरोध करें" kind="small" onPress={() => router.navigate('/request')} style={styles.ask} />
        </EmptyState>
      }
      renderItem={(request) => (
        <Pressable
          accessibilityRole="link" onPress={() => router.navigate({ pathname: '/requests/[id]', params: { id: request.id } })}
          style={({ pressed }) => [cardStyle, accentOf(request), pressed && styles.pressed]}
        >
          <RequestSummary request={request} canCopy />
          <View style={styles.foot}>
            <Icon name="clock" color={colors.muted} size={13} />
            <AppText weight="semibold" style={[smallText, styles.fill]}>{request.sent}</AppText>
            <Icon name="next" color={colors.gold} size={18} />
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  ask: { marginTop: 10, borderWidth: 1, borderColor: colors.green },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.cardLine },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
