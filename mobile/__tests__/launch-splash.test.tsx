import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { LaunchSplash, SPLASH_MS } from '@/components/launch-splash';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

it('closes at once with the close button', async () => {
  const done = jest.fn();
  await render(<LaunchSplash onDone={done} />);
  await fireEvent.press(screen.getByLabelText('बंद करें'));
  expect(done).toHaveBeenCalledTimes(1);
});

it('shows the logo and goes away by itself after a second', async () => {
  jest.useFakeTimers();
  const done = jest.fn();
  await render(<LaunchSplash onDone={done} />);
  expect(screen.getByLabelText(/अहिंसा संस्कार साधु सेवा समिति/)).toBeTruthy();
  act(() => jest.advanceTimersByTime(SPLASH_MS - 1));
  expect(done).not.toHaveBeenCalled();
  act(() => jest.advanceTimersByTime(1));
  expect(done).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});
