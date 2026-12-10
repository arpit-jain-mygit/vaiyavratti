import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { signUp } from '@/api/volunteers';
import SignupScreen from '@/app/signup';

const mockSignIn = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('expo-image', () => ({ Image: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ signIn: mockSignIn }) }));
jest.mock('@/api/volunteers', () => ({ signUp: jest.fn() }));
const join = jest.mocked(signUp);

beforeEach(() => {
  jest.resetAllMocks();
  join.mockResolvedValue({ token: 't1', registration: null as never });
});

const choose = async (list: string, option: string) => {
  await fireEvent.press(screen.getByRole('combobox', { name: list }));
  await fireEvent.press(screen.getByRole('button', { name: option }));
};
const pressJoin = () => fireEvent.press(screen.getByRole('button', { name: 'जुड़ें' }));

async function fillIn() {
  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), ' रमेश ');
  await fireEvent.press(screen.getByRole('radio', { name: 'पुरुष' }));
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'आग');
  await fireEvent.press(screen.getByRole('button', { name: 'आगरा' }));
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '98210 12345');
  await fireEvent.changeText(screen.getByLabelText('ईमेल'), ' a@example.com ');
}

it('asks for every detail before joining', async () => {
  await render(<SignupScreen />);
  await pressJoin();
  expect(screen.getByText('अपना नाम लिखें।')).toBeTruthy();
  expect(screen.getByText('पुरुष या महिला चुनें।')).toBeTruthy();
  expect(screen.getByText('कृपया सही ईमेल लिखें।')).toBeTruthy();
  expect(join).not.toHaveBeenCalled();
});

it('saves the details and lets the person in, with no email code', async () => {
  await render(<SignupScreen />);
  await fillIn();
  await pressJoin();
  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('t1'));
  expect(join).toHaveBeenCalledWith({ name: 'रमेश', gender: 'male', city: 'आगरा', country: 'भारत', mobile: '+919821012345' }, 'a@example.com');
  expect(screen.queryByLabelText('कोड')).toBeNull();
});

it('sends someone who already joined to login', async () => {
  join.mockRejectedValue(new ApiError(409));
  await render(<SignupScreen />);
  await fillIn();
  await pressJoin();
  expect(await screen.findByText(/पहले ही जुड़ चुके हैं/)).toBeTruthy();
  expect(mockSignIn).not.toHaveBeenCalled();
});

it('says so when joining fails, and lets the person try again', async () => {
  join.mockRejectedValueOnce(new ApiError(0));
  await render(<SignupScreen />);
  await fillIn();
  await pressJoin();
  expect(await screen.findByText(/इंटरनेट में दिक्कत/)).toBeTruthy();
  await pressJoin();
  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('t1'));
});

it('links people who already have an account to login', async () => {
  await render(<SignupScreen />);
  await fireEvent.press(screen.getByRole('link', { name: /लॉगिन करें/ }));
  expect(mockReplace).toHaveBeenCalledWith('/login');
});

it('lists the cities of the chosen country and takes a number with its country code', async () => {
  await render(<SignupScreen />);
  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), 'रमेश');
  await fireEvent.press(screen.getByRole('radio', { name: 'पुरुष' }));
  await choose('देश', 'ब्रिटेन');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'लेस्टर');
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '07700 900123');
  await fireEvent.changeText(screen.getByLabelText('ईमेल'), 'a@example.com');
  await pressJoin();
  expect(screen.getByText(/देश कोड के साथ नंबर लिखें/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '+44 7700 900123');
  await pressJoin();
  await waitFor(() => expect(join).toHaveBeenCalledWith({ name: 'रमेश', gender: 'male', city: 'लेस्टर', country: 'ब्रिटेन', mobile: '+447700900123' }, 'a@example.com'));
});

it('takes a typed country and city after choosing अन्य', async () => {
  await render(<SignupScreen />);
  await choose('देश', 'अन्य');
  await fireEvent.changeText(screen.getByLabelText('देश का नाम'), 'जापान');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'टोक्यो');
  await pressJoin();
  expect(screen.queryByText('देश का नाम लिखें।')).toBeNull();
  expect(screen.queryByText('शहर का नाम लिखें।')).toBeNull();
});
