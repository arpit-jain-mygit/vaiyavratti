// Admin screen: every request, with buttons to move each one to its next stage.
// The server checks the role again for the list and for each change.
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { isRequestAdmin } from '@/api/auth';
import { ApiError } from '@/api/client';
import { updateStatus, type RequestStatus, type SavedRequest } from '@/api/requests';
import { useRequestList } from '@/api/use-request-list';
import { Chips } from '@/components/chips';
import { cardStyle, RequestList, RequestSummary } from '@/components/request-list';
import { AppText, Button, Notice } from '@/components/ui';
import { formatMobile } from '@/data/mobile-number';
import { STAGES } from '@/data/status';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const STAGE_OPTIONS = STAGES.map(({ key, label }) => ({ key, label }));
const FILTERS = [{ key: 'every' as const, label: 'सभी' }, ...STAGE_OPTIONS];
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

  return (
    <RequestList
      list={list}
      visible={list.items?.filter((r) => filter === 'every' || r.status === filter)}
      header={
        <>
          <Chips label="स्थिति से छाँटें" options={FILTERS} value={filter} onChange={setFilter} />
          {problem ? <Notice tone="error">{problem}</Notice> : null}
        </>
      }
      empty={<AppText style={styles.empty}>इस श्रेणी में कोई अनुरोध नहीं है।</AppText>}
      renderItem={(request) => (
        <View style={cardStyle}>
          <RequestSummary request={request} />
          <AppText style={styles.small}>{request.place || 'स्थान नहीं लिखा'} · {request.name || 'अनाम'}</AppText>
          <View style={styles.actions}>
            {request.mobile ? (
              <Button label={`फ़ोन करें: ${formatMobile(request.mobile)}`} kind="outline" onPress={() => void Linking.openURL(`tel:${request.mobile}`)} />
            ) : null}
            <Chips
              label="स्थिति बदलें" options={STAGE_OPTIONS} value={request.status} disabled={savingId === request.id}
              onChange={(status) => void change(request, status)}
            />
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  body: { padding: 16 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 40 },
  small: { fontSize: 13, color: colors.muted },
  actions: { gap: 10, marginTop: 8 },
});
