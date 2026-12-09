// Search that works in Hindi and in English letters ("yogsagar" finds योगसागर).

// Hindi: the same letter can be typed as one character or two (for example ढ़), so both sides get one form
const clean = (text: string) => text.normalize('NFC').trim().toLowerCase();

const CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 's', ष: 's', स: 's', ह: 'h',
};
// "a" and "e" sounds are left out: people spell them in too many ways
const VOWELS: Record<string, string> = {
  इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ऐ: 'i', ओ: 'o', औ: 'u',
  'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'ै': 'i', 'ो': 'o', 'ौ': 'u', 'ं': 'n', 'ँ': 'n',
};

// English city names that do not sound like the Hindi ones
const ENGLISH_NAMES: Record<string, string> = { lucknow: 'लखनऊ', mysore: 'मैसूरु', baroda: 'वडोदरा', banaras: 'वाराणसी', benares: 'वाराणसी' };

// A rough sound key, the same for a Hindi word and its usual English spellings
function soundKey(text: string): string {
  return Array.from(text.normalize('NFD').replace(/ड़/g, 'r').toLowerCase(), (c) => CONSONANTS[c] ?? VOWELS[c] ?? c)
    .join('')
    .replace(/[^a-z]/g, '')
    .replace(/chh/g, 'ch')
    .replace(/sh/g, 's')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    // औ is written "o" in English (Indore, Gaurav), so o and u count as one sound
    .replace(/o/g, 'u')
    .replace(/w/g, 'v')
    .replace(/f/g, 'ph')
    .replace(/z/g, 'j')
    .replace(/[ae]/g, '')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1');
}

export function textMatches(text: string, query: string): boolean {
  const q = clean(query);
  if (clean(text).includes(q)) return true;
  if (q.length >= 3 && Object.entries(ENGLISH_NAMES).some(([english, hindi]) => english.startsWith(q) && text.includes(hindi))) return true;
  const key = /[a-z]/.test(q) ? soundKey(q) : '';
  // Word by word, so letters from two neighbouring words do not form a false match
  return key !== '' && (text.split(/\s+/).some((word) => soundKey(word).includes(key)) || (q.includes(' ') && soundKey(text).includes(key)));
}

// The same name, typed either way: "इंदौर", "indore" or "Indore" all name इंदौर
export function sameName(text: string, query: string): boolean {
  const q = clean(query);
  if (!q) return false;
  if (clean(text) === q || ENGLISH_NAMES[q] === text) return true;
  return /[a-z]/.test(q) && soundKey(q) !== '' && soundKey(q) === soundKey(text);
}

// The one name in the list that the text names, if there is exactly one
export function pickName(names: readonly string[], text: string): string | null {
  const found = names.filter((name) => sameName(name, text));
  return found.length === 1 ? found[0] : null;
}
