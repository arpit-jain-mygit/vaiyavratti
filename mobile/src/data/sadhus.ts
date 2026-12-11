// The sadhu directory. The copy below is built into the app; admins can change it (see sadhus()).
// Photos stay in the app, matched by id.
import { currentSaved, savedList, useSavedContent, type SavedContent } from './content-store';

export interface Sadhu {
  id: string;
  name: string;
  kind: 'sadhu' | 'sadhvi';
  // Not known yet when missing
  city?: string;
  // true: on vihar, false: staying at one place
  travelling: boolean;
  contact?: { name: string; phone: string };
  photo?: number;
}

// Shown where the trust has not confirmed a detail yet
export const UNCONFIRMED = 'जाँच बाकी';

// The prototype shows this one temple on every profile
export const TEMPLE = {
  address: 'DJCHC - Sarovar Jinalaya Digambar Jain Mandir, Plot 194B Vishali Nagar Road, Manjeera Pipeline Rd, Madeenaguda, Hyderabad, Telangana 500049',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad',
};

export const SADHUS: Sadhu[] = [
  { id: '1', name: 'आचार्य श्री समयसागर जी महाराज', kind: 'sadhu', city: 'भोपाल', travelling: false, contact: { name: 'रमेश जैन', phone: '+919821045367' }, photo: require('@/assets/photos/s1.jpg') },
  { id: '23', name: 'आचार्य श्री प्रमुख सागर जी महाराज', kind: 'sadhu', travelling: false, photo: require('@/assets/photos/s23.jpg') },
  { id: '2', name: 'मुनि श्री योगसागर जी महाराज', kind: 'sadhu', city: 'नागपुर', travelling: true, contact: { name: 'अनीता जैन', phone: '+917012388054' }, photo: require('@/assets/photos/s2.jpg') },
  { id: '3', name: 'मुनि श्री नियमसागर जी महाराज', kind: 'sadhu', city: 'रांची', travelling: true, contact: { name: 'सुरेश कासलीवाल', phone: '+919987621530' }, photo: require('@/assets/photos/s3.jpg') },
  { id: '7', name: 'मुनि श्री गुप्तिसागर जी महाराज', kind: 'sadhu', city: 'मैसूरु', travelling: true, contact: { name: 'अरविंद बाकलीवाल', phone: '+919123470865' }, photo: require('@/assets/photos/s7.jpg') },
  { id: '11', name: 'आर्यिका श्री गुरुमती माताजी', kind: 'sadhvi', city: 'देहरादून', travelling: false, contact: { name: 'राजेश दोशी', phone: '+918911203957' }, photo: require('@/assets/photos/s11.jpg') },
  { id: '13', name: 'आर्यिका श्री मृदुमती माताजी', kind: 'sadhvi', city: 'रायपुर', travelling: true, contact: { name: 'अजय मोदी', phone: '+919558127738' }, photo: require('@/assets/photos/s13.jpg') },
  { id: '21', name: 'आर्यिका श्री परीक्षा माताजी', kind: 'sadhvi', city: 'हैदराबाद', travelling: true, contact: { name: 'वंदना बैद', phone: '+918639319250' }, photo: require('@/assets/photos/s21.jpg') },
  { id: '22', name: 'आर्यिका श्री प्रेक्षा माताजी', kind: 'sadhvi', city: 'हैदराबाद', travelling: true, contact: { name: 'प्रदीप गंगवाल', phone: '+917044661892' }, photo: require('@/assets/photos/s22.jpg') },
  { id: '4', name: 'मुनि श्री चेतनसागर जी महाराज', kind: 'sadhu', city: 'लखनऊ', travelling: false, contact: { name: 'प्रीति पाटनी', phone: '+918890267145' } },
  { id: '5', name: 'मुनि श्री ओमसागर जी महाराज', kind: 'sadhu', city: 'वडोदरा', travelling: true, contact: { name: 'विनोद सेठी', phone: '+919765410288' } },
  { id: '8', name: 'मुनि श्री संयमसागर जी महाराज', kind: 'sadhu', city: 'जोधपुर', travelling: false, contact: { name: 'मीना छाबड़ा', phone: '+918450739212' } },
  { id: '9', name: 'मुनि श्री सुधासागर जी महाराज', kind: 'sadhu', city: 'कानपुर', travelling: true, contact: { name: 'संजय पहाड़िया', phone: '+917708916643' } },
  { id: '10', name: 'मुनि श्री प्रमाणसागर जी महाराज', kind: 'sadhu', city: 'पटना', travelling: true, contact: { name: 'कविता ठोले', phone: '+919630048125' } },
  { id: '12', name: 'आर्यिका श्री दृढ़मती माताजी', kind: 'sadhvi', city: 'गुवाहाटी', travelling: true, contact: { name: 'सरिता शाह', phone: '+917390164420' } },
  { id: '14', name: 'आर्यिका श्री ऋजुमती माताजी', kind: 'sadhvi', city: 'अजमेर', travelling: false, contact: { name: 'नीलम झांझरी', phone: '+918076591302' } },
  { id: '15', name: 'आर्यिका श्री तपोमती माताजी', kind: 'sadhvi', city: 'उदयपुर', travelling: true, contact: { name: 'पंकज बड़जात्या', phone: '+916284015596' } },
  { id: '16', name: 'आर्यिका श्री सत्यमती माताजी', kind: 'sadhvi', city: 'भीलवाड़ा', travelling: true, contact: { name: 'रेखा सिंघई', phone: '+919912074483' } },
  { id: '17', name: 'आर्यिका श्री गुणमती माताजी', kind: 'sadhvi', city: 'हुबली', travelling: false, contact: { name: 'दिनेश गांधी', phone: '+918765433021' } },
  { id: '18', name: 'आर्यिका श्री जिनमती माताजी', kind: 'sadhvi', city: 'शिमला', travelling: true, contact: { name: 'शोभा हिंगड़', phone: '+919401258869' } },
  { id: '19', name: 'आर्यिका श्री निर्णयमती माताजी', kind: 'sadhvi', city: 'मदुरै', travelling: true, contact: { name: 'मनोज लुहाड़िया', phone: '+917823046107' } },
  { id: '20', name: 'आर्यिका श्री उज्ज्वलमती माताजी', kind: 'sadhvi', city: 'वाराणसी', travelling: false, contact: { name: 'आशा सोनी', phone: '+919100582734' } },
];

