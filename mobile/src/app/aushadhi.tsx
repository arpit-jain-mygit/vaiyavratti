// Admin screen: every request, with buttons to move each one to its next stage.
// The server checks the role again for the list and for each change.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { isRequestAdmin } from '@/api/auth';
import { ApiError } from '@/api/client';
import { updateStatus, type RequestStatus, type SavedRequest } from '@/api/requests';
import { useRequestList } from '@/api/use-request-list';
import { accentOf, cardStyle, RequestList, RequestSummary, smallText } from '@/components/request-list';
import { EmptyState } from '@/components/rich';
import { AppText, Notice } from '@/components/ui';
import { categoryTitle } from '@/data/categories';
import { formatMobile } from '@/data/mobile-number';
import { CANCELLED, STAGES } from '@/data/status';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const FILTERS = [{ key: 'every' as const, label: 'सभी' }, ...STAGES, CANCELLED];
const NOT_ALLOWED = 'यह पेज केवल एडमिन के लिए है।';

export default function AushadhiAdminScreen() {
  const { info } = useSession();
  if (info && !isRequestAdmin(info.role)) return <View style={styles.body}><Notice tone="error">{NOT_ALLOWED}</Notice></View>;
  return <AllRequests />;
}

function AllRequests() {
  const list = useRequestList('all');
  const [filter, setFilter] = useState<'every' | RequestStatus>('every');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [problem, setProblem] = useState('');
  const { setItems } = list;

  async function change(request: SavedRequest, status: RequestStatus) {
    if (savingId || request.status === status) return;
    setSavingId(request.id);
    setProblem('');
    try {
      const saved = await updateStatus(request.id, status);
      setItems((old) => old?.map((r) => (r.id === saved.id ? saved : r)) ?? null);
    } catch (err) {
      setProblem(err instanceof ApiError && err.status === 403 ? NOT_ALLOWED : 'स्थिति नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।');
    }
    setSavingId(null);
  }

  const all = list.items ?? [];
  return (
    <RequestList
      list={list}
      visible={all.filter((r) => filter === 'every' || r.status === filter)}
      header={
        <>
          <View accessibilityRole="radiogroup" accessibilityLabel="स्थिति से छाँटें" style={styles.row}>
            {FILTERS.map(({ key, label }) => {
              const on = key === filter;
              const count = key === 'every' ? all.length : all.filter((r) => r.status === key).length;
              const text = { fontSize: 13, color: on ? colors.white : colors.muted };
              return (
                <Pressable
                  key={key} accessibilityRole="radio" accessibilityLabel={`${label} ${count}`} accessibilityState={{ checked: on }} hitSlop={3}
                  onPress={() => setFilter(key)} style={[styles.filter, on && styles.filterOn]}
                >
                  <AppText weight="semibold" style={text}>{label}</AppText>
                  <AppText weight="bold" style={text}>{count}</AppText>
                </Pressable>
              );
            })}
          </View>
          {problem ? <Notice tone="error">{problem}</Notice> : null}
        </>
      }
      empty={<EmptyState icon="list" title="इस श्रेणी में कोई अनुरोध नहीं है" />}
      renderItem={(request) => (
        <View style={[cardStyle, accentOf(request)]}>
          <RequestSummary request={request} />
          <AppText weight="semibold" style={[smallText, styles.details]}>{detailsOf(request)}</AppText>
          {/* A cancelled request has nothing left to arrange */}
          {request.status === 'cancelled' ? null : <View style={[styles.row, styles.stages]}>
            {STAGES.map(({ key, label }) => {
              const on = key === request.status;
              const saving = savingId === request.id;
              return (
                <Pressable
                  key={key} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on, disabled: saving }} disabled={saving} hitSlop={3}
                  onPress={() => void change(request, key)} style={[styles.stage, on && styles.stageOn, saving && styles.dim]}
                >
                  <AppText weight="bold" style={{ fontSize: 12, color: on ? colors.white : colors.green }}>{label}</AppText>
                </Pressable>
              );
            })}
          </View>}
        </View>
      )}
    />
  );
}

// The kind is written only when it is not a medicine
function detailsOf(r: SavedRequest): string {
  const kind = r.category === 'medicine' ? '' : categoryTitle(r.category);
  return [kind, r.place || 'स्थान नहीं लिखा', r.name || 'अनाम', formatMobile(r.mobile), r.sent].filter(Boolean).join(' · ');
}

const styles = StyleSheet.create({
  body: { padding: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filter: {
    flexDirection: 'row', gap: 6, borderWidth: 1, borderColor: colors.cardLine, borderRadius: 99, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: colors.white, boxShadow: '0 2px 6px rgba(122,106,79,0.06)',
  },
  filterOn: { backgroundColor: colors.green, borderColor: colors.green },
  empty: { fontSize: 16, textAlign: 'center', paddingVertical: 40 },
  details: { marginTop: 6 },
  stages: { marginTop: 10 },
  stage: { borderWidth: 1, borderColor: colors.green, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.white },
  stageOn: { backgroundColor: colors.green },
  dim: { opacity: 0.6 },
});
