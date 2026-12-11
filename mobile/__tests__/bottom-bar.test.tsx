import { fireEvent, render, screen } from '@testing-library/react-native';
import { BottomBar } from '@/components/bottom-bar';

const mockNavigate = jest.fn();
const mockSignOut = jest.fn();
let mockRole: string | null = null;
let mockStatus = 'signedIn';
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/session/session', () => ({ useSession: () => ({ status: mockStatus, info: { email: 'a@example.com', role: mockRole }, refresh: jest.fn(), signOut: mockSignOut }) }));
const openMenu = () => fireEvent.press(screen.getByRole('button', { name: 'प्रोफ़ाइल मेनू' }));

beforeEach(() => {
  jest.clearAllMocks();
  mockStatus = 'signedIn';
});

it('offers a guest login and joining, and none of the personal pages', async () => {
  mockStatus = 'signedOut';
  await render(<BottomBar page="index" />);
  await openMenu();
  expect(screen.queryByText('मेरे अनुरोध')).toBeNull();
  expect(screen.queryByText('लॉग आउट')).toBeNull();
  await fireEvent.press(screen.getByText('लॉगिन करें'));
  expect(mockNavigate).toHaveBeenCalledWith('/login');
  await openMenu();
  await fireEvent.press(screen.getByText('अभियान से जुड़ें'));
  expect(mockNavigate).toHaveBeenCalledWith('/signup');
});

it('opens suggestions from their own tab, for guests and logged-in people, and lights it there', async () => {
  for (const status of ['signedOut', 'signedIn']) {
    mockStatus = status;
    const { unmount } = await render(<BottomBar page="index" />);
    await fireEvent.press(screen.getByRole('tab', { name: 'सुझाव' }));
    expect(mockNavigate).toHaveBeenLastCalledWith('/suggestion');
    await unmount();
  }
  await render(<BottomBar page="suggestion" />);
  expect(screen.getByRole('tab', { name: 'सुझाव' }).props.accessibilityState.selected).toBe(true);
});

it('shows my requests and log out, but no admin pages, to a person without a role', async () => {
  mockRole = null;
  await render(<BottomBar page="index" />);
  await openMenu();
  expect(screen.queryByText(/एडमिन/)).toBeNull();
  await fireEvent.press(screen.getByText('मेरे अनुरोध'));
  expect(mockNavigate).toHaveBeenCalledWith('/my-requests');
  expect(screen.queryByText('मेरे अनुरोध')).toBeNull();
  await openMenu();
  await fireEvent.press(screen.getByText('मेरी जानकारी'));
  expect(mockNavigate).toHaveBeenCalledWith('/my-details');
  await openMenu();
  await fireEvent.press(screen.getByText('लॉग आउट'));
  expect(mockSignOut).toHaveBeenCalled();
});

it('opens the admin home for both admin roles, and not for the sadhu pratinidhi', async () => {
  for (const role of ['aushadhi_admin', 'platform_admin']) {
    mockRole = role;
    const { unmount } = await render(<BottomBar page="index" />);
    await openMenu();
    await fireEvent.press(screen.getByRole('button', { name: 'एडमिन' }));
    expect(mockNavigate).toHaveBeenLastCalledWith('/admin');
    await unmount();
  }
  mockRole = 'sadhu_pratinidhi';
  await render(<BottomBar page="index" />);
  await openMenu();
  expect(screen.getByText('साधु प्रतिनिधि')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'एडमिन' })).toBeNull();
});

it('shows the whole menu on other pages too', async () => {
  mockRole = 'platform_admin';
  await render(<BottomBar page="request" />);
  await openMenu();
  for (const item of ['मेरे अनुरोध', 'मेरी जानकारी', 'एडमिन', 'लॉग आउट', 'खाता हटाएँ']) {
    expect(screen.getByText(item)).toBeTruthy();
  }
});

it('has no join tab, because joining is part of sign-up', async () => {
  await render(<BottomBar page="index" />);
  expect(screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel)).toEqual(['होम', 'साधु', 'अनुरोध', 'सुझाव']);
});

it('opens a menu of the four kinds of seva from अनुरोध, each going to its own form', async () => {
  await render(<BottomBar page="index" />);
  await fireEvent.press(screen.getByRole('tab', { name: 'अनुरोध' }));
  for (const kind of ['आहार और विहार', 'औषधि और स्वास्थ्य', 'शास्त्र और सामग्री', 'अन्य वैयावृत्य']) {
    expect(screen.getByRole('button', { name: kind })).toBeTruthy();
  }
  await fireEvent.press(screen.getByRole('button', { name: 'औषधि और स्वास्थ्य' }));
  expect(mockNavigate).toHaveBeenCalledWith('/request-medicine');
  expect(screen.queryByRole('button', { name: 'आहार और विहार' })).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: 'अनुरोध' }));
  await fireEvent.press(screen.getByRole('button', { name: 'शास्त्र और सामग्री' }));
  expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/request', params: { category: 'shastra' } });
});
