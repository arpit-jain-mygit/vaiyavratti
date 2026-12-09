import { useEffect as mockUseEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ApiError } from '@/api/client';
import { cancelRequest, findRequest, type SavedRequest } from '@/api/requests';
import TrackRequestScreen from '@/app/(tabs)/requests/[id]';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: 'SS-1' }),
  // Run the load once, like a screen coming into view
  useFocusEffect: (run: () => void) => mockUseEffect(run, [run]),
}));
jest.mock('@/api/requests', () => ({ findRequest: jest.fn(), cancelRequest: jest.fn() }));

const request: SavedRequest = {
  id: 'SS-1', category: 'medicine', sadhu: 'आचार्य श्री', med: 'त्रिफला', place: '', name: 'रमेश',
  mobile: '', sent: '6 दिसंबर', status: 'review', created_at: '2026-12-06',
};

beforeEach(() => jest.clearAllMocks());

it('cancels a request that is still being checked', async () => {
  jest.mocked(findRequest).mockResolvedValue(request);
  jest.mocked(cancelRequest).mockResolvedValue({ ...request, status: 'cancelled' });
  await render(<TrackRequestScreen />);
  fireEvent.press(await screen.findByRole('button', { name: 'अनुरोध रद्द करें' }));
  expect(await screen.findByRole('button', { name: 'अनुरोध रद्द हो गया' })).toBeDisabled();
  expect(cancelRequest).toHaveBeenCalledWith('SS-1');
});

it('says so when the coordinator moved it on first', async () => {
  jest.mocked(findRequest).mockResolvedValueOnce(request).mockResolvedValue({ ...request, status: 'arranged' });
  jest.mocked(cancelRequest).mockRejectedValue(new ApiError(409));
  await render(<TrackRequestScreen />);
  fireEvent.press(await screen.findByRole('button', { name: 'अनुरोध रद्द करें' }));
  expect(await screen.findByText(/अब यह रद्द नहीं हो सकता/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'अनुरोध रद्द करें' })).toBeNull();
});

it('has no cancel button once it is arranged', async () => {
  jest.mocked(findRequest).mockResolvedValue({ ...request, status: 'arranged' });
  await render(<TrackRequestScreen />);
  await screen.findByText('ट्रैकिंग आईडी');
  expect(screen.queryByRole('button', { name: /रद्द/ })).toBeNull();
});
