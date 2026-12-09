// One request: its details and how far it has come
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { cancelRequest, findRequest, type SavedRequest } from '@/api/requests';
import { CopyButton } from '@/components/copy-button';
import { Icon } from '@/components/icon';
import { AppText, Button, Notice } from '@/components/ui';
import { categoryTitle } from '@/data/categories';
import { STAGES } from '@/data/status';
import { colors } from '@/theme';

type State = { kind: 'loading' } | { kind: 'failed' } | { kind: 'missing' } | { kind: 'ready'; request: SavedRequest };

// The key starts again for each request, so the last one never shows under a new ID
export default function TrackRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TrackRequest key={id} id={id} />;
}

function TrackRequest({ id }: { id: string }) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [cancelling, setCancelling] = useState(false);
  const [problem, setProblem] = useState('');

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

  async function cancel() {
    if (cancelling) return;
    setCancelling(true);
    setProblem('');
    try {
      setState({ kind: 'ready', request: await cancelRequest(request.id) });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // The coordinator moved it on first: show where it is now
        setProblem('समन्वयक ने इस पर काम शुरू कर दिया है, अब यह रद्द नहीं हो सकता।');
        void load();
      } else {
        setProblem('अनुरोध रद्द नहीं हो सका। कुछ देर बाद फिर कोशिश करें।');
      }
    }
    setCancelling(false);
  }

  const reached = STAGES.findIndex((s) => s.key === request.status);

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <View style={styles.idCard}>
        <AppText weight="semibold" style={styles.key}>ट्रैकिंग आईडी</AppText>
        <View style={styles.idRow}>
          <AppText weight="bold" selectable style={styles.id}>{request.id}</AppText>
          <CopyButton text={request.id} label="ट्रैकिंग आईडी कॉपी करें" />
        </View>
      </View>

      <View style={styles.details}>
        <Detail label="साधु" value={request.sadhu} />
        <Detail label={request.category === 'medicine' ? 'औषधि' : categoryTitle(request.category)} value={request.med} />
        {request.place ? <Detail label="पहुँचाने का स्थान" value={request.place} wide /> : null}
        <Detail label="अनुरोधकर्ता" value={request.name} />
        <Detail label="भेजा गया" value={request.sent} />
      </View>

      <View style={styles.steps}>
        <Step number={1} label="भेजा गया" note={request.sent} look="done" />
        {STAGES.map((stage, i) => {
          // The last stage has nothing after it, so reaching it means done
          const done = i < reached || (i === reached && i === STAGES.length - 1);
          const look = done ? 'done' : i === reached ? 'now' : 'later';
          const note = i > reached ? 'अभी नहीं' : i < reached ? 'पूरा हुआ' : stage.note;
          return <Step key={stage.key} number={i + 2} label={stage.label} note={note} look={look} />;
        })}
      </View>

      {problem ? <Notice tone="error">{problem}</Notice> : null}
      {request.status === 'review' || request.status === 'cancelled' ? (
        <CancelButton cancelled={request.status === 'cancelled'} busy={cancelling} onPress={() => void cancel()} />
      ) : null}
    </ScrollView>
  );
}

// Looks like the Angular button: gold outline, then grey once cancelled
function CancelButton({ cancelled, busy, onPress }: { cancelled: boolean; busy: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled: cancelled || busy, busy }} disabled={cancelled || busy}
      onPress={onPress} style={({ pressed }) => [styles.cancel, cancelled && styles.cancelled, pressed && styles.pressed]}
    >
      {busy ? <ActivityIndicator color={colors.gold} /> : (
        <AppText weight="semibold" style={{ fontSize: 15, color: cancelled ? colors.muted : colors.gold }}>
          {cancelled ? 'अनुरोध रद्द हो गया' : 'अनुरोध रद्द करें'}
        </AppText>
      )}
    </Pressable>
  );
}

function Detail({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <View style={wide ? styles.wide : styles.half}>
      <AppText weight="semibold" style={styles.key}>{label}</AppText>
      <AppText>{value || '—'}</AppText>
    </View>
  );
}

const LOOKS = {
  done: { bg: colors.green, fg: colors.white, border: colors.green, text: colors.text },
  now: { bg: colors.goldSoft, fg: colors.gold, border: colors.gold, text: colors.gold },
  later: { bg: colors.line, fg: colors.muted, border: colors.line, text: colors.muted },
};

function Step({ number, label, note, look }: { number: number; label: string; note: string; look: keyof typeof LOOKS }) {
  const c = LOOKS[look];
  return (
    <View style={styles.step} accessible accessibilityLabel={`${label}: ${note}`}>
      <View style={[styles.dot, { backgroundColor: c.bg, borderColor: c.border }]}>
        {look === 'done' ? <Icon name="check" color={c.fg} size={16} strokeWidth={3} /> : <AppText weight="bold" style={{ color: c.fg, fontSize: 14 }}>{number}</AppText>}
      </View>
      <View style={styles.fill}>
        <AppText weight="bold" style={{ color: c.text, fontSize: 16 }}>{label}</AppText>
        <AppText weight="semibold" style={styles.key}>{note}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { marginTop: 60 },
  body: { paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  idCard: { backgroundColor: colors.greenSoft, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
  idRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  id: { fontSize: 20, letterSpacing: 0.5, color: colors.green },
  details: {
    flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, columnGap: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14,
  },
  half: { flexBasis: '45%', flexGrow: 1 },
  wide: { width: '100%' },
  key: { fontSize: 12, color: colors.muted },
  steps: { gap: 14 },
  step: { flexDirection: 'row', gap: 12 },
  cancel: {
    minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.gold, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 4,
  },
  cancelled: { backgroundColor: '#f5f4ef', borderColor: colors.line },
  pressed: { opacity: 0.7 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
