import { render, screen } from '@testing-library/react-native';
import { myRegistration } from '@/api/volunteers';
import { Hero } from '@/components/hero';

let mockStatus = 'signedIn';
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus }) }));
jest.mock('@/api/volunteers', () => ({ myRegistration: jest.fn() }));
const registration = jest.mocked(myRegistration);

beforeEach(() => jest.clearAllMocks());

it('greets the logged-in person by name', async () => {
  mockStatus = 'signedIn';
  registration.mockResolvedValue({ name: ' अपूर्व जैन ', city: 'हैदराबाद', country: 'भारत', mobile: '9821012345' });
  await render(<Hero />);
  expect(await screen.findByText('अपूर्व जैन जी')).toBeTruthy();
  expect(screen.getByText('जय जिनेन्द्र')).toBeTruthy();
  expect(screen.getByText('🙏')).toBeTruthy();
  expect(screen.getByText('अ')).toBeTruthy();
});

it('greets a guest without a name, and does not ask the server', async () => {
  mockStatus = 'signedOut';
  await render(<Hero />);
  expect(screen.getByText('जय जिनेन्द्र')).toBeTruthy();
  expect(screen.getByText('🙏')).toBeTruthy();
  expect(registration).not.toHaveBeenCalled();
});
