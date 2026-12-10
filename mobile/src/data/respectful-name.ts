// How the app writes a registered person's name: a title by gender, then the name, then "जी".
// प्रज्ञा श्री अपूर्व जैन जी, श्री कीर्ति जैन जी. Without a saved gender, just "अपूर्व जैन जी".
import type { Gender } from '@/api/volunteers';

const TITLES: Record<Gender, string> = { male: 'प्रज्ञा श्री', female: 'श्री' };

export function respectfulName(name: string, gender: Gender | '' | undefined): string {
  const title = gender ? TITLES[gender] : '';
  return [title, name.trim(), 'जी'].filter(Boolean).join(' ');
}