export const travelLabel = (s: Sadhu) => (s.travelling ? 'विहार में' : 'ठहराव पर');

// "मुनि श्री योगसागर जी महाराज" → "मुनि"
export const titleOf = (s: Sadhu) => s.name.split(' श्री')[0];
// Shown when there is no photo: the first letter of the title with its vowel sign, "मु"
export const titleLetter = (s: Sadhu) => s.name.match(/^.\p{M}*/u)?.[0] ?? '';

// One sadhu as the admins edit and save it
export interface SadhuEntry {
  id: string;
  name: string;
  kind: 'sadhu' | 'sadhvi';
  // Empty when not known yet
  city: string;
  travelling: boolean;
  contact: { name: string; phone: string } | null;
  // Left out of the directory, but kept
  hidden: boolean;
}

const PHOTOS: Record<string, number | undefined> = Object.fromEntries(SADHUS.map((s) => [s.id, s.photo]));

export const toEntry = (s: Sadhu): SadhuEntry => ({
  id: s.id, name: s.name, kind: s.kind, city: s.city ?? '', travelling: s.travelling, contact: s.contact ?? null, hidden: false,
});

const fromEntry = (e: SadhuEntry): Sadhu => ({
  id: e.id, name: e.name, kind: e.kind, travelling: e.travelling, photo: PHOTOS[e.id],
  ...(e.city ? { city: e.city } : {}),
  ...(e.contact ? { contact: e.contact } : {}),
});

// Every entry, hidden ones too: for the admin page
export const sadhuEntries = (from: SavedContent = currentSaved()): SadhuEntry[] =>
  savedList<{ items: SadhuEntry[] }>('sadhus', from)?.data.items ?? SADHUS.map(toEntry);

// The directory people see
export const sadhus = (from: SavedContent = currentSaved()): Sadhu[] => {
  const saved = savedList<{ items: SadhuEntry[] }>('sadhus', from)?.data.items;
  return saved ? saved.filter((e) => !e.hidden).map(fromEntry) : SADHUS;
};

export const useSadhus = (): Sadhu[] => sadhus(useSavedContent());
