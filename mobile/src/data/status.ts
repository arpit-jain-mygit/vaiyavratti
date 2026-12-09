// The stages of a request, in order, with the words and colours people see
import type { RequestStatus } from '@/api/requests';
import { colors } from '@/theme';

type Stage = { key: RequestStatus; label: string; note: string; bg: string; fg: string };

// The flow an admin moves a request through
export const STAGES: { key: Exclude<RequestStatus, 'cancelled'>; label: string; note: string; bg: string; fg: string }[] = [
  { key: 'review', label: 'जाँच', note: 'समन्वयक इसकी जाँच कर रहे हैं', bg: colors.goldSoft, fg: colors.gold },
  { key: 'arranged', label: 'व्यवस्था हो गई', note: 'समन्वयक ने व्यवस्था कर दी है', bg: colors.greenSoft, fg: colors.green },
  { key: 'delivered', label: 'पहुँचाया और दर्ज', note: 'सेवा पहुँचा दी गई है', bg: colors.greenSoft, fg: colors.green },
];

// Not part of the flow: the sender took the request back
export const CANCELLED: Stage = { key: 'cancelled', label: 'रद्द', note: 'अनुरोध रद्द कर दिया गया', bg: colors.line, fg: colors.muted };

export const stageOf = (status: RequestStatus): Stage => (status === 'cancelled' ? CANCELLED : STAGES.find((s) => s.key === status) ?? STAGES[0]);
