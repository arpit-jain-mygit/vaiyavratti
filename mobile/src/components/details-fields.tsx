// Name, gender, country, city and mobile: asked at sign-up and changed on "मेरी जानकारी"
import { Pressable, StyleSheet, View } from 'react-native';
import type { Gender, Registration } from '@/api/volunteers';
import { formatMobile, parseMobileFor } from '@/data/mobile-number';
import { INDIA, placeForm } from '@/data/places';
import { colors } from '@/theme';
import { EMPTY_PLACE, PlaceFields, placeOf, type PlaceForm } from './place-fields';
import { AppText, Field } from './ui';

export interface DetailsForm extends PlaceForm {
  name: string;
  gender: Gender | '';
  mobile: string;
}

export const EMPTY_DETAILS: DetailsForm = { name: '', gender: '', mobile: '', ...EMPTY_PLACE };

const GENDERS: { key: Gender; label: string }[] = [
  { key: 'male', label: 'पुरुष' },
  { key: 'female', label: 'महिला' },
];

export const detailsFormOf = (saved: Registration): DetailsForm => ({
  name: saved.name, gender: saved.gender ?? '', mobile: formatMobile(saved.mobile), ...placeForm(saved.country ?? INDIA, saved.city),
});

// What is saved, or null while something is missing
export function registrationOf(form: DetailsForm): Registration | null {
  const name = form.name.trim();
  const { gender } = form;
  const { country, city } = placeOf(form);
  const mobile = parseMobileFor(form.mobile, country === INDIA);
  return name && gender && country && city && mobile ? { name, gender, country, city, mobile } : null;
}

export function DetailsFields({ value, onChange, showErrors }: { value: DetailsForm; onChange: (next: DetailsForm) => void; showErrors: boolean }) {
  const inIndia = placeOf(value).country === INDIA;
  const mobileOk = parseMobileFor(value.mobile, inIndia) !== null;
  return (
    <>
      <Field
        label="पूरा नाम" value={value.name} onChangeText={(name) => onChange({ ...value, name })} maxLength={200} autoComplete="name"
        error={showErrors && !value.name.trim() ? 'अपना नाम लिखें।' : undefined}
      />
      <View>
        <View accessibilityRole="radiogroup" accessibilityLabel="लिंग" style={styles.genderRow}>
          <AppText weight="semibold" style={styles.label}>लिंग</AppText>
          {GENDERS.map(({ key, label }) => {
            const on = value.gender === key;
            return (
              <Pressable
                key={key} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }}
                onPress={() => onChange({ ...value, gender: key })}
                style={[styles.choice, on && styles.choiceOn, showErrors && !value.gender && styles.choiceError]}
              >
                <View style={[styles.dot, on && styles.dotOn]}>{on ? <View style={styles.dotInner} /> : null}</View>
                <AppText weight="semibold" style={{ color: on ? colors.green : colors.text }}>{label}</AppText>
              </Pressable>
            );
          })}
        </View>
        {showErrors && !value.gender ? <AppText accessibilityRole="alert" style={styles.error}>पुरुष या महिला चुनें।</AppText> : null}
      </View>
      <PlaceFields value={value} onChange={(place) => onChange({ ...value, ...place })} showErrors={showErrors} />
      <Field
        label="मोबाइल नंबर" value={value.mobile} onChangeText={(mobile) => onChange({ ...value, mobile })} maxLength={20}
        keyboardType="phone-pad" autoComplete="tel" placeholder={inIndia ? undefined : '+44 7700 900123'}
        error={showErrors && !mobileOk ? (inIndia ? '10 अंकों का मोबाइल नंबर लिखें।' : 'देश कोड के साथ नंबर लिखें, जैसे +44 7700 900123।') : undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  genderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontSize: 14, marginRight: 4 },
  choice: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 40,
    borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 12, backgroundColor: colors.white,
  },
  choiceOn: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  choiceError: { borderColor: colors.errorText },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.fieldLine, alignItems: 'center', justifyContent: 'center' },
  dotOn: { borderColor: colors.green },
  dotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
  error: { color: colors.errorText, fontSize: 13, marginTop: 4 },
});
