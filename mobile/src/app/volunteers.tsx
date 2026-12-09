// Platform admin screen: everyone who joined as a volunteer, with a button to call them
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { listVolunteers, type Volunteer } from '@/api/volunteers';
import { cardStyle } from '@/components/request-list';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { INDIA } from '@/data/places';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | Volunteer[];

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
      ListEmptyComponent={<AppText style={styles.empty}>{state.length ? 'कोई नाम नहीं मिला।' : 'अभी कोई नहीं जुड़ा है।'}</AppText>}
      renderItem={({ item }) => (
        <View style={cardStyle}>
          <AppText weight="bold" style={styles.name}>{item.name}</AppText>
          <AppText>{item.country && item.country !== INDIA ? `${item.city}, ${item.country}` : item.city}</AppText>
          <AppText selectable style={styles.small}>{item.email}</AppText>
          <AppText style={styles.small}>जुड़ने की तारीख: {joinedOn(item.joined_at)}</AppText>
          <Button label={`फ़ोन करें: ${formatMobile(item.mobile)}`} kind="small" style={styles.call} onPress={() => void Linking.openURL(`tel:${item.mobile}`)} />
        </View>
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
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 40 },
  call: { marginTop: 8, alignSelf: 'flex-start' },
});
