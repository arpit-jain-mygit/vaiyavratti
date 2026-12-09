import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { requestCode, verifyCode } from '@/api/auth';
import { saveRegistration } from '@/api/volunteers';
import SignupScreen from '@/app/signup';

const mockSignIn = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('expo-image', () => ({ Image: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ signIn: mockSignIn }) }));
jest.mock('@/api/auth', () => ({ requestCode: jest.fn(), verifyCode: jest.fn() }));
jest.mock('@/api/volunteers', () => ({ saveRegistration: jest.fn() }));
const save = jest.mocked(saveRegistration);

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(requestCode).mockResolvedValue(undefined as never);
  jest.mocked(verifyCode).mockResolvedValue({ token: 't1' } as never);
});

const choose = async (list: string, option: string) => {
  await fireEvent.press(screen.getByRole('combobox', { name: list }));
  await fireEvent.press(screen.getByRole('button', { name: option }));
};

async function fillAndSendCode() {
  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), ' रमेश ');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'आग');
  await fireEvent.press(screen.getByRole('button', { name: 'आगरा' }));
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '98210 12345');
  await fireEvent.changeText(screen.getByLabelText('ईमेल'), ' a@example.com ');
  await fireEvent.press(screen.getByRole('button', { name: 'कोड भेजें' }));
  await fireEvent.changeText(await screen.findByLabelText('कोड'), '123 456');
  await fireEvent.press(screen.getByRole('button', { name: 'पुष्टि करें' }));
}

it('asks for every detail before sending a code', async () => {
  await render(<SignupScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'कोड भेजें' }));
  expect(screen.getByText('अपना नाम लिखें।')).toBeTruthy();
  expect(screen.getByText('कृपया सही ईमेल लिखें।')).toBeTruthy();
  expect(requestCode).not.toHaveBeenCalled();
});

it('saves the details, then lets the person in', async () => {
  save.mockResolvedValue({ registration: null });
  await render(<SignupScreen />);
  await fillAndSendCode();
  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('t1'));
  expect(requestCode).toHaveBeenCalledWith('a@example.com');
  expect(verifyCode).toHaveBeenCalledWith('a@example.com', '123456');
  expect(save).toHaveBeenCalledWith({ name: 'रमेश', city: 'आगरा', country: 'भारत', mobile: '+919821012345' });
});

it('does not let the person in until the details are saved, and retries without a new code', async () => {
  save.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ registration: null });
  await render(<SignupScreen />);
  await fillAndSendCode();
  expect(await screen.findByText(/जानकारी दर्ज नहीं हुई/)).toBeTruthy();
  expect(mockSignIn).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'पुष्टि करें' }));
  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('t1'));
  expect(verifyCode).toHaveBeenCalledTimes(1);
});

it('sends people who already have an account to login', async () => {
  await render(<SignupScreen />);
  await fireEvent.press(screen.getByRole('link', { name: /लॉगिन करें/ }));
  expect(mockReplace).toHaveBeenCalledWith('/login');
});

it('lists the cities of the chosen country and takes a number with its country code', async () => {
  save.mockResolvedValue({ registration: null });
  await render(<SignupScreen />);
  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), 'रमेश');
  await choose('देश', 'ब्रिटेन');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'लेस्टर');
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '07700 900123');
  await fireEvent.changeText(screen.getByLabelText('ईमेल'), 'a@example.com');
  await fireEvent.press(screen.getByRole('button', { name: 'कोड भेजें' }));
  expect(screen.getByText(/देश कोड के साथ नंबर लिखें/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '+44 7700 900123');
  await fireEvent.press(screen.getByRole('button', { name: 'कोड भेजें' }));
  await fireEvent.changeText(await screen.findByLabelText('कोड'), '123456');
  await fireEvent.press(screen.getByRole('button', { name: 'पुष्टि करें' }));
  await waitFor(() => expect(save).toHaveBeenCalledWith({ name: 'रमेश', city: 'लेस्टर', country: 'ब्रिटेन', mobile: '+447700900123' }));
});

it('takes a typed country and city after choosing अन्य', async () => {
  await render(<SignupScreen />);
  await choose('देश', 'अन्य');
  await fireEvent.changeText(screen.getByLabelText('देश का नाम'), 'जापान');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'टोक्यो');
  await fireEvent.press(screen.getByRole('button', { name: 'कोड भेजें' }));
  expect(screen.queryByText('देश का नाम लिखें।')).toBeNull();
  expect(screen.queryByText('शहर का नाम लिखें।')).toBeNull();
});
