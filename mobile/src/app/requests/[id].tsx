// One request: its details and how far it has come
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { findRequest, type SavedRequest } from '@/api/requests';
import { Icon } from '@/components/icon';
import { AppText, Button, Notice } from '@/components/ui';
import { STAGES } from '@/data/status';
import { colors } from '@/theme';

type State = { kind: 'loading' } | { kind: 'failed' } | { kind: 'missing' } | { kind: 'ready'; request: SavedRequest };

export default function TrackRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const request = await findRequest(id);
      setState(request ? { kind: 'ready', request } : { kind: 'missing' });
    } catch {
      setState({ kind: 'failed' });
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (state.kind === 'loading') {
    return <ActivityIndicator style={styles.loading} color={colors.green} size="large" accessibilityLabel="लोड हो रहा है" />;
  }
  if (state.kind === 'missing') {
    return <View style={styles.body}><Notice tone="error">यह अनुरोध नहीं मिला।</Notice></View>;
  }
  if (state.kind === 'failed') {
    return (
      <View style={styles.body}>
        <Notice tone="error">अनुरोध लोड नहीं हो सका। इंटरनेट देखकर फिर कोशिश करें।</Notice>
        <Button label="फिर कोशिश करें" kind="outline" onPress={() => { setState({ kind: 'loading' }); void load(); }} />
      </View>
    );
  }

  const { request } = state;
  const reached = STAGES.findIndex((s) => s.key === request.status);

  async function copy() {
    await Clipboard.setStringAsync(request.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <View style={styles.idCard}>
        <View style={styles.fill}>
          <AppText style={styles.key}>ट्रैकिंग आईडी</AppText>
          <AppText weight="bold" selectable style={styles.id}>{request.id}</AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={copied ? 'कॉपी हुआ' : 'ट्रैकिंग आईडी कॉपी करें'} onPress={() => void copy()} style={styles.copy}>
          <Icon name={copied ? 'check' : 'copy'} color={colors.green} size={18} />
        </Pressable>
      </View>

      <View style={styles.details}>
        <Detail label="साधु" value={request.sadhu} />
        <Detail label="औषधि" value={request.med} />
        <Detail label="पहुँचाने का स्थान" value={request.place} />
        <Detail label="अनुरोधकर्ता" value={request.name} />
      </View>

      <Step number={1} label="भेजा गया" note={request.sent} look="done" />
      {STAGES.map((stage, i) => {
        // The last stage has nothing after it, so reaching it means done
        const done = i < reached || (i === reached && i === STAGES.length - 1);
        const look = done ? 'done' : i === reached ? 'now' : 'later';
        const note = i > reached ? 'अभी नहीं' : i < reached ? 'पूरा हुआ' : stage.note;
        return <Step key={stage.key} number={i + 2} label={stage.label} note={note} look={look} />;
      })}
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <AppText style={styles.key}>{label}</AppText>
      <AppText>{value || '—'}</AppText>
    </View>
  );
}

const LOOKS = {
  done: { bg: colors.green, fg: colors.white, border: colors.green, text: colors.text },
  now: { bg: colors.goldSoft, fg: '#805510', border: colors.gold, text: '#805510' },
  later: { bg: colors.line, fg: colors.muted, border: colors.line, text: colors.muted },
};

function Step({ number, label, note, look }: { number: number; label: string; note: string; look: keyof typeof LOOKS }) {
  const c = LOOKS[look];
  return (
    <View style={styles.step} accessible accessibilityLabel={`${label}: ${note}`}>
      <View style={[styles.dot, { backgroundColor: c.bg, borderColor: c.border }]}>
        {look === 'done' ? <Icon name="check" color={c.fg} size={16} /> : <AppText weight="bold" style={{ color: c.fg, fontSize: 14 }}>{number}</AppText>}
      </View>
      <View style={styles.fill}>
        <AppText weight="bold" style={{ color: c.text }}>{label}</AppText>
        <AppText style={styles.key}>{note}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { marginTop: 60 },
  body: { padding: 16, gap: 14 },
  idCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.greenSoft, borderRadius: 14, padding: 14 },
  id: { fontSize: 20, color: colors.green },
  copy: {
    width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.green, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  details: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 10 },
  key: { fontSize: 13, color: colors.muted },
  step: { flexDirection: 'row', gap: 12 },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
