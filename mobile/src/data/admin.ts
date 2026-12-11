// Words for the admin area: role names, suggestion stages, and one line for each timeline entry
import type { Activity } from '@/api/admin';
import type { Role } from '@/api/auth';
import type { Category } from '@/api/requests';
import type { SuggestionStatus } from '@/api/suggestions';
import type { IconName } from '@/components/icon';
import { categoryTitle } from './categories';
import { stageOf } from './status';
import { colors } from '@/theme';

export const ROLE_NAMES: Record<Role, string> = {
  platform_admin: 'प्लेटफ़ॉर्म एडमिन',
  sadhu_pratinidhi: 'साधु प्रतिनिधि',
  aushadhi_admin: 'औषधि एडमिन',
};

// The roles that open the admin area
export const isAdmin = (role: Role | null | undefined) => role === 'platform_admin' || role === 'aushadhi_admin';

export const SUGGESTION_STAGES: { key: SuggestionStatus; label: string; bg: string; fg: string }[] = [
  { key: 'new', label: 'नया', bg: colors.goldSoft, fg: colors.gold },
  { key: 'in_progress', label: 'देख रहे हैं', bg: '#e6eef8', fg: '#2f5f8f' },
  { key: 'done', label: 'पूरा', bg: colors.greenSoft, fg: colors.green },
  { key: 'closed', label: 'बंद', bg: colors.line, fg: colors.muted },
];

export const suggestionStage = (status: SuggestionStatus | undefined) =>
  SUGGESTION_STAGES.find((s) => s.key === status) ?? SUGGESTION_STAGES[0];

const LIST_NAMES: Record<string, string> = {
  medicines: 'दवाओं की सूची', sadhus: 'साधु सूची', categories: 'सेवा के नाम', quotes: 'सुविचारों की सूची',
};

export interface ActivityLine {
  icon: IconName;
  tone: 'green' | 'gold' | 'red';
  title: string;
  // A second line: what was asked, the comment, and so on
  detail?: string;
}

const quoted = (text?: string) => (text ? `“${text}”` : undefined);

// One readable line for a timeline entry. Kinds the app does not know yet still show something.
export function describeActivity(a: Activity): ActivityLine {
  switch (a.kind) {
    case 'person.joined':
      return { icon: 'join', tone: 'green', title: `${a.name ?? 'कोई'}${a.city ? ` (${a.city})` : ''} अभियान से जुड़े` };
    case 'request.created':
      return {
        icon: 'heart', tone: 'gold',
        title: `नया अनुरोध: ${a.category ? categoryTitle(a.category as Category) : 'सेवा'}`,
        detail: [a.sadhu, a.what].filter(Boolean).join(' — ') || undefined,
      };
    case 'request.status':
      return { icon: 'check', tone: 'green', title: `अनुरोध ${a.request ?? ''} — ${stageOf((a.status ?? 'review') as never).label}`, detail: a.sadhu };
    case 'request.cancelled':
      return { icon: 'clear', tone: 'red', title: `अनुरोध ${a.request ?? ''} रद्द किया गया`, detail: a.sadhu };
    case 'suggestion.created':
      return { icon: 'message', tone: 'gold', title: `नया सुझाव${a.name ? ` — ${a.name}` : ''}`, detail: quoted(a.text) };
    case 'suggestion.status':
      return { icon: 'check', tone: 'green', title: `सुझाव — ${suggestionStage(a.status as SuggestionStatus).label}`, detail: quoted(a.text) };
    case 'suggestion.comment':
      return { icon: 'message', tone: 'green', title: `सुझाव पर टिप्पणी: ${a.comment ?? ''}`, detail: quoted(a.text) };
    case 'role.changed':
      return a.role
        ? { icon: 'person', tone: 'green', title: `${a.person ?? ''} को ${ROLE_NAMES[a.role as Role] ?? a.role} बनाया` }
        : { icon: 'person', tone: 'red', title: `${a.person ?? ''} की भूमिका हटाई${a.before ? ` (${ROLE_NAMES[a.before as Role] ?? a.before})` : ''}` };
    case 'content.updated':
      return { icon: 'list', tone: 'gold', title: `${LIST_NAMES[a.list ?? ''] ?? a.list ?? 'सूची'} बदली गई` };
    default:
      return { icon: 'list', tone: 'green', title: a.kind };
  }
}

// "5 मिनट पहले" for the last day, then the date
export function whenText(iso: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'अभी';
  if (minutes < 60) return `${minutes} मिनट पहले`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} घंटे पहले`;
  return new Date(iso).toLocaleString('hi-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
