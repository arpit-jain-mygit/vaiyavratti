import { fireEvent, render, screen } from '@testing-library/react-native';
import { deleteAccount, fetchSession } from '@/api/auth';
import { ApiError } from '@/api/client';
import DeleteAccountScreen from '@/app/delete-account';
import { SessionProvider, useSession } from '@/session/session';
import { clearToken } from '@/session/token-store';
import { AppText } from '@/components/ui';

jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: jest.fn() }) }));
jest.mock('@/session/token-store', () => ({ readToken: async () => 't1', writeToken: jest.fn(), clearToken: jest.fn(async () => {}) }));
jest.mock('@/api/auth', () => ({ deleteAccount: jest.fn(), fetchSession: jest.fn(), endSession: jest.fn() }));
const remove = jest.mocked(deleteAccount);

function Page() {
  const { status, endedBy } = useSession();
  return status === 'signedIn' ? <DeleteAccountScreen /> : <AppText>{`${status} ${endedBy}`}</AppText>;
}

beforeEach(async () => {
  jest.clearAllMocks();
  jest.mocked(fetchSession).mockResolvedValue({ email: 'a@example.com', role: null });
  await render(<SessionProvider><Page /></SessionProvider>);
});
const press = async () => fireEvent.press(await screen.findByRole('button', { name: 'हाँ, मेरा खाता हटाएँ' }));

it('signs the person out after the server deleted the account', async () => {
  remove.mockResolvedValue({ deleted: true });
  await press();
  expect(await screen.findByText('signedOut deleted')).toBeTruthy();
  expect(clearToken).toHaveBeenCalled();
});

it('keeps the person signed in when deleting fails', async () => {
  remove.mockRejectedValue(new ApiError(0));
  await press();
  expect(await screen.findByText(/पुष्टि नहीं हो सकी/)).toBeTruthy();
  expect(clearToken).not.toHaveBeenCalled();
});
