// Platform admin screen: every suggestion people sent, newest first. The admin moves each one through
// नया → देख रहे हैं → पूरा / बंद, adds comments that only admins see, and can call the sender.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { addSuggestionComment, listSuggestions, setSuggestionStatus, type Suggestion, type SuggestionStatus } from '@/api/suggestions';
import { ChoiceRow, FilterChips } from '@/components/chips';
import { Icon } from '@/components/icon';
import { Card, EmptyState, Reveal } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { SUGGESTION_STAGES, suggestionStage, whenText } from '@/data/admin';
import { formatMobile } from '@/data/mobile-number';
import { textMatches } from '@/data/search';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | Suggestion[];
type Filter = 'every' | SuggestionStatus;

const NOT_ALLOWED = 'यह पेज केवल प्लेटफ़ॉर्म एडमिन के लिए है।';

const sentOn = (iso: string) =>
  new Date(iso).toLocaleString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function AllSuggestionsScreen() {
  const [state, setState] = useState<State>('loading');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('every');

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
  // A saved change comes back as the whole suggestion
  const replace = useCallback((saved: Suggestion) => {
    setState((old) => (Array.isArray(old) ? old.map((s) => (s.id === saved.id ? saved : s)) : old));
  }, []);

  if (state === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state === 'refused') return <View style={styles.list}><Notice tone="error">{NOT_ALLOWED}</Notice></View>;
  if (state === 'failed') {
    return (
      <View style={styles.list}>
        <Notice tone="error">सुझाव लोड नहीं हो सके। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState('loading'); void load(); }} />
      </View>
    );
  }

  const searched = query.trim() ? state.filter((s) => textMatches(s.text, query) || textMatches(s.name, query)) : state;
  const found = filter === 'every' ? searched : searched.filter((s) => s.status === filter);
  const filters = [
    { key: 'every' as const, label: 'सभी', count: searched.length },
    ...SUGGESTION_STAGES.map(({ key, label }) => ({ key, label, count: searched.filter((s) => s.status === key).length })),
  ];
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={found}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field label="खोजें" hideLabel placeholder="सुझाव या नाम से खोजें" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
          <FilterChips label="स्थिति से छाँटें" options={filters} value={filter} onChange={setFilter} />
          <AppText accessibilityLiveRegion="polite" style={styles.small}>{found.length} सुझाव</AppText>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="mail" title={state.length ? 'कोई सुझाव नहीं मिला।' : 'अभी कोई सुझाव नहीं आया है।'} />}
      renderItem={({ item, index }) => (
        <Reveal order={index}>
          <SuggestionCard suggestion={item} onSaved={replace} />
        </Reveal>
      )}
    />
  );
}

function SuggestionCard({ suggestion: s, onSaved }: { suggestion: Suggestion; onSaved: (saved: Suggestion) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [writing, setWriting] = useState(false);
  const [comment, setComment] = useState('');
  const stage = suggestionStage(s.status);

  async function save(change: () => Promise<Suggestion>, failed: string) {
    setBusy(true);
    setProblem('');
    try {
      onSaved(await change());
      return true;
    } catch (err) {
      setProblem(err instanceof ApiError && err.status === 403 ? NOT_ALLOWED : failed);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(status: SuggestionStatus) {
    if (busy || status === s.status) return;
    await save(() => setSuggestionStatus(s.id, status), 'स्थिति नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।');
  }

  async function sendComment() {
    const text = comment.trim();
    if (!text || busy) return;
    if (await save(() => addSuggestionComment(s.id, text), 'टिप्पणी नहीं जुड़ सकी। कुछ देर बाद फिर कोशिश करें।')) {
      setComment('');
      setWriting(false);
    }
  }

  return (
    <Card>
      <View style={[styles.badge, { backgroundColor: stage.bg }]}>
        <AppText weight="bold" style={[styles.badgeText, { color: stage.fg }]}>{stage.label}</AppText>
      </View>
      <AppText selectable style={styles.text}>{s.text}</AppText>
      <View style={styles.foot}>
        <AppText weight="semibold">{s.name || 'नाम नहीं दिया'}</AppText>
        {s.email ? <AppText selectable style={styles.small}>{s.email}</AppText> : null}
        <View style={styles.when}>
          <Icon name="clock" color={colors.muted} size={13} />
          <AppText style={styles.small}>{sentOn(s.sent_at)}</AppText>
        </View>
      </View>
      {s.mobile ? (
        <Button label={`फ़ोन करें: ${formatMobile(s.mobile)}`} kind="small" style={styles.call} onPress={() => void Linking.openURL(`tel:${s.mobile}`)} />
      ) : null}

      <View style={styles.section}>
        <ChoiceRow label="स्थिति बदलें" options={SUGGESTION_STAGES} value={s.status} onChange={(k) => void changeStatus(k)} busy={busy} />
      </View>

      {s.comments.length ? (
        <View style={styles.comments}>
          <AppText weight="semibold" style={styles.small}>टिप्पणियाँ (केवल एडमिन देखते हैं)</AppText>
          {s.comments.map((c, i) => (
            <View key={`${c.at}-${i}`} style={styles.comment}>
              <AppText selectable style={styles.commentText}>{c.text}</AppText>
              <AppText style={styles.tiny}>{c.by} · {whenText(c.at)}</AppText>
            </View>
          ))}
        </View>
      ) : null}

      {writing ? (
        <View style={styles.section}>
          <Field
            label="टिप्पणी" hideLabel placeholder="टिप्पणी लिखें" value={comment} onChangeText={setComment}
            multiline maxLength={1000} style={styles.commentField} autoFocus
          />
          <View style={styles.actions}>
            <Button label="जोड़ें" kind="small" busy={busy} onPress={() => void sendComment()} style={styles.add} />
            <Button label="रहने दें" kind="small" onPress={() => { setWriting(false); setComment(''); }} />
          </View>
        </View>
      ) : (
        <Button label="टिप्पणी लिखें" kind="small" style={styles.write} onPress={() => setWriting(true)} />
      )}
      {problem ? <Notice tone="error">{problem}</Notice> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  text: { fontSize: 16, lineHeight: 26 },
  small: { fontSize: 13, color: colors.muted },
  tiny: { fontSize: 12, color: colors.muted },
  badge: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 2, marginBottom: 6 },
  badgeText: { fontSize: 12 },
  foot: { gap: 2, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.cardLine },
  when: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  call: { marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
  section: { marginTop: 10, gap: 8 },
  comments: { marginTop: 10, gap: 6, padding: 10, borderRadius: 10, backgroundColor: colors.cream },
  comment: { gap: 1 },
  commentText: { fontSize: 14 },
  commentField: { minHeight: 70, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: 8 },
  add: { alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
  write: { marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.cardLine },
});
