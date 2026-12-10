/* global jest */
// Tests run without a phone. Reanimated 4 cannot start in Jest (it asks the phone for CSS animations),
// so screens get a stand-in that draws everything in place, without motion.
jest.mock('react-native-reanimated', () => {
  const { View, Text, ScrollView, Image } = require('react-native');
  // FadeInDown.delay(100).duration(400) and the like: every step returns the same animation
  const entering = new Proxy(function () {}, { get: () => () => entering, apply: () => entering });
  const shared = (value) => ({ value, get: () => value, set: () => {} });
  const passThrough = (value) => value;
  const Animated = { View, Text, ScrollView, Image, createAnimatedComponent: (c) => c };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    FadeInDown: entering,
    FadeIn: entering,
    FadeOut: entering,
    ZoomIn: entering,
    useSharedValue: shared,
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    withTiming: passThrough,
    withSpring: passThrough,
    withDelay: (_delay, value) => value,
    withRepeat: passThrough,
    withSequence: (...values) => values[values.length - 1],
    interpolate: () => 0,
    Easing: { linear: passThrough, sin: passThrough, inOut: () => passThrough },
  };
});
