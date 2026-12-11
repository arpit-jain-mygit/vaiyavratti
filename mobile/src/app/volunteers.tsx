// Platform admin screen: everyone who joined as a volunteer, with a button to call them and a way to
// give or take a role. Nobody changes their own role, so the last platform admin cannot lock everyone out.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { changeRole } from '@/api/admin';
import type { Role } from '@/api/auth';
import { ApiError } from '@/api/client';
import { listVolunteers, type Volunteer } from '@/api/volunteers';
import { ChoiceRow, FilterChips } from '@/components/chips';
import { Icon } from '@/components/icon';
import { Card, EmptyState, Reveal } from '@/components/rich';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { ROLE_NAMES } from '@/data/admin';
import { formatMobile } from '@/data/mobile-number';
import { INDIA } from '@/data/places';
import { textMatches } from '@/data/search';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

type State = 'loading' | 'failed' | 'refused' | Volunteer[];
type Filter = 'every' | 'withRole';

// "none" takes the role away
const ROLE_CHOICES: { key: Role | 'none'; label: string }[] = [
  { key: 'none', label: 'कोई भूमिका नहीं' },
  { key: 'aushadhi_admin', label: ROLE_NAMES.aushadhi_admin },
  { key: 'sadhu_pratinidhi', label: ROLE_NAMES.sadhu_pratinidhi },
  { key: 'platform_admin', label: ROLE_NAMES.platform_admin },
];

// People who joined before gender was asked show none
const GENDER_NAMES: Record<string, string> = { male: 'पुरुष', female: 'महिला' };

const joinedOn = (iso: string) => new Date(iso).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function VolunteersScreen() {
  const [state, setState] = useState<State>('loading');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('every');
  const { info } = useSession();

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

  const searched = query.trim()
    ? state.filter((v) => textMatches(v.name, query) || textMatches(v.city, query) || textMatches(v.email, query))
    : state;
  const found = filter === 'every' ? searched : searched.filter((v) => v.role);
  const filters = [
    { key: 'every' as const, label: 'सभी', count: searched.length },
    { key: 'withRole' as const, label: 'भूमिका वाले', count: searched.filter((v) => v.role).length },
  ];
  const saved = (email: string, role: Role | null) =>
    setState((old) => (Array.isArray(old) ? old.map((v) => (v.email === email ? { ...v, role } : v)) : old));
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={found}
      keyExtractor={(v) => v.email}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Field label="खोजें" hideLabel placeholder="नाम, शहर या ईमेल से खोजें" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
          <FilterChips label="भूमिका से छाँटें" options={filters} value={filter} onChange={setFilter} />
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
                {item.role ? (
                  <View style={styles.role}><AppText weight="bold" style={styles.roleText}>{ROLE_NAMES[item.role]}</AppText></View>
                ) : null}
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
            {item.email === info?.email ? null : <RoleEditor person={item} onSaved={saved} />}
          </Card>
        </Reveal>
      )}
    />
  );
}

function RoleEditor({ person, onSaved }: { person: Volunteer; onSaved: (email: string, role: Role | null) => void }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Role | 'none'>(person.role ?? 'none');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const current = person.role ?? 'none';

  async function save() {
    setBusy(true);
    setProblem('');
    try {
      const role = choice === 'none' ? null : choice;
      await changeRole(person.email, role);
      onSaved(person.email, role);
      setOpen(false);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setProblem(
        status === 403 ? 'केवल प्लेटफ़ॉर्म एडमिन भूमिका बदल सकते हैं।'
        // Someone made admin in the deployment settings
        : status === 409 ? 'इनकी भूमिका ऐप से नहीं बदल सकती। यह सेटिंग में तय है।'
        : 'भूमिका नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।',
      );
    } finally {
      setBusy(false);
    }
  }

  if (!open) return <Button label="भूमिका बदलें" kind="small" style={styles.change} onPress={() => { setChoice(current); setOpen(true); }} />;
  return (
    <View style={styles.editor}>
      <AppText weight="semibold" style={styles.small}>{person.name} की भूमिका</AppText>
      <ChoiceRow label={`${person.name} की भूमिका`} options={ROLE_CHOICES} value={choice} onChange={setChoice} busy={busy} />
      {choice === 'platform_admin' && current !== 'platform_admin' ? (
        <Notice>प्लेटफ़ॉर्म एडमिन सब कुछ देख और बदल सकते हैं, लोगों के फ़ोन नंबर भी।</Notice>
      ) : null}
      {problem ? <Notice tone="error">{problem}</Notice> : null}
      <View style={styles.actions}>
        {choice === current ? null : <Button label="सहेजें" kind="small" busy={busy} style={styles.save} onPress={() => void save()} />}
        <Button label="रहने दें" kind="small" onPress={() => setOpen(false)} />
      </View>
    </View>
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
  role: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 1, marginVertical: 2, backgroundColor: colors.greenSoft },
  roleText: { fontSize: 12, color: colors.green },
  change: { marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.cardLine },
  editor: { marginTop: 10, paddingTop: 10, gap: 8, borderTopWidth: 1, borderTopColor: colors.cardLine },
  actions: { flexDirection: 'row', gap: 8 },
  save: { borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
});
