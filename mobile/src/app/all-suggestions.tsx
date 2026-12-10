// Platform admin screen: every suggestion people sent, newest first, with a way to reply
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { listSuggestions, type Suggestion } from '@/api/suggestions';
import { Icon } from '@/components/icon';
import { Card, EmptyState, Reveal } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | Suggestion[];

const sentOn = (iso: string) =>
  new Date(iso).toLocaleString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function AllSuggestionsScreen() {
  const [state, setState] = useState<State>('loading');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    try {
      setState(await listSuggestions());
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
        <Notice tone="error">सुझाव लोड नहीं हो सके। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState('loading'); void load(); }} />
      </View>
    );
  }

  const found = query.trim() ? state.filter((s) => textMatches(s.text, query) || textMatches(s.name, query)) : state;
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={found}
      keyExtractor={(s, i) => `${s.sent_at}-${i}`}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field label="खोजें" hideLabel placeholder="सुझाव या नाम से खोजें" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
          <AppText accessibilityLiveRegion="polite" style={styles.small}>{found.length} सुझाव</AppText>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="mail" title={state.length ? 'कोई सुझाव नहीं मिला।' : 'अभी कोई सुझाव नहीं आया है।'} />}
      renderItem={({ item, index }) => (
        <Reveal order={index}>
          <Card>
            <AppText selectable style={styles.text}>{item.text}</AppText>
            <View style={styles.foot}>
              <AppText weight="semibold">{item.name || 'नाम नहीं दिया'}</AppText>
              {item.email ? <AppText selectable style={styles.small}>{item.email}</AppText> : null}
              <View style={styles.when}>
                <Icon name="clock" color={colors.muted} size={13} />
                <AppText style={styles.small}>{sentOn(item.sent_at)}</AppText>
              </View>
            </View>
            {item.mobile ? (
              <Button label={`फ़ोन करें: ${formatMobile(item.mobile)}`} kind="small" style={styles.call} onPress={() => void Linking.openURL(`tel:${item.mobile}`)} />
            ) : null}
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
  text: { fontSize: 16, lineHeight: 26 },
  small: { fontSize: 13, color: colors.muted },
  foot: { gap: 2, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.cardLine },
  when: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  call: { marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
});
