import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { addSuggestionComment, listSuggestions, setSuggestionStatus, type Suggestion } from '@/api/suggestions';
import AllSuggestionsScreen from '@/app/all-suggestions';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/api/suggestions', () => ({ listSuggestions: jest.fn(), setSuggestionStatus: jest.fn(), addSuggestionComment: jest.fn() }));
const list = jest.mocked(listSuggestions);
const setStatus = jest.mocked(setSuggestionStatus);
const addComment = jest.mocked(addSuggestionComment);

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

it('filters by status and counts each one', async () => {
  list.mockResolvedValue([FROM_GUEST, { ...FROM_RAMESH, status: 'done' }]);
  await render(<AllSuggestionsScreen />);
  await screen.findByText('रमेश');
  expect(screen.getByRole('radio', { name: 'पूरा 1' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: 'नया 1' }));
  expect(screen.queryByText('रमेश')).toBeNull();
  expect(screen.getByText('1 सुझाव')).toBeTruthy();
});

it('changes the status and shows the saved one', async () => {
  list.mockResolvedValue([FROM_GUEST]);
  setStatus.mockResolvedValue({ ...FROM_GUEST, status: 'in_progress' });
  await render(<AllSuggestionsScreen />);
  await screen.findByText('रविवार को भी सेवा हो');
  const changer = screen.getByLabelText('स्थिति बदलें');
  await fireEvent.press(within(changer).getByRole('radio', { name: 'देख रहे हैं' }));
  expect(setStatus).toHaveBeenCalledWith('g', 'in_progress');
  expect(within(screen.getByLabelText('स्थिति बदलें')).getByRole('radio', { name: 'देख रहे हैं' }).props.accessibilityState.checked).toBe(true);
  // Pressing the current status again sends nothing
  await fireEvent.press(within(screen.getByLabelText('स्थिति बदलें')).getByRole('radio', { name: 'देख रहे हैं' }));
  expect(setStatus).toHaveBeenCalledTimes(1);
});

it('says so when a status cannot be saved', async () => {
  list.mockResolvedValue([FROM_GUEST]);
  setStatus.mockRejectedValue(new ApiError(0));
  await render(<AllSuggestionsScreen />);
  await screen.findByText('रविवार को भी सेवा हो');
  await fireEvent.press(within(screen.getByLabelText('स्थिति बदलें')).getByRole('radio', { name: 'पूरा' }));
  expect(await screen.findByText('स्थिति नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।')).toBeTruthy();
});

it('shows comments and adds a new one', async () => {
  const earlier = { by: 'admin@example.com', text: 'फ़ोन किया', at: '2026-12-09T11:00:00Z' };
  list.mockResolvedValue([{ ...FROM_RAMESH, comments: [earlier] }]);
  addComment.mockResolvedValue({ ...FROM_RAMESH, comments: [earlier, { by: 'admin@example.com', text: 'अगले हफ़्ते से', at: new Date().toISOString() }] });
  await render(<AllSuggestionsScreen />);
  expect(await screen.findByText('फ़ोन किया')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'टिप्पणी लिखें' }));
  await fireEvent.changeText(screen.getByLabelText('टिप्पणी'), '  अगले हफ़्ते से ');
  await fireEvent.press(screen.getByRole('button', { name: 'जोड़ें' }));
  expect(addComment).toHaveBeenCalledWith('r', 'अगले हफ़्ते से');
  expect(await screen.findByText('अगले हफ़्ते से')).toBeTruthy();
  expect(screen.queryByLabelText('टिप्पणी')).toBeNull();
});

it('sends no empty comment', async () => {
  list.mockResolvedValue([FROM_GUEST]);
  await render(<AllSuggestionsScreen />);
  await fireEvent.press(await screen.findByRole('button', { name: 'टिप्पणी लिखें' }));
  await fireEvent.changeText(screen.getByLabelText('टिप्पणी'), '   ');
  await fireEvent.press(screen.getByRole('button', { name: 'जोड़ें' }));
  expect(addComment).not.toHaveBeenCalled();
});
