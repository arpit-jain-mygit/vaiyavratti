import { currentSaved, savedList, useSavedContent, type SavedContent } from './content-store';

// Choosing this one clears the field, so the person can type another name. Always last, and not editable.
export const OTHER_MEDICINE = 'अन्य (खुद लिखें)';

// Suggestions only: the form also accepts any other medicine the person types.
// The copy built into the app; admins can change the list (see medicineList).
export const MEDICINES = [
  'अर्जुन की छाल',
  'त्रिफला चूर्ण',
  'आँवला चूर्ण',
  'अश्वगंधा चूर्ण',
  'तुलसी (पत्ती या अर्क)',
  'हल्दी चूर्ण',
  'गिलोय (अर्क)',
  'सौंफ',
  'अजवाइन',
];

export const QUANTITIES = ['50 gms', '100 gms', '200 gms', '250 gms', '500 gms', '1 kg'];

export const DEFAULT_PLACE = 'DJCHC - सरोवर जिनालय, मदीनागुड़ा, हैदराबाद';

export interface MedicineList {
  medicines: string[];
  quantities: string[];
  defaultPlace: string;
}

const BUILT_IN: MedicineList = { medicines: MEDICINES, quantities: QUANTITIES, defaultPlace: DEFAULT_PLACE };

// The list the admins saved, or the built-in one
export const medicineList = (from: SavedContent = currentSaved()): MedicineList => savedList<MedicineList>('medicines', from)?.data ?? BUILT_IN;

export const useMedicineList = (): MedicineList => medicineList(useSavedContent());
