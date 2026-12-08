// Ask for a medicine for a sadhu. Opens the tracking screen only after the server has saved the request.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '@/api/client';
import { newRequestId, saveRequest } from '@/api/requests';
import { SuggestField } from '@/components/suggest-field';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { DEFAULT_PLACE, MEDICINES, QUANTITIES } from '@/data/medicines';
import { SADHUS } from '@/data/sadhus';
import { colors } from '@/theme';

const MEDICINE_OPTIONS = MEDICINES.map((name) => ({ name }));

const REQUIRED = {
  sadhu: 'साधु का नाम लिखें।',
  med: 'दवा या वस्तु का नाम लिखें।',
  place: 'पहुँचाने का स्थान लिखें।',
  name: 'अपना नाम लिखें।',
};
type RequiredKey = keyof typeof REQUIRED;

const MSG = {
  incomplete: 'कृपया छूटी हुई जानकारी भरें।',
  // The request may have been saved even though the answer did not arrive
  noAnswer: 'सर्वर से जवाब नहीं मिला। दोबारा भेजने से पहले “मेरे अनुरोध” में देख लें कि अनुरोध दर्ज हुआ या नहीं।',
  refused: 'अनुरोध दर्ज नहीं हुआ। कुछ देर बाद फिर कोशिश करें।',
};

export default function RequestMedicineScreen() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const [form, setForm] = useState({ sadhu: '', med: '', qty: '', place: DEFAULT_PLACE, name: '' });
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFailure('');
  };
  const errorFor = (key: RequiredKey) => (showErrors && !form[key].trim() ? REQUIRED[key] : undefined);

  async function send() {
    if (busy) return;
    setFailure('');
    if ((Object.keys(REQUIRED) as RequiredKey[]).some((key) => !form[key].trim())) {
      setShowErrors(true);
      setFailure(MSG.incomplete);
      return;
    }
    setBusy(true);
    try {
      const saved = await saveRequest({
        id: newRequestId(),
        sadhu: form.sadhu.trim(),
        med: [form.med.trim(), form.qty.trim()].filter(Boolean).join(', '),
        place: form.place.trim(),
        name: form.name.trim(),
        sent: new Date().toLocaleString('hi-IN', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }),
      });
      // replace: going back from tracking must not reopen the form and invite a second request
      router.replace({ pathname: '/requests/[id]', params: { id: saved.id } });
    } catch (err) {
      setFailure(err instanceof ApiError && err.status === 0 ? MSG.noAnswer : MSG.refused);
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: bottom + 20 }]} keyboardShouldPersistTaps="handled">
        <SuggestField
          label="साधु" placeholder="साधु का नाम लिखकर खोजें" options={SADHUS} showPhotos maxLength={200}
          value={form.sadhu} onChange={set('sadhu')} error={errorFor('sadhu')}
        />
        <SuggestField
          label="दवा या वस्तु" placeholder="दवा या वस्तु का नाम" options={MEDICINE_OPTIONS} maxLength={240}
          value={form.med} onChange={set('med')} error={errorFor('med')}
        />
        <View style={styles.group}>
          <Field label="मात्रा (वैकल्पिक)" value={form.qty} onChangeText={set('qty')} maxLength={50} />
          <View style={styles.chips}>
            {QUANTITIES.map((q) => {
              const on = form.qty === q;
              return (
                <Pressable
                  key={q} accessibilityRole="button" accessibilityState={{ selected: on }}
                  onPress={() => set('qty')(on ? '' : q)} style={[styles.chip, on && styles.chipOn]}
                >
                  <AppText weight="semibold" style={{ fontSize: 13, color: on ? colors.green : colors.text }}>{q}</AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Field label="पहुँचाने का स्थान" value={form.place} onChangeText={set('place')} error={errorFor('place')} maxLength={300} />
        <Field label="आपका नाम" value={form.name} onChangeText={set('name')} error={errorFor('name')} maxLength={200} autoComplete="name" />
        {failure ? <Notice tone="error">{failure}</Notice> : null}
        <Button label="अनुरोध भेजें" onPress={() => void send()} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { padding: 16, gap: 14 },
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 10, minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  chipOn: { borderColor: colors.green, backgroundColor: colors.greenSoft },
});
