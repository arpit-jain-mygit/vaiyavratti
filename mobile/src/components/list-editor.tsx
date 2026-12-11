// What the admin pages that edit a list share: load the latest saved copy, keep the admin's changes,
// and save them. A save names the version it started from, so if another admin saved in between,
// nothing is overwritten and the admin is asked to load the list again.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { fetchContent, saveContent } from '@/api/content';
import { currentSaved, savedList, setSavedContent, type ContentKind } from '@/data/content-store';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText, Button, Field, Notice } from './ui';

type Loaded<T> = { draft: T; version: number; changed: boolean };

export function useEditableList<T>(kind: ContentKind, builtIn: () => T) {
  const [state, setState] = useState<'loading' | 'failed' | Loaded<T>>('loading');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const [conflict, setConflict] = useState(false);
  const [done, setDone] = useState(false);

  const load = useCallback(async () => {
    setProblem('');
    setConflict(false);
    try {
      setSavedContent(await fetchContent(true));
      const saved = savedList<T>(kind, currentSaved());
      setState({ draft: saved?.data ?? builtIn(), version: saved?.version ?? 0, changed: false });
    } catch {
      setState('failed');
    }
    // builtIn is a fixed function from each page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const change = useCallback((update: (old: T) => T) => {
    setDone(false);
    setState((old) => (typeof old === 'object' ? { ...old, draft: update(old.draft), changed: true } : old));
  }, []);

  // prepare tidies the list before it is checked and sent, for example trimming spaces
  async function save(check?: (draft: T) => string, prepare?: (draft: T) => T) {
    if (typeof state !== 'object' || saving) return;
    const draft = prepare ? prepare(state.draft) : state.draft;
    const wrong = check?.(draft) ?? '';
    setProblem(wrong);
    if (wrong) return;
    setSaving(true);
    try {
      const saved = await saveContent(kind, state.version, draft);
      setState({ draft: saved.data, version: saved.version, changed: false });
      setDone(true);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      if (status === 409) setConflict(true);
      setProblem(
        status === 409 ? 'आपके बदलने के बीच किसी और एडमिन ने यह सूची सहेजी है। नई सूची लोड करके अपने बदलाव फिर से करें।'
          : status === 403 ? 'आप यह सूची नहीं बदल सकते।'
          : status === 422 ? 'सूची में कुछ जानकारी सही नहीं है। खाली या दोहराई गई पंक्तियाँ देखें।'
          : 'सूची सहेजी नहीं जा सकी। इंटरनेट देखकर फिर कोशिश करें।',
      );
    } finally {
      setSaving(false);
    }
  }

  return { state, change, save, saving, problem, conflict, done, reload: () => { setState('loading'); void load(); } };
}

// The page around an editor: loading, a retry, and the save button with what happened
export function EditorPage<T>({ editor, intro, check, prepare, children }: {
  editor: ReturnType<typeof useEditableList<T>>;
  intro: string;
  check?: (draft: T) => string;
  prepare?: (draft: T) => T;
  children: (draft: T) => ReactNode;
}) {
  const { state, save, saving, problem, conflict, done, reload } = editor;
  if (state === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state === 'failed') {
    return (
      <View style={styles.page}>
        <Notice tone="error">सूची लोड नहीं हो सकी। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={reload} />
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <AppText style={styles.intro}>{intro}</AppText>
      {children(state.draft)}
      {problem ? <Notice tone="error">{problem}</Notice> : null}
      {conflict ? <Button label="नई सूची लोड करें" kind="outline" onPress={reload} /> : null}
      {done && !state.changed ? <Notice>सहेज लिया गया। सबको अगली बार ऐप खोलने पर दिखेगा।</Notice> : null}
      {conflict ? null : <Button label={state.changed ? 'सहेजें' : 'कोई बदलाव नहीं'} busy={saving} onPress={() => (state.changed ? void save(check, prepare) : undefined)} />}
    </ScrollView>
  );
}

// A small round button for a row: move up, move down, remove
export function RowButton({ icon, label, onPress, disabled = false }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} hitSlop={4}
      onPress={onPress} style={[styles.rowButton, disabled && styles.dim]}
    >
      <Icon name={icon} color={icon === 'clear' ? colors.errorText : colors.green} size={16} />
    </Pressable>
  );
}

export const moveItem = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

// A list of short texts, each in its own field, that can be reordered, removed and added to
export function TextRows({ name, values, onChange, maxLength, placeholder }: {
  // Read aloud with each row's number, for example "दवा 3"
  name: string;
  values: string[];
  onChange: (values: string[]) => void;
  maxLength: number;
  placeholder: string;
}) {
  const [adding, setAdding] = useState('');
  const add = () => {
    const text = adding.trim();
    if (!text) return;
    onChange([...values, text]);
    setAdding('');
  };
  return (
    <View style={styles.rows}>
      {values.map((value, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.fill}>
            <Field label={`${name} ${i + 1}`} hideLabel value={value} maxLength={maxLength} onChangeText={(text) => onChange(values.map((v, j) => (j === i ? text : v)))} />
          </View>
          <RowButton icon="up" label={`${name} ${i + 1} ऊपर`} disabled={i === 0} onPress={() => onChange(moveItem(values, i, i - 1))} />
          <RowButton icon="down" label={`${name} ${i + 1} नीचे`} disabled={i === values.length - 1} onPress={() => onChange(moveItem(values, i, i + 1))} />
          <RowButton icon="clear" label={`${name} ${i + 1} हटाएँ`} onPress={() => onChange(values.filter((_, j) => j !== i))} />
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.fill}>
          <Field label={`नया ${name}`} hideLabel placeholder={placeholder} value={adding} maxLength={maxLength} onChangeText={setAdding} onSubmitEditing={add} returnKeyType="done" />
        </View>
        <Button label="जोड़ें" kind="small" onPress={add} style={styles.add} />
      </View>
    </View>
  );
}

// Empty or repeated texts, as a message; "" when the list is fine
export function checkTexts(values: string[], what: string): string {
  const trimmed = values.map((v) => v.trim());
  if (!trimmed.length) return `कम से कम एक ${what} होना चाहिए।`;
  if (trimmed.some((v) => !v)) return `कोई ${what} खाली है। उसे भरें या हटाएँ।`;
  const twice = trimmed.find((v, i) => trimmed.indexOf(v) !== i);
  return twice ? `"${twice}" दो बार लिखा है।` : '';
}

const styles = StyleSheet.create({
  loading: { marginTop: 60 },
  page: { padding: 16, gap: 12, paddingBottom: 40 },
  intro: { fontSize: 14, color: colors.muted, lineHeight: 22 },
  rows: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fill: { flex: 1 },
  rowButton: {
    width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.cardLine, backgroundColor: colors.white,
  },
  dim: { opacity: 0.35 },
  add: { borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft },
});
