import { fireEvent, render, screen } from '@testing-library/react-native';
import { getActivity, getOverview, type Activity, type Overview } from '@/api/admin';
import { ApiError } from '@/api/client';
import AdminScreen from '@/app/admin';
import { describeActivity, whenText } from '@/data/admin';

const mockNavigate = jest.fn();
let mockRole: string | null = 'platform_admin';
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]), useRouter: () => ({ navigate: mockNavigate }) };
});
jest.mock('@/session/session', () => ({ useSession: () => ({ info: { email: 'a@example.com', role: mockRole } }) }));
jest.mock('@/api/admin', () => ({ getOverview: jest.fn(), getActivity: jest.fn() }));
const overview = jest.mocked(getOverview);
const activity = jest.mocked(getActivity);

const NOW = new Date().toISOString();
const PLATFORM: Overview = {
  role: 'platform_admin',
  areas: ['people', 'requests', 'suggestions', 'roles', 'content'],
  counts: {
    people: { total: 12, thisWeek: 3, lastWeek: 1 },
    requests: { total: 9, byStatus: { review: 4, delivered: 5 }, thisWeek: 2, lastWeek: 6 },
    suggestions: { total: 5, byStatus: { new: 2, done: 3 }, thisWeek: 1, lastWeek: 0 },
  },
};
const JOINED: Activity = { kind: 'person.joined', area: 'people', at: NOW, actor: 'ravi@example.com', name: 'रवि', city: 'पुणे' };
const SUGGESTED: Activity = { kind: 'suggestion.created', area: 'suggestions', at: NOW, actor: '', text: 'रविवार को भी सेवा हो' };

beforeEach(() => {
  jest.clearAllMocks();
  mockRole = 'platform_admin';
});

it('shows a tile for each area with what needs attention, and opens its page', async () => {
  overview.mockResolvedValue(PLATFORM);
  activity.mockResolvedValue({ items: [], nextCursor: null });
  await render(<AdminScreen />);
  expect(await screen.findByText('प्लेटफ़ॉर्म एडमिन')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'औषधि अनुरोध: 4 जाँच बाकी' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'आए हुए सुझाव: 2 नए' })).toBeTruthy();
  expect(screen.getByText('इस हफ़्ते 3 · पिछले हफ़्ते 1')).toBeTruthy();
  await fireEvent.press(screen.getByRole('link', { name: 'जुड़े हुए लोग: 12 कुल' }));
  expect(mockNavigate).toHaveBeenCalledWith('/volunteers');
  expect(screen.getByText('अभी कोई गतिविधि नहीं है।')).toBeTruthy();
  // Every list for the platform admin
  for (const list of ['दवाओं की सूची', 'साधु सूची', 'सेवा के नाम', 'सुविचार']) expect(screen.getByRole('link', { name: list })).toBeTruthy();
  await fireEvent.press(screen.getByRole('link', { name: 'साधु सूची' }));
  expect(mockNavigate).toHaveBeenCalledWith('/edit-sadhus');
});

it('shows only requests to the aushadhi admin', async () => {
  mockRole = 'aushadhi_admin';
  overview.mockResolvedValue({ role: 'aushadhi_admin', areas: ['requests'], counts: { requests: PLATFORM.counts.requests } });
  activity.mockResolvedValue({ items: [], nextCursor: null });
  await render(<AdminScreen />);
  expect(await screen.findByText('औषधि एडमिन')).toBeTruthy();
  // The requests tile, and of the lists only the medicines
  expect(screen.getAllByRole('link').map((l) => l.props.accessibilityLabel)).toEqual(['औषधि अनुरोध: 4 जाँच बाकी', 'दवाओं की सूची']);
});

it('lists the timeline and loads more pages', async () => {
  overview.mockResolvedValue(PLATFORM);
  activity.mockResolvedValueOnce({ items: [JOINED], nextCursor: 'c1' }).mockResolvedValueOnce({ items: [SUGGESTED], nextCursor: null });
  await render(<AdminScreen />);
  expect(await screen.findByText('रवि (पुणे) अभियान से जुड़े')).toBeTruthy();
  expect(screen.getByText('अभी · ravi@example.com')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'और देखें' }));
  expect(await screen.findByText('नया सुझाव')).toBeTruthy();
  expect(activity).toHaveBeenLastCalledWith('c1');
  expect(screen.queryByRole('button', { name: 'और देखें' })).toBeNull();
});

it('turns people without an admin role away, before and after asking the server', async () => {
  mockRole = null;
  const { unmount } = await render(<AdminScreen />);
  expect(screen.getByText('यह पेज केवल एडमिन के लिए है।')).toBeTruthy();
  expect(overview).not.toHaveBeenCalled();
  await unmount();

  mockRole = 'platform_admin';
  overview.mockRejectedValue(new ApiError(403));
  activity.mockResolvedValue({ items: [], nextCursor: null });
  await render(<AdminScreen />);
  expect(await screen.findByText('यह पेज केवल एडमिन के लिए है।')).toBeTruthy();
});

it('offers to try again when the server cannot be reached', async () => {
  overview.mockRejectedValueOnce(new ApiError(0)).mockResolvedValue(PLATFORM);
  activity.mockResolvedValue({ items: [], nextCursor: null });
  await render(<AdminScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'फिर कोशिश करें' }));
  expect(await screen.findByText('प्लेटफ़ॉर्म एडमिन')).toBeTruthy();
});

describe('timeline lines', () => {
  const base = { area: 'x', at: NOW, actor: '' };
  it('describes each kind in Hindi', () => {
    expect(describeActivity({ ...base, kind: 'request.created', category: 'medicine', sadhu: 'मुनि श्री', what: 'सौंफ' })).toMatchObject({ title: 'नया अनुरोध: औषधि और स्वास्थ्य', detail: 'मुनि श्री — सौंफ' });
    expect(describeActivity({ ...base, kind: 'request.status', request: 'SS-1', status: 'arranged' }).title).toBe('अनुरोध SS-1 — व्यवस्था हो गई');
    expect(describeActivity({ ...base, kind: 'request.cancelled', request: 'SS-1' }).title).toBe('अनुरोध SS-1 रद्द किया गया');
    expect(describeActivity({ ...base, kind: 'suggestion.status', status: 'in_progress', text: 'x' })).toMatchObject({ title: 'सुझाव — देख रहे हैं', detail: '“x”' });
    expect(describeActivity({ ...base, kind: 'suggestion.comment', comment: 'फ़ोन किया' }).title).toBe('सुझाव पर टिप्पणी: फ़ोन किया');
    expect(describeActivity({ ...base, kind: 'role.changed', person: 'r@x.com', role: 'aushadhi_admin' }).title).toBe('r@x.com को औषधि एडमिन बनाया');
    expect(describeActivity({ ...base, kind: 'role.changed', person: 'r@x.com', before: 'platform_admin' }).title).toBe('r@x.com की भूमिका हटाई (प्लेटफ़ॉर्म एडमिन)');
    expect(describeActivity({ ...base, kind: 'content.updated', list: 'sadhus' }).title).toBe('साधु सूची बदली गई');
    expect(describeActivity({ ...base, kind: 'something.new' }).title).toBe('something.new');
  });
  it('says how long ago', () => {
    const now = Date.parse('2026-12-11T12:00:00Z');
    expect(whenText('2026-12-11T11:59:40Z', now)).toBe('अभी');
    expect(whenText('2026-12-11T11:15:00Z', now)).toBe('45 मिनट पहले');
    expect(whenText('2026-12-11T09:00:00Z', now)).toBe('3 घंटे पहले');
  });
});
