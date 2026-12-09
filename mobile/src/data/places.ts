// The countries and cities people pick from when they join. A place not in the list is typed in after choosing "अन्य".
import { SADHUS } from './sadhus';

export const INDIA = 'भारत';
export const OTHER_PLACE = 'अन्य';

const byHindi = (a: string, b: string) => a.localeCompare(b, 'hi');

// Large cities, Jain centres and every city in the sadhu list
const INDIAN_CITIES = [
  'अजमेर', 'अशोकनगर', 'अहमदाबाद', 'आगरा', 'इंदौर', 'उज्जैन', 'उदयपुर', 'कटनी', 'कानपुर', 'कोटा', 'कोलकाता', 'कोल्हापुर',
  'खंडवा', 'गुना', 'गुरुग्राम', 'गुवाहाटी', 'ग्वालियर', 'गाज़ियाबाद', 'चंडीगढ़', 'चेन्नई', 'छत्रपति संभाजीनगर', 'छिंदवाड़ा',
  'जबलपुर', 'जयपुर', 'जलगाँव', 'जोधपुर', 'झाँसी', 'टीकमगढ़', 'डूंगरपुर', 'दमोह', 'दिल्ली', 'देहरादून', 'नागपुर', 'नासिक',
  'नोएडा', 'पटना', 'पुणे', 'प्रयागराज', 'फ़िरोज़ाबाद', 'बांसवाड़ा', 'बीना', 'बेंगलुरु', 'बेलगावी', 'भिंड', 'भीलवाड़ा', 'भोपाल',
  'मुंबई', 'मुरैना', 'मेरठ', 'मैसूरु', 'रतलाम', 'राजकोट', 'रायपुर', 'रांची', 'ललितपुर', 'लखनऊ', 'लुधियाना', 'वडोदरा',
  'वाराणसी', 'विदिशा', 'शिवपुरी', 'श्रवणबेलगोला', 'सतना', 'सागर', 'सूरत', 'सोलापुर', 'हिसार', 'हुबली', 'हैदराबाद',
  ...SADHUS.flatMap((s) => s.city ?? []),
];

// Countries with Jain communities, India first
const PLACES: Record<string, string[]> = {
  [INDIA]: INDIAN_CITIES,
  'अमेरिका': ['अटलांटा', 'शिकागो', 'ह्यूस्टन', 'डैलस', 'न्यूयॉर्क', 'न्यू जर्सी', 'लॉस एंजेलिस', 'सैन फ़्रांसिस्को', 'बोस्टन'],
  'ऑस्ट्रेलिया': ['सिडनी', 'मेलबर्न', 'ब्रिस्बेन', 'पर्थ'],
  'कनाडा': ['टोरंटो', 'वैंकूवर', 'मॉन्ट्रियल', 'कैलगरी'],
  'केन्या': ['नैरोबी', 'मोम्बासा'],
  'नेपाल': ['काठमांडू', 'विराटनगर', 'बीरगंज'],
  'बेल्जियम': ['एंटवर्प', 'ब्रुसेल्स'],
  'ब्रिटेन': ['लंदन', 'लेस्टर', 'बर्मिंघम', 'मैनचेस्टर'],
  'संयुक्त अरब अमीरात': ['दुबई', 'अबू धाबी', 'शारजाह'],
  'सिंगापुर': ['सिंगापुर'],
};

export const COUNTRIES = [INDIA, ...Object.keys(PLACES).filter((c) => c !== INDIA).sort(byHindi)];

// Sorted, without repeats. Empty for a country not in the list.
export const citiesOf = (country: string) => [...new Set(PLACES[country] ?? [])].sort(byHindi);

// For the country dropdown: the list, then "अन्य"
export const asOptions = (names: string[]) => [...names, OTHER_PLACE].map((name) => ({ key: name, label: name }));

// Splits a saved place into what the form shows
export function placeForm(country: string, city: string) {
  const knownCountry = COUNTRIES.includes(country);
  return { country: knownCountry ? country : OTHER_PLACE, otherCountry: knownCountry ? '' : country, city };
}
