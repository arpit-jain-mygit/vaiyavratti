import { fireEvent, render, screen } from '@testing-library/react-native';
import { myRegistration, saveRegistration } from '@/api/volunteers';
import JoinScreen from '@/app/(tabs)/join';

jest.mock('@/session/session', () => ({ useSession: () => ({ info: { email: 'a@example.com', role: null } }) }));
jest.mock('@/api/volunteers', () => ({ myRegistration: jest.fn(), saveRegistration: jest.fn() }));
const load = jest.mocked(myRegistration);
const save = jest.mocked(saveRegistration);

beforeEach(() => jest.resetAllMocks());

it('registers a new person after the form is complete', async () => {
  load.mockResolvedValue(null);
  save.mockResolvedValue({ registration: null });
  await render(<JoinScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'पंजीकरण करें' }));
  expect(screen.getByText('अपना नाम लिखें।')).toBeTruthy();
  expect(save).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), ' रमेश ');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'पुणे');
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '98210 12345');
  await fireEvent.press(screen.getByRole('button', { name: 'पंजीकरण करें' }));
  expect(save).toHaveBeenCalledWith({ name: 'रमेश', city: 'पुणे', mobile: '+919821012345' });
  expect(await screen.findByText(/जानकारी दर्ज हो गई/)).toBeTruthy();
});

it('keeps what was typed when saving fails', async () => {
  load.mockResolvedValue({ name: 'रमेश', city: 'पुणे', mobile: '+919821012345' });
  save.mockRejectedValue(new Error('offline'));
  await render(<JoinScreen />);
  await fireEvent.changeText(await screen.findByLabelText('शहर'), 'भोपाल');
  await fireEvent.press(screen.getByRole('button', { name: 'बदलाव सहेजें' }));
  expect(await screen.findByText(/जानकारी दर्ज नहीं हुई/)).toBeTruthy();
  expect(screen.getByLabelText('शहर').props.value).toBe('भोपाल');
});
