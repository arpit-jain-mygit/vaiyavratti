// Country dropdown and city search. The city list follows the country; a city not in it is simply typed.
import { StyleSheet, View } from 'react-native';
import { asOptions, citiesOf, COUNTRIES, INDIA, OTHER_PLACE } from '@/data/places';
import { pickName } from '@/data/search';
import { Select } from './select';
import { SuggestField } from './suggest-field';
import { AppText, Field } from './ui';

export interface PlaceForm {
  country: string;
  otherCountry: string;
  city: string;
}

export const EMPTY_PLACE: PlaceForm = { country: INDIA, otherCountry: '', city: '' };

// What is saved. A typed city that names one in the list is saved with the list's spelling.
export function placeOf(form: PlaceForm) {
  const country = form.country === OTHER_PLACE ? form.otherCountry.trim() : form.country;
  const typed = form.city.trim();
  return { country, city: pickName(citiesOf(form.country), typed) ?? typed };
}

export function PlaceFields({ value, onChange, showErrors }: { value: PlaceForm; onChange: (next: PlaceForm) => void; showErrors: boolean }) {
  const { country, city } = placeOf(value);
  const cities = citiesOf(value.country).map((name) => ({ name }));
  const set = (part: Partial<PlaceForm>) => onChange({ ...value, ...part });

  return (
    <>
      <View style={styles.field}>
        <AppText weight="semibold" style={styles.label}>देश</AppText>
        {/* A city from another country would be wrong, so a new country starts with no city */}
        <Select large label="देश" options={asOptions(COUNTRIES)} value={value.country} onChange={(c) => set({ country: c, otherCountry: '', city: '' })} />
      </View>
      {value.country === OTHER_PLACE ? (
        <Field label="देश का नाम" value={value.otherCountry} onChangeText={(t) => set({ otherCountry: t })} maxLength={100} error={showErrors && !country ? 'देश का नाम लिखें।' : undefined} />
      ) : null}
      <AppText weight="semibold" style={styles.label}>शहर</AppText>
      <SuggestField
        label="शहर" placeholder="शहर का नाम लिखें" options={cities} listHeight={220} maxLength={100} pickTyped
        value={value.city} onChange={(c) => set({ city: c })} error={showErrors && !city ? 'शहर का नाम लिखें।' : undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: { gap: 12 },
  // The form puts its usual gap between this label and the field below
  label: { fontSize: 14 },
});
