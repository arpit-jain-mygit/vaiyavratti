// Name, country, city and mobile: asked at sign-up and changed on "मेरी जानकारी"
import type { Registration } from '@/api/volunteers';
import { formatMobile, parseMobileFor } from '@/data/mobile-number';
import { INDIA, placeForm } from '@/data/places';
import { EMPTY_PLACE, PlaceFields, placeOf, type PlaceForm } from './place-fields';
import { Field } from './ui';

export interface DetailsForm extends PlaceForm {
  name: string;
  mobile: string;
}

export const EMPTY_DETAILS: DetailsForm = { name: '', mobile: '', ...EMPTY_PLACE };

export const detailsFormOf = (saved: Registration): DetailsForm => ({
  name: saved.name, mobile: formatMobile(saved.mobile), ...placeForm(saved.country ?? INDIA, saved.city),
});

// What is saved, or null while something is missing
export function registrationOf(form: DetailsForm): Registration | null {
  const name = form.name.trim();
  const { country, city } = placeOf(form);
  const mobile = parseMobileFor(form.mobile, country === INDIA);
  return name && country && city && mobile ? { name, country, city, mobile } : null;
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
      <PlaceFields value={value} onChange={(place) => onChange({ ...value, ...place })} showErrors={showErrors} />
      <Field
        label="मोबाइल नंबर" value={value.mobile} onChangeText={(mobile) => onChange({ ...value, mobile })} maxLength={20}
        keyboardType="phone-pad" autoComplete="tel" placeholder={inIndia ? undefined : '+44 7700 900123'}
        error={showErrors && !mobileOk ? (inIndia ? '10 अंकों का मोबाइल नंबर लिखें।' : 'देश कोड के साथ नंबर लिखें, जैसे +44 7700 900123।') : undefined}
      />
    </>
  );
}
