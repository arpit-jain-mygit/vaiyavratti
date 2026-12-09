import { fireEvent, render, screen } from '@testing-library/react-native';
import DirectoryScreen from '@/app/(tabs)/directory';

jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: jest.fn() }) }));

async function choose(dropdown: string, option: string) {
  await fireEvent.press(screen.getByLabelText(dropdown));
  await fireEvent.press(screen.getByRole('button', { name: option }));
}

it('filters with the three dropdowns', async () => {
  await render(<DirectoryScreen />);
  expect(screen.getByText('मुनि श्री योगसागर जी महाराज')).toBeTruthy();
  await choose('साधु या साध्वी', 'साध्वी');
  expect(screen.queryByText('मुनि श्री योगसागर जी महाराज')).toBeNull();
  await choose('शहर', 'देहरादून');
  expect(screen.getByText('आर्यिका श्री गुरुमती माताजी')).toBeTruthy();
  expect(screen.queryByText('आर्यिका श्री मृदुमती माताजी')).toBeNull();
  await choose('स्थिति', 'विहार में');
  expect(screen.getByText(/कोई नाम नहीं मिला/)).toBeTruthy();
});
