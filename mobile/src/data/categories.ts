// The kinds of seva, as shown on the home screen and in the request form
import type { Category } from '@/api/requests';
import type { IconName } from '@/components/icon';

export const CATEGORIES: { key: Category; title: string; subtitle: string; icon: IconName; gradient: readonly [string, string, string] }[] = [
  { key: 'ahar_vihar', title: 'आहार और विहार', subtitle: 'चौका व मार्ग में सहयोग', icon: 'route', gradient: ['#3d7a56', '#2d5a3d', '#224832'] },
  { key: 'medicine', title: 'औषधि और स्वास्थ्य', subtitle: 'दवा, जाँच और वैद्य', icon: 'leaf', gradient: ['#b9822a', '#95650f', '#7d540f'] },
  { key: 'shastra', title: 'शास्त्र और सामग्री', subtitle: 'ग्रंथ व आवश्यक वस्तुएँ', icon: 'book', gradient: ['#c4662e', '#ad5523', '#8f4319'] },
  { key: 'other', title: 'अन्य वैयावृत्य', subtitle: 'सेवा के अन्य अवसर', icon: 'heart', gradient: ['#9b3a46', '#7a1f2c', '#5f1621'] },
];

export const categoryTitle = (key: Category) => CATEGORIES.find((c) => c.key === key)?.title ?? '';
