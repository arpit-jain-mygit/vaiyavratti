import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { myRegistration, saveRegistration } from '@/api/volunteers';
import MyDetailsScreen from '@/app/(tabs)/my-details';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ info: { email: 'a@example.com', role: null } }) }));
jest.mock('@/api/volunteers', () => ({ myRegistration: jest.fn(), saveRegistration: jest.fn() }));
const load = jest.mocked(myRegistration);
const save = jest.mocked(saveRegistration);
const press = () => fireEvent.press(screen.getByRole('button', { name: 'जानकारी सहेजें' }));

beforeEach(() => jest.resetAllMocks());

it('shows the saved details and saves a change of city', async () => {
  load.mockResolvedValue({ name: 'रमेश', city: 'पुणे', country: 'भारत', mobile: '+919821012345' });
  save.mockResolvedValue({ registration: null });
  await render(<MyDetailsScreen />);
  await waitFor(() => expect(screen.getByLabelText('पूरा नाम').props.value).toBe('रमेश'));
  expect(screen.getByLabelText('शहर').props.value).toBe('पुणे');
  expect(screen.getByLabelText('मोबाइल नंबर').props.value).toBe('+91 98210 12345');
  expect(screen.getAllByText('a@example.com')).toHaveLength(1);
  expect(screen.queryByLabelText('ईमेल')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'indore');
  await press();
  expect(save).toHaveBeenCalledWith({ name: 'रमेश', city: 'इंदौर', country: 'भारत', mobile: '+919821012345' });
  expect(await screen.findByText('आपकी जानकारी सहेज दी गई है।')).toBeTruthy();
});

it('keeps a city that is not in the list as it was typed', async () => {
  load.mockResolvedValue({ name: 'रमेश', city: 'पुणे', country: 'भारत', mobile: '+919821012345' });
  save.mockResolvedValue({ registration: null });
  await render(<MyDetailsScreen />);
  await waitFor(() => expect(screen.getByLabelText('शहर').props.value).toBe('पुणे'));
  await fireEvent.changeText(screen.getByLabelText('शहर'), ' खुरई ');
  await press();
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ city: 'खुरई' }));
});

it('asks for missing details and keeps what was typed when saving fails', async () => {
  load.mockResolvedValue(null);
  save.mockRejectedValue(new Error('offline'));
  await render(<MyDetailsScreen />);
  expect(screen.getByRole('combobox', { name: 'देश' }).props.accessibilityValue).toEqual({ text: 'भारत' });
  await press();
  expect(screen.getByText('अपना नाम लिखें।')).toBeTruthy();
  expect(screen.getByText('शहर का नाम लिखें।')).toBeTruthy();
  expect(save).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), 'रमेश');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'आगरा');
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '98210 12345');
  await press();
  expect(await screen.findByText(/जानकारी दर्ज नहीं हुई/)).toBeTruthy();
  expect(screen.getByLabelText('पूरा नाम').props.value).toBe('रमेश');
});
