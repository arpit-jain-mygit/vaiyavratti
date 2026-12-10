import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AboutScreen from '@/app/about';

const mockNavigate = jest.fn();
let mockStatus = 'signedOut';
jest.mock('expo-router', () => ({
  useRouter: () => ({ navigate: mockNavigate }),
  useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus }) }));

beforeEach(() => {
  jest.resetAllMocks();
  mockStatus = 'signedOut';
});

// The page opens with the logo for two seconds; the close button skips it
async function openPage() {
  await render(<AboutScreen />);
  await fireEvent.press(screen.getByLabelText('बंद करें'));
}

it('shows the vision and sends a visitor to the sign-up page to join', async () => {
  await openPage();
  expect(screen.getByText(/उनकी हर आवश्यकता समय पर/)).toBeTruthy();
  expect(screen.getByText('हम क्या करते हैं')).toBeTruthy();
  expect(screen.queryByLabelText('ईमेल')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'अभी जुड़ें' }));
  expect(mockNavigate).toHaveBeenCalledWith('/signup');
});

it('tells someone already signed in that they have joined', async () => {
  mockStatus = 'signedIn';
  await openPage();
  expect(screen.getByText('आप इस अभियान से जुड़े हुए हैं')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'अभी जुड़ें' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'होम पर जाएँ' }));
  expect(mockNavigate).toHaveBeenCalledWith('/');
});

it('opens with the animated logo, then shows the page', async () => {
  jest.useFakeTimers();
  await render(<AboutScreen />);
  expect(screen.getByLabelText(/अहिंसा संस्कार साधु सेवा समिति/)).toBeTruthy();
  await act(async () => { jest.advanceTimersByTime(2000); });
  expect(screen.queryByLabelText('बंद करें')).toBeNull();
  expect(screen.getByText('हम क्या करते हैं')).toBeTruthy();
  jest.useRealTimers();
});
