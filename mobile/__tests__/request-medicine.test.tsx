import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { saveRequest } from '@/api/requests';
import RequestMedicineScreen from '@/app/request-medicine';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/api/requests', () => ({ newRequestId: () => 'SS-2026-ABCDEF', saveRequest: jest.fn() }));
const save = jest.mocked(saveRequest);

async function fillIn() {
  await fireEvent.changeText(screen.getByLabelText('साधु'), 'योगसागर');
  await fireEvent.press(screen.getByRole('button', { name: 'मुनि श्री योगसागर जी महाराज' }));
  await fireEvent.changeText(screen.getByLabelText('दवा या वस्तु'), 'सौंफ');
  await fireEvent.press(screen.getByText('100 gms'));
  await fireEvent.changeText(screen.getByLabelText('आपका नाम'), 'परीक्षण');
}
const send = () => fireEvent.press(screen.getByRole('button', { name: 'अनुरोध भेजें' }));

beforeEach(async () => {
  jest.clearAllMocks();
  await render(<RequestMedicineScreen />);
});

it('says what is missing and sends nothing', async () => {
  await send();
  expect(screen.getByText('साधु का नाम लिखें।')).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
});

it('saves the request, then opens its tracking screen', async () => {
  save.mockResolvedValue({ id: 'SS-2026-ABCDEF' } as never);
  await fillIn();
  await send();
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ sadhu: 'मुनि श्री योगसागर जी महाराज', med: 'सौंफ, 100 gms', name: 'परीक्षण' }),
  );
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith({ pathname: '/requests/[id]', params: { id: 'SS-2026-ABCDEF' } }));
});

it('keeps the form and explains when the server does not answer', async () => {
  save.mockRejectedValue(new ApiError(0));
  await fillIn();
  await send();
  expect(await screen.findByText(/सर्वर से जवाब नहीं मिला/)).toBeTruthy();
  expect(screen.getByLabelText('आपका नाम').props.value).toBe('परीक्षण');
  expect(mockReplace).not.toHaveBeenCalled();
});
