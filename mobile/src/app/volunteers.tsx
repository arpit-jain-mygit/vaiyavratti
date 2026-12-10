// Platform admin screen: everyone who joined as a volunteer, with a button to call them
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { listVolunteers, type Volunteer } from '@/api/volunteers';
import { Icon } from '@/components/icon';
import { Card, EmptyState, Reveal } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { INDIA } from '@/data/places';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | Volunteer[];

// People who joined before gender was asked show none
const GENDER_NAMES: Record<string, string> = { male: 'पुरुष', female: 'महिला' };

const joinedOn = (iso: string) => new Date(iso).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function VolunteersScreen() {
  const [state, setState] = useState<State>('loading');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    try {
      setState(await listVolunteers());
    } catch (err) {
      setState(err instanceof ApiError && err.status === 403 ? 'refused' : 'failed');
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (state === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state === 'refused') return <View style={styles.list}><Notice tone="error">यह पेज केवल प्लेटफ़ॉर्म एडमिन के लिए है।</Notice></View>;
  if (state === 'failed') {
    return (
      <View style={styles.list}>
        <Notice tone="error">सूची लोड नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState('loading'); void load(); }} />
      </View>
    );
  }

  const found = query.trim() ? state.filter((v) => textMatches(v.name, query) || textMatches(v.city, query)) : state;
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={found}
      keyExtractor={(v) => v.email}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field label="खोजें" hideLabel placeholder="नाम या शहर से खोजें" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
          <AppText accessibilityLiveRegion="polite" style={styles.small}>{found.length} लोग</AppText>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="people" title={state.length ? 'कोई नाम नहीं मिला।' : 'अभी कोई नहीं जुड़ा है।'} />}
      renderItem={({ item, index }) => (
        <Reveal order={index}>
          <Card>
            <View style={styles.row}>
              <View style={styles.initial}><AppText weight="bold" style={styles.initialText}>{item.name.trim()[0] ?? '?'}</AppText></View>
              <View style={styles.fill}>
                <AppText weight="bold" style={styles.name}>{item.name}</AppText>
                <AppText>
                  {[GENDER_NAMES[item.gender], item.country && item.country !== INDIA ? `${item.city}, ${item.country}` : item.city].filter(Boolean).join(' · ')}
                </AppText>
                <AppText selectable style={styles.small}>{item.email}</AppText>
              </View>
            </View>
            <View style={styles.foot}>
              <Icon name="clock" color={colors.muted} size={13} />
              <AppText style={[styles.small, styles.fill]}>जुड़ने की तारीख: {joinedOn(item.joined_at)}</AppText>
            </View>
            <Button label={`फ़ोन करें: ${formatMobile(item.mobile)}`} kind="small" style={styles.call} onPress={() => void Linking.openURL(`tel:${item.mobile}`)} />
          </Card>
        </Reveal>
      )}
    />
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  name: { fontSize: 16 },
  small: { fontSize: 13, color: colors.muted },
  fill: { flex: 1 },
  row: { flexDirection: 'row', gap: 12 },
  initial: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.goldLight,
  },
  initialText: { fontSize: 18, color: colors.gold },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.cardLine },
  call: { marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
});
