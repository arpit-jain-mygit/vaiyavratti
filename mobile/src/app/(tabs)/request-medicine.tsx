// Ask for a medicine. /request-medicine?sadhu=... opens with that sadhu chosen.
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSendRequest } from '@/api/use-send-request';
import { myRegistration } from '@/api/volunteers';
import { FormPage } from '@/components/form-page';
import { Card, KindBanner } from '@/components/rich';
import { SuggestField } from '@/components/suggest-field';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { OTHER_MEDICINE, useMedicineList } from '@/data/medicines';
import { formatMobile, parseMobile } from '@/data/mobile-number';
import { titleOf, useSadhus } from '@/data/sadhus';
import { useCategories } from '@/data/categories';
import { loginFirst, takeDraft } from '@/session/login-gate';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const DRAFT_KEY = 'request-medicine';

// Each visit starts with an empty form, except the return from login
export default function RequestMedicineScreen() {
  return useIsFocused() ? <MedicineForm /> : null;
}

type Draft = { form: { sadhu: string; med: string; qty: string; place: string; name: string; mobile: string }; sadhuFixed: boolean; forOther: boolean };

function MedicineForm() {
  const router = useRouter();
  const signedIn = useSession().status === 'signedIn';
  const params = useLocalSearchParams<{ sadhu?: string }>();
  // The lists the admins keep, or the ones built into the app
  const sadhuList = useSadhus();
  const { medicines, quantities, defaultPlace } = useMedicineList();
  const MEDICINE_KIND = useCategories().find((c) => c.key === 'medicine')!;
  const SADHU_OPTIONS = useMemo(
    () => sadhuList.map((s) => ({ name: s.name, details: { photo: s.photo, letter: s.name.split(' श्री ')[1]?.[0] ?? '', note: titleOf(s) } })),
    [sadhuList],
  );
  const MEDICINE_OPTIONS = useMemo(() => [...medicines, OTHER_MEDICINE].map((name) => ({ name })), [medicines]);
  // A guest who went to log in comes back to what they typed
  const [draft] = useState(() => takeDraft<Draft>(DRAFT_KEY));
  const [sadhuFixed, setSadhuFixed] = useState(draft?.sadhuFixed ?? !!params.sadhu);
  const [form, setForm] = useState(draft?.form ?? { sadhu: params.sadhu ?? '', med: '', qty: '', place: defaultPlace, name: '', mobile: '' });
  // The person's own name and number, known when they have joined the seva
  const [own, setOwn] = useState({ name: '', mobile: '' });
  const [forOther, setForOther] = useState(draft?.forOther ?? false);
  const [showErrors, setShowErrors] = useState(false);
  // replace: going back from tracking must not reopen the form and invite a second request
  const { busy, failure, send } = useSendRequest((id) => router.replace({ pathname: '/requests/[id]', params: { id } }));
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (!signedIn) return; // A guest has no saved details
    let closed = false;
    myRegistration().then(
      (saved) => {
        if (closed || !saved) return;
        const mine = { name: saved.name, mobile: formatMobile(saved.mobile) };
        setOwn(mine);
        // Never over something already typed
        setForm((f) => (f.name || f.mobile ? f : { ...f, ...mine }));
      },
      () => {}, // Without an answer the person types the two fields
    );
    return () => {
      closed = true;
    };
  }, [signedIn]);

  function toggleForOther() {
    setForm((f) => ({ ...f, ...(forOther ? own : { name: '', mobile: '' }) }));
    setForOther(!forOther);
  }

  const sadhu = form.sadhu.trim();
  const med = form.med.trim();
  const place = form.place.trim();
  const name = form.name.trim();
  const mobile = parseMobile(form.mobile);

  function submit() {
    if (!sadhu || !med || !place || !name || !mobile) return setShowErrors(true);
    if (!signedIn) return loginFirst(router, DRAFT_KEY, { form, sadhuFixed, forOther } satisfies Draft, '/request-medicine');
    void send({ category: 'medicine', sadhu, med: [med, form.qty.trim()].filter(Boolean).join(', '), place, name, mobile });
  }

  return (
    <FormPage style={styles.page}>
      <KindBanner icon={MEDICINE_KIND.icon} gradient={MEDICINE_KIND.gradient} shadow={MEDICINE_KIND.shadow} text="दवा, जाँच और वैद्य। समन्वयक हर अनुरोध की जाँच करके ही व्यवस्था करेंगे।" />
      {/* Each card sits above the next, so an open suggestion list covers the cards below it */}
      <Card style={styles.top}>
      {sadhuFixed ? (
        <View style={styles.fixed}>
          <AppText style={styles.fill}>{form.sadhu}</AppText>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => { setSadhuFixed(false); set('sadhu')(''); }}>
            <AppText weight="semibold" style={styles.change}>बदलें</AppText>
          </Pressable>
        </View>
      ) : (
        <SuggestField
          label="साधु का नाम खोजें" placeholder="साधु का नाम लिखकर खोजें" options={SADHU_OPTIONS} listHeight={340} maxLength={200}
          value={form.sadhu} onChange={set('sadhu')} error={showErrors && !sadhu ? 'साधु का नाम लिखें।' : undefined}
        />
      )}
      </Card>
      <Card style={[styles.group, styles.middle]}>
      <SuggestField
        label="दवा या वस्तु का नाम" placeholder="दवा या वस्तु का नाम *" options={MEDICINE_OPTIONS} listHeight={240} maxLength={240}
        value={form.med} onChange={(value) => set('med')(value === OTHER_MEDICINE ? '' : value)}
        error={showErrors && !med ? 'दवा या वस्तु का नाम लिखें।' : undefined}
      />
      <View>
        <Field label="मात्रा" hideLabel placeholder="मात्रा (वैकल्पिक)" value={form.qty} onChangeText={set('qty')} maxLength={50} />
        <View style={styles.quantities}>
          {quantities.map((q) => {
            const on = form.qty === q;
            return (
              <Pressable
                key={q} accessibilityRole="button" accessibilityLabel={q} accessibilityState={{ selected: on }}
                onPress={() => set('qty')(q)} style={[styles.quantity, on && styles.quantityOn]}
              >
                <AppText weight="semibold" numberOfLines={1} style={[styles.quantityText, on && { color: colors.white }]}>{q}</AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Field
        label="पहुँचाने का स्थान" hideLabel placeholder="पहुँचाने का स्थान" value={form.place} onChangeText={set('place')} maxLength={300}
        error={showErrors && !place ? 'पहुँचाने का स्थान लिखें।' : undefined}
      />
      </Card>
      <Card style={styles.group}>
      <Field
        label="आपका नाम" hideLabel placeholder={forOther ? 'जिनकी ओर से अनुरोध है, उनका नाम' : 'आपका नाम'} value={form.name}
        onChangeText={set('name')} maxLength={200} error={showErrors && !name ? 'नाम लिखें।' : undefined}
      />
      <Field
        label="आपका मोबाइल नंबर" hideLabel placeholder={forOther ? 'उनका मोबाइल नंबर' : 'आपका मोबाइल नंबर'} value={form.mobile}
        onChangeText={set('mobile')} maxLength={20} keyboardType="phone-pad" error={showErrors && !mobile ? '10 अंकों का मोबाइल नंबर लिखें।' : undefined}
      />
      <Pressable
        accessibilityRole="switch" accessibilityLabel="किसी और की ओर से अनुरोध कर रहा हूँ" accessibilityState={{ checked: forOther }}
        onPress={toggleForOther} style={styles.other}
      >
        <AppText weight="semibold" style={styles.otherText}>किसी और की ओर से अनुरोध कर रहा हूँ</AppText>
        <View style={[styles.track, forOther && styles.trackOn]}><View style={styles.knob} /></View>
      </Pressable>
      </Card>
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      <Button label={signedIn ? 'अनुरोध भेजें' : 'लॉगिन करके अनुरोध भेजें'} onPress={submit} busy={busy} style={styles.send} />
    </FormPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { paddingTop: 12, paddingBottom: 12, gap: 10 },
  group: { gap: 10 },
  top: { zIndex: 3 },
  middle: { zIndex: 2 },
  fixed: {
    flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: colors.greenSoft,
  },
  change: { fontSize: 13, color: colors.green },
  quantities: { flexDirection: 'row', gap: 4, marginTop: 8 },
  quantity: {
    flex: 1, minHeight: 32, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.cardLine, borderRadius: 99, backgroundColor: colors.cream,
  },
  quantityOn: { borderColor: colors.green, backgroundColor: colors.green },
  quantityText: { fontSize: 11 },
  other: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: colors.cardLine,
  },
  otherText: { flex: 1, fontSize: 14 },
  track: { width: 40, height: 22, borderRadius: 11, padding: 2, alignItems: 'flex-start', backgroundColor: colors.fieldLine },
  trackOn: { alignItems: 'flex-end', backgroundColor: colors.green },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.white },
  send: { marginTop: 'auto', minHeight: 50 },
});
