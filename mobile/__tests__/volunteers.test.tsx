import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { changeRole } from '@/api/admin';
import { ApiError } from '@/api/client';
import { listVolunteers, type Volunteer } from '@/api/volunteers';
import VolunteersScreen from '@/app/volunteers';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/session/session', () => ({ useSession: () => ({ info: { email: 'admin@example.com', role: 'platform_admin' } }) }));
jest.mock('@/api/volunteers', () => ({ listVolunteers: jest.fn() }));
jest.mock('@/api/admin', () => ({ changeRole: jest.fn() }));
const list = jest.mocked(listVolunteers);
const change = jest.mocked(changeRole);

const person = (name: string, email: string, role: Volunteer['role'] = null): Volunteer =>
  ({ name, email, role, city: 'पुणे', country: 'भारत', mobile: '+919000000000', gender: 'male', joined_at: '2026-12-01T10:00:00Z' });
const ME = person('अपूर्व', 'admin@example.com', 'platform_admin');
const RAVI = person('रवि', 'ravi@example.com');
const SUNITA = person('सुनीता', 'sunita@example.com', 'aushadhi_admin');

beforeEach(() => jest.clearAllMocks());

it('shows each role and filters to people who have one', async () => {
  list.mockResolvedValue([ME, RAVI, SUNITA]);
  await render(<VolunteersScreen />);
  expect(await screen.findByText('औषधि एडमिन')).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: 'भूमिका वाले 2' }));
  expect(screen.queryByText('रवि')).toBeNull();
  expect(screen.getByText('2 लोग')).toBeTruthy();
});

it('searches by email too', async () => {
  list.mockResolvedValue([RAVI, SUNITA]);
  await render(<VolunteersScreen />);
  await screen.findByText('रवि');
  await fireEvent.changeText(screen.getByLabelText('खोजें'), 'sunita@');
  expect(screen.queryByText('रवि')).toBeNull();
});

it('gives a role after choosing and saving, and offers no change for yourself', async () => {
  list.mockResolvedValue([ME, RAVI]);
  change.mockResolvedValue({ email: 'ravi@example.com', role: 'aushadhi_admin' });
  await render(<VolunteersScreen />);
  await screen.findByText('रवि');
  // Only Ravi's card has the button: nobody changes their own role
  expect(screen.getAllByRole('button', { name: 'भूमिका बदलें' })).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: 'भूमिका बदलें' }));
  const roles = screen.getByLabelText('रवि की भूमिका');
  expect(screen.queryByRole('button', { name: 'सहेजें' })).toBeNull();
  await fireEvent.press(within(roles).getByRole('radio', { name: 'औषधि एडमिन' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
  expect(change).toHaveBeenCalledWith('ravi@example.com', 'aushadhi_admin');
  expect(await screen.findAllByText('औषधि एडमिन')).toHaveLength(1);
  expect(screen.queryByLabelText('रवि की भूमिका')).toBeNull();
});

it('warns before making someone platform admin, and takes a role away', async () => {
  list.mockResolvedValue([SUNITA]);
  change.mockResolvedValue({ email: 'sunita@example.com', role: null });
  await render(<VolunteersScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'भूमिका बदलें' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'प्लेटफ़ॉर्म एडमिन' }));
  expect(screen.getByText(/सब कुछ देख और बदल सकते हैं/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: 'कोई भूमिका नहीं' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
  expect(change).toHaveBeenCalledWith('sunita@example.com', null);
});

it('says so when the role cannot be saved', async () => {
  list.mockResolvedValue([RAVI]);
  change.mockRejectedValue(new ApiError(0));
  await render(<VolunteersScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'भूमिका बदलें' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'साधु प्रतिनिधि' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
  expect(await screen.findByText('भूमिका नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।')).toBeTruthy();
});

it('says when the role is fixed in the settings', async () => {
  list.mockResolvedValue([RAVI]);
  change.mockRejectedValue(new ApiError(409));
  await render(<VolunteersScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'भूमिका बदलें' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'साधु प्रतिनिधि' }));
  await fireEvent.press(screen.getByRole('button', { name: 'सहेजें' }));
  expect(await screen.findByText('इनकी भूमिका ऐप से नहीं बदल सकती। यह सेटिंग में तय है।')).toBeTruthy();
});
