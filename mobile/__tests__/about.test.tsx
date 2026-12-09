import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { signUp } from '@/api/volunteers';
import AboutScreen from '@/app/about';

const mockSignIn = jest.fn();
const mockNavigate = jest.fn();
let mockStatus = 'signedOut';
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus, signIn: mockSignIn }) }));
jest.mock('@/api/volunteers', () => ({ signUp: jest.fn() }));
const join = jest.mocked(signUp);

beforeEach(() => {
  jest.resetAllMocks();
  mockStatus = 'signedOut';
  join.mockResolvedValue({ token: 't1', registration: null as never });
});

it('shows the vision and lets a visitor join from the same page', async () => {
  await render(<AboutScreen />);
  expect(screen.getByText(/उनकी हर आवश्यकता समय पर/)).toBeTruthy();
  expect(screen.getByText('हम क्या करते हैं')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('पूरा नाम'), 'रमेश');
  await fireEvent.changeText(screen.getByLabelText('शहर'), 'आग');
  await fireEvent.press(screen.getByRole('button', { name: 'आगरा' }));
  await fireEvent.changeText(screen.getByLabelText('मोबाइल नंबर'), '98210 12345');
  await fireEvent.changeText(screen.getByLabelText('ईमेल'), 'a@example.com');
  await fireEvent.press(screen.getByRole('button', { name: 'जुड़ें' }));
  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('t1'));
  expect(join).toHaveBeenCalledWith({ name: 'रमेश', city: 'आगरा', country: 'भारत', mobile: '+919821012345' }, 'a@example.com');
});

it('tells someone already signed in that they have joined, instead of the form', async () => {
  mockStatus = 'signedIn';
  await render(<AboutScreen />);
  expect(screen.getByText('आप इस अभियान से जुड़े हुए हैं')).toBeTruthy();
  expect(screen.queryByLabelText('ईमेल')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'होम पर जाएँ' }));
  expect(mockNavigate).toHaveBeenCalledWith('/');
});
