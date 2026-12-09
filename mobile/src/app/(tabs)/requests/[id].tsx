// One request: its details and how far it has come
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ApiError } from '@/api/client';
import { cancelRequest, findRequest, type SavedRequest } from '@/api/requests';
import { CopyButton } from '@/components/copy-button';
import { Icon } from '@/components/icon';
import { Card, Mandala, Reveal } from '@/components/rich';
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
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <Reveal>
        <LinearGradient
          colors={[colors.greenLight, colors.green, colors.greenDeep]} locations={[0, 0.55, 1]}
          start={{ x: 0.9, y: 0 }} end={{ x: 0.1, y: 1 }} style={styles.idCard}
        >
          <Mandala color={colors.goldLight} style={styles.idMandala} />
          <AppText weight="semibold" style={styles.idKey}>ट्रैकिंग आईडी</AppText>
          <View style={styles.idRow}>
            <AppText weight="bold" selectable style={styles.id}>{request.id}</AppText>
            <CopyButton text={request.id} label="ट्रैकिंग आईडी कॉपी करें" />
          </View>
        </LinearGradient>
      </Reveal>

      <Reveal order={1}>
        <Card style={styles.details}>
          <Detail label="साधु" value={request.sadhu} />
          <Detail label={request.category === 'medicine' ? 'औषधि' : categoryTitle(request.category)} value={request.med} />
          {request.place ? <Detail label="पहुँचाने का स्थान" value={request.place} wide /> : null}
          <Detail label="अनुरोधकर्ता" value={request.name} />
          <Detail label="भेजा गया" value={request.sent} />
        </Card>
      </Reveal>

      <Reveal order={2}>
        <Card>
          <Step number={1} label="भेजा गया" note={request.sent} look="done" />
          {STAGES.map((stage, i) => {
            // The last stage has nothing after it, so reaching it means done
            const done = i < reached || (i === reached && i === STAGES.length - 1);
            const look = done ? 'done' : i === reached ? 'now' : 'later';
            const note = i > reached ? 'अभी नहीं' : i < reached ? 'पूरा हुआ' : stage.note;
            return <Step key={stage.key} number={i + 2} label={stage.label} note={note} look={look} last={i === STAGES.length - 1} />;
          })}
        </Card>
      </Reveal>

      {problem ? <Notice tone="error">{problem}</Notice> : null}
      {request.status === 'review' || request.status === 'cancelled' ? (
        <Reveal order={3}><CancelButton cancelled={request.status === 'cancelled'} busy={cancelling} onPress={() => void cancel()} /></Reveal>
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

// One stage on the timeline, joined to the next by a line that is green once this stage is done
function Step({ number, label, note, look, last = false }: { number: number; label: string; note: string; look: keyof typeof LOOKS; last?: boolean }) {
  const c = LOOKS[look];
  return (
    <View style={styles.step} accessible accessibilityLabel={`${label}: ${note}`}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: c.bg, borderColor: c.border }, look === 'now' && styles.dotNow]}>
          {look === 'done' ? <Icon name="check" color={c.fg} size={16} strokeWidth={3} /> : <AppText weight="bold" style={{ color: c.fg, fontSize: 14 }}>{number}</AppText>}
        </View>
        {last ? null : <View style={[styles.line, { backgroundColor: look === 'done' ? colors.green : colors.line }]} />}
      </View>
      <View style={[styles.fill, !last && styles.stepGap]}>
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
  idCard: { borderRadius: 18, paddingVertical: 16, paddingHorizontal: 16, overflow: 'hidden', boxShadow: '0 8px 20px rgba(45,90,61,0.25)' },
  idMandala: { right: -50, top: -60, width: 170, height: 170, opacity: 0.25 },
  idKey: { fontSize: 12, color: colors.goldLight },
  idRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  id: { fontSize: 21, letterSpacing: 0.8, color: colors.white },
  details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, columnGap: 12 },
  half: { flexBasis: '45%', flexGrow: 1 },
  wide: { width: '100%' },
  key: { fontSize: 12, color: colors.muted },
  step: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center' },
  line: { flex: 1, width: 2, minHeight: 14, marginVertical: 3, borderRadius: 1 },
  stepGap: { paddingBottom: 16 },
  dotNow: { boxShadow: '0 0 0 5px rgba(168,116,28,0.15)' },
  cancel: {
    minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.gold, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 4,
  },
  cancelled: { backgroundColor: '#f5f4ef', borderColor: colors.line },
  pressed: { opacity: 0.7 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
