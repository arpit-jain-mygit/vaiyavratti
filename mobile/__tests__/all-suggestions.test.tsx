import { fireEvent, render, screen } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { listSuggestions, type Suggestion } from '@/api/suggestions';
import AllSuggestionsScreen from '@/app/all-suggestions';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/api/suggestions', () => ({ listSuggestions: jest.fn() }));
const list = jest.mocked(listSuggestions);

const FROM_GUEST: Suggestion = { id: 'g', text: 'रविवार को भी सेवा हो', name: '', mobile: '', email: '', sent_at: '2026-12-09T10:00:00Z', status: 'new', comments: [] };
const FROM_RAMESH: Suggestion = { id: 'r', text: 'सूची में शहर जोड़ें', name: 'रमेश', mobile: '+919821012345', email: 'r@example.com', sent_at: '2026-12-08T10:00:00Z', status: 'new', comments: [] };

beforeEach(() => jest.clearAllMocks());

it('shows each suggestion with who sent it, and a call button only when there is a number', async () => {
  list.mockResolvedValue([FROM_GUEST, FROM_RAMESH]);
  await render(<AllSuggestionsScreen />);
  expect(await screen.findByText('रविवार को भी सेवा हो')).toBeTruthy();
  expect(screen.getByText('नाम नहीं दिया')).toBeTruthy();
  expect(screen.getByText('रमेश')).toBeTruthy();
  expect(screen.getByText('r@example.com')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: /फ़ोन करें/ })).toHaveLength(1);
  expect(screen.getByText('2 सुझाव')).toBeTruthy();
});

it('searches the text and the name', async () => {
  list.mockResolvedValue([FROM_GUEST, FROM_RAMESH]);
  await render(<AllSuggestionsScreen />);
  await screen.findByText('रमेश');
  await fireEvent.changeText(screen.getByLabelText('खोजें'), 'रमेश');
  expect(screen.queryByText('रविवार को भी सेवा हो')).toBeNull();
  expect(screen.getByText('1 सुझाव')).toBeTruthy();
});

it('says when there are none yet', async () => {
  list.mockResolvedValue([]);
  await render(<AllSuggestionsScreen />);
  expect(await screen.findByText('अभी कोई सुझाव नहीं आया है।')).toBeTruthy();
});

it('tells a non-admin the page is not for them', async () => {
  list.mockRejectedValue(new ApiError(403));
  await render(<AllSuggestionsScreen />);
  expect(await screen.findByText('यह पेज केवल प्लेटफ़ॉर्म एडमिन के लिए है।')).toBeTruthy();
});
