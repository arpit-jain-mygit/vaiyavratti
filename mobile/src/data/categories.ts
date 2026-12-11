// The kinds of seva, as shown on the home screen and in the request form
import type { Category } from '@/api/requests';
import type { IconName } from '@/components/icon';
import { currentSaved, savedList, useSavedContent, type SavedContent } from './content-store';

export interface Kind {
  key: Category;
  title: string;
  subtitle: string;
  icon: IconName;
  gradient: readonly [string, string, string];
  shadow: string;
}

// Built into the app. Admins can change the title and subtitle of each (see categories); the icon and colours stay.
export const CATEGORIES: Kind[] = [
  { key: 'ahar_vihar', title: 'आहार और विहार', subtitle: 'चौका व मार्ग में सहयोग', icon: 'route', gradient: ['#3d7a56', '#2d5a3d', '#224832'], shadow: 'rgba(45,90,61,0.28)' },
  { key: 'medicine', title: 'औषधि और स्वास्थ्य', subtitle: 'दवा, जाँच और वैद्य', icon: 'leaf', gradient: ['#d3a043', '#a8741c', '#8c5f14'], shadow: 'rgba(168,116,28,0.30)' },
  { key: 'shastra', title: 'शास्त्र और सामग्री', subtitle: 'ग्रंथ व आवश्यक वस्तुएँ', icon: 'book', gradient: ['#e2884c', '#c0632b', '#a14f1f'], shadow: 'rgba(192,99,43,0.28)' },
  { key: 'other', title: 'अन्य वैयावृत्य', subtitle: 'सेवा के अन्य अवसर', icon: 'heart', gradient: ['#9b3a46', '#7a1f2c', '#5f1621'], shadow: 'rgba(122,31,44,0.28)' },
];

export interface KindText {
  key: Category;
  title: string;
  subtitle: string;
}

// The built-in kinds with the words the admins saved
export function categories(from: SavedContent = currentSaved()): Kind[] {
  const words = savedList<{ items: KindText[] }>('categories', from)?.data.items ?? [];
  return CATEGORIES.map((c) => {
    const saved = words.find((w) => w.key === c.key);
    return saved ? { ...c, title: saved.title, subtitle: saved.subtitle } : c;
  });
}

export const useCategories = (): Kind[] => categories(useSavedContent());

export const categoryTitle = (key: Category) => categories().find((c) => c.key === key)?.title ?? '';

// The kind shown by the general request form (/request?category=...). Medicine has its own form, so it is never one.
export const generalKind = (category?: string) => {
  const all = categories();
  return all.find((c) => c.key === category && c.key !== 'medicine') ?? all[0];
};

// Where each kind of seva is asked for. Medicine has its own form; the others share /request.
export const requestPathFor = (key: Category) =>
  key === 'medicine' ? ('/request-medicine' as const) : ({ pathname: '/request', params: { category: key } } as const);
