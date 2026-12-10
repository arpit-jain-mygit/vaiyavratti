import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { saveRequest } from '@/api/requests';
import { myRegistration } from '@/api/volunteers';
import RequestScreen from '@/app/(tabs)/request';
import RequestMedicineScreen from '@/app/(tabs)/request-medicine';
import { generalKind } from '@/data/categories';

const mockReplace = jest.fn();
const mockNavigate = jest.fn();
let mockParams = {};
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace, navigate: mockNavigate }), useLocalSearchParams: () => mockParams, useIsFocused: () => true }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/api/requests', () => ({ newRequestId: () => 'SS-2026-ABCDEF', saveRequest: jest.fn() }));
jest.mock('@/api/volunteers', () => ({ myRegistration: jest.fn() }));
let mockStatus = 'signedIn';
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus }) }));
const save = jest.mocked(saveRequest);
const registration = jest.mocked(myRegistration);

const send = () => fireEvent.press(screen.getByRole('button', { name: 'अनुरोध भेजें' }));
const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  mockStatus = 'signedIn';
  registration.mockResolvedValue(null);
  save.mockResolvedValue({ id: 'SS-2026-ABCDEF' } as never);
});

describe('medicine form', () => {
  async function fillIn() {
    await type('साधु का नाम खोजें', 'योगसागर');
    await fireEvent.press(screen.getByRole('button', { name: 'मुनि श्री योगसागर जी महाराज' }));
    await type('दवा या वस्तु का नाम', 'सौंफ');
    await fireEvent.press(screen.getByText('100 gms'));
    await type('आपका नाम', 'परीक्षण');
    await type('आपका मोबाइल नंबर', '98210 12345');
  }

  it('says what is missing and sends nothing', async () => {
    await render(<RequestMedicineScreen />);
    await send();
    expect(screen.getByText('साधु का नाम लिखें।')).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it('saves the request, then opens its tracking screen', async () => {
    await render(<RequestMedicineScreen />);
    await fillIn();
    await send();
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ sadhu: 'मुनि श्री योगसागर जी महाराज', category: 'medicine', med: 'सौंफ, 100 gms', name: 'परीक्षण', mobile: '+919821012345' }),
    );
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith({ pathname: '/requests/[id]', params: { id: 'SS-2026-ABCDEF' } }));
  });

  it('keeps the form and explains when the server does not answer', async () => {
    save.mockRejectedValue(new ApiError(0));
    await render(<RequestMedicineScreen />);
    await fillIn();
    await send();
    expect(await screen.findByText(/सर्वर से जवाब नहीं मिला/)).toBeTruthy();
    expect(screen.getByLabelText('आपका नाम').props.value).toBe('परीक्षण');
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('refuses a wrong mobile number', async () => {
    await render(<RequestMedicineScreen />);
    await fillIn();
    await type('आपका मोबाइल नंबर', '12345');
    await send();
    expect(screen.getByText('10 अंकों का मोबाइल नंबर लिखें।')).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it('opens with the sadhu chosen and lets the person change it', async () => {
    mockParams = { sadhu: 'मुनि श्री योगसागर जी महाराज' };
    await render(<RequestMedicineScreen />);
    expect(screen.getByText('मुनि श्री योगसागर जी महाराज')).toBeTruthy();
    await fireEvent.press(screen.getByText('बदलें'));
    expect(screen.getByLabelText('साधु का नाम खोजें').props.value).toBe('');
  });

  it('fills in my own details, and clears them when I ask for someone else', async () => {
    registration.mockResolvedValue({ name: 'रमेश', city: 'पुणे', country: 'भारत', mobile: '+919821012345', gender: 'male' });
    await render(<RequestMedicineScreen />);
    await waitFor(() => expect(screen.getByLabelText('आपका नाम').props.value).toBe('रमेश'));
    const other = screen.getByRole('switch');
    await fireEvent.press(other);
    expect(screen.getByLabelText('आपका नाम').props.value).toBe('');
    await fireEvent.press(other);
    expect(screen.getByLabelText('आपका मोबाइल नंबर').props.value).toBe('+91 98210 12345');
  });

  it('clears the medicine field for "other", so another name can be typed', async () => {
    await render(<RequestMedicineScreen />);
    await type('दवा या वस्तु का नाम', 'अन्य');
    await fireEvent.press(screen.getByRole('button', { name: 'अन्य (खुद लिखें)' }));
    expect(screen.getByLabelText('दवा या वस्तु का नाम').props.value).toBe('');
  });
});

describe('general form', () => {
  it('asks what is needed before sending', async () => {
    await render(<RequestScreen />);
    await type('साधु', 'योगसागर');
    await type('आपका नाम', 'परीक्षण');
    await type('आपका मोबाइल नंबर', '9821012345');
    await send();
    expect(screen.getByText('क्या चाहिए, यह लिखें।')).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it('saves the kind of seva that was chosen, then shows that it arrived', async () => {
    mockParams = { category: 'shastra' };
    await render(<RequestScreen />);
    await type('साधु', 'योगसागर');
    await type('क्या चाहिए', 'समयसार ग्रंथ');
    await type('आपका नाम', 'परीक्षण');
    await type('आपका मोबाइल नंबर', '9821012345');
    await send();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ category: 'shastra', sadhu: 'योगसागर', med: 'समयसार ग्रंथ' }));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/done'));
  });
});

describe('kinds of seva', () => {
  it('uses the kind from the address, never medicine, and starts on आहार और विहार', () => {
    expect(generalKind('shastra').title).toBe('शास्त्र और सामग्री');
    expect(generalKind('medicine').key).toBe('ahar_vihar');
    expect(generalKind(undefined).key).toBe('ahar_vihar');
  });

  it('shows no tiles to choose the kind again', async () => {
    mockParams = { category: 'other' };
    await render(<RequestScreen />);
    expect(screen.queryByRole('radio')).toBeNull();
  });
});

describe('a guest', () => {
  it('fills the form, logs in, and comes back to what they typed', async () => {
    mockStatus = 'signedOut';
    mockParams = { category: 'shastra' };
    const first = await render(<RequestScreen />);
    await type('साधु', 'योगसागर');
    await type('क्या चाहिए', 'समयसार ग्रंथ');
    await type('आपका नाम', 'परीक्षण');
    await type('आपका मोबाइल नंबर', '9821012345');
    await fireEvent.press(screen.getByRole('button', { name: 'लॉगिन करके अनुरोध भेजें' }));
    expect(mockNavigate).toHaveBeenCalledWith('/login');
    expect(save).not.toHaveBeenCalled();
    await first.unmount();

    // Logged in, back on the same form
    mockStatus = 'signedIn';
    await render(<RequestScreen />);
    expect(screen.getByDisplayValue('समयसार ग्रंथ')).toBeTruthy();
    await send();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ category: 'shastra', sadhu: 'योगसागर', name: 'परीक्षण' }));
  });

  it('does not ask a guest for their saved details on the medicine form', async () => {
    mockStatus = 'signedOut';
    await render(<RequestMedicineScreen />);
    expect(screen.getByRole('button', { name: 'लॉगिन करके अनुरोध भेजें' })).toBeTruthy();
    expect(registration).not.toHaveBeenCalled();
  });
});
