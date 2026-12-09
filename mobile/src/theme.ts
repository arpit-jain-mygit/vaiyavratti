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
  // A warm tint for small fills, and the card lines and headings (pages themselves are white)
  cream: '#faf7f0',
  cardLine: '#ece6d8',
  heading: '#7a6a4f',
  // The ends of the green gradient used on the home screen and the top bar
  greenLight: '#3f7552',
  greenDeep: '#1f4230',
} as const;

// React Native needs a separate font name for each weight. These are loaded in app/_layout.tsx.
export const fonts = {
  regular: 'NotoSansDevanagari_400Regular',
  semibold: 'NotoSansDevanagari_600SemiBold',
  bold: 'NotoSansDevanagari_700Bold',
  display: 'TiroDevanagariHindi_400Regular',
} as const;
