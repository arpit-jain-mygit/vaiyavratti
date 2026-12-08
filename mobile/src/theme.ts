// Colours and fonts shared by every screen
export const colors = {
  green: '#2d5a3d',
  greenSoft: '#e4eee6',
  gold: '#a8741c',
  goldSoft: '#f7eedb',
  goldLight: '#f4d79a',
  text: '#1d2b3a',
  muted: '#5f6670',
  line: '#e3e1da',
  fieldLine: '#cfccc2',
  white: '#ffffff',
  errorText: '#9b2c22',
  errorSoft: '#f6e3e1',
} as const;

// React Native needs a separate font name for each weight. These are loaded in app/_layout.tsx.
export const fonts = {
  regular: 'NotoSansDevanagari_400Regular',
  semibold: 'NotoSansDevanagari_600SemiBold',
  bold: 'NotoSansDevanagari_700Bold',
  display: 'TiroDevanagariHindi_400Regular',
} as const;

// On a wide browser window the app stays this wide, in the middle
export const MAX_WIDTH = 480;
