// The stages of a medicine request, in order, with the words and colours people see
import type { RequestStatus } from '@/api/requests';
import { colors } from '@/theme';

export const STAGES: { key: RequestStatus; label: string; note: string; bg: string; fg: string }[] = [
  { key: 'review', label: 'जाँच', note: 'समन्वयक इसकी जाँच कर रहे हैं', bg: colors.goldSoft, fg: '#805510' },
  { key: 'arranged', label: 'व्यवस्था हो गई', note: 'औषधि की व्यवस्था हो गई है', bg: colors.greenSoft, fg: colors.green },
  { key: 'delivered', label: 'पहुँचाया और दर्ज', note: 'औषधि पहुँचा दी गई है', bg: colors.greenSoft, fg: colors.green },
];

export const stageOf = (status: RequestStatus) => STAGES.find((s) => s.key === status) ?? STAGES[0];
