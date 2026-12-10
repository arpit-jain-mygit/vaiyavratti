import { fireEvent, render, screen } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { sendSuggestion } from '@/api/suggestions';
import { myRegistration } from '@/api/volunteers';
import SuggestionScreen from '@/app/(tabs)/suggestion';

const mockNavigate = jest.fn();
let mockStatus = 'signedOut';
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useRouter: () => ({ navigate: mockNavigate }), useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus }) }));
jest.mock('@/api/suggestions', () => ({ sendSuggestion: jest.fn() }));
jest.mock('@/api/volunteers', () => ({ myRegistration: jest.fn() }));
const send = jest.mocked(sendSuggestion);
const registration = jest.mocked(myRegistration);

const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const press = () => fireEvent.press(screen.getByRole('button', { name: 'सुझाव भेजें' }));

beforeEach(() => {
  jest.clearAllMocks();
  mockStatus = 'signedOut';
  send.mockResolvedValue({ saved: true });
  registration.mockResolvedValue(null);
});

it('lets a guest send a suggestion without a name or number, then thanks them', async () => {
  await render(<SuggestionScreen />);
  await type('सुझाव', '  रविवार को भी सेवा हो  ');
  await press();
  expect(send).toHaveBeenCalledWith({ text: 'रविवार को भी सेवा हो', name: '', mobile: '' });
  expect(await screen.findByText('धन्यवाद!')).toBeTruthy();
  expect(registration).not.toHaveBeenCalled();
});

it('asks for the suggestion, and for a real number only when one is typed', async () => {
  await render(<SuggestionScreen />);
  await press();
  expect(screen.getByText('अपना सुझाव लिखें।')).toBeTruthy();
  await type('सुझाव', 'ठीक');
  await type('आपका मोबाइल नंबर', '123');
  await press();
  expect(screen.getByText('10 अंकों का मोबाइल नंबर लिखें, या इसे खाली छोड़ दें।')).toBeTruthy();
  expect(send).not.toHaveBeenCalled();
  await type('आपका मोबाइल नंबर', '98210 12345');
  await type('आपका नाम', 'रमेश');
  await press();
  expect(send).toHaveBeenCalledWith({ text: 'ठीक', name: 'रमेश', mobile: '+919821012345' });
});

it('fills in a logged-in person\'s name and number', async () => {
  mockStatus = 'signedIn';
  registration.mockResolvedValue({ name: 'अपूर्व जैन', city: 'हैदराबाद', country: 'भारत', mobile: '+919821012345', gender: 'male' });
  await render(<SuggestionScreen />);
  expect(await screen.findByDisplayValue('अपूर्व जैन')).toBeTruthy();
  expect(screen.getByDisplayValue('+91 98210 12345')).toBeTruthy();
});

it('keeps the suggestion and explains when the server does not answer', async () => {
  send.mockRejectedValue(new ApiError(0));
  await render(<SuggestionScreen />);
  await type('सुझाव', 'ठीक');
  await press();
  expect(await screen.findByText('सर्वर से जवाब नहीं मिला। इंटरनेट देखकर फिर भेजें।')).toBeTruthy();
  expect(screen.getByDisplayValue('ठीक')).toBeTruthy();
});
