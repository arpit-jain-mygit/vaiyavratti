// How the app writes a registered person's name: the name, then "जी" (अपूर्व जैन जी).
// A title by gender can go before it: प्रज्ञ श्री अपूर्व जैन जी, श्री कीर्ति जैन जी. The titles are hidden
// for now; set SHOW_TITLES to true to bring them back.
import type { Gender } from '@/api/volunteers';

export const SHOW_TITLES = false;
const TITLES: Record<Gender, string> = { male: 'प्रज्ञ श्री', female: 'श्री' };

export function respectfulName(name: string, gender: Gender | '' | undefined, showTitles = SHOW_TITLES): string {
  const title = showTitles && gender ? TITLES[gender] : '';
  return [title, name.trim(), 'जी'].filter(Boolean).join(' ');
}
