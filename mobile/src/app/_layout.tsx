// Root of the app: loads fonts and the saved sign-in, then shows login or the app
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_600SemiBold } from '@expo-google-fonts/noto-sans-devanagari/600SemiBold';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { TopBar } from '@/components/top-bar';
import { SessionProvider, useSession } from '@/session/session';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

// A page opened from a link or reloaded in the browser still gets a back arrow to the home screen
export const unstable_settings = { anchor: '(tabs)' };

const HOME = { label: 'होम', to: '/' } as const;
// A browser window wider than this is on a computer. The app is then shown as a phone in the middle.
const PHONE_MAX_WIDTH = 480;

export default function RootLayout() {
  return (
    <SessionProvider>
      <Screens />
    </SessionProvider>
  );
}

function Screens() {
  const { status } = useSession();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useFonts({
    NotoSansDevanagari_400Regular,
    NotoSansDevanagari_600SemiBold,
    NotoSansDevanagari_700Bold,
    TiroDevanagariHindi_400Regular,
  });
  // If a font fails to load, the phone's own Hindi font is used instead
  const ready = status !== 'loading' && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  const signedIn = status === 'signedIn';

  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      <View style={[styles.app, Platform.OS === 'web' && width > PHONE_MAX_WIDTH && styles.phone]}>
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.white } }}>
          {/* Signed out (logout, an expired session, a deleted account), these pages go to login,
              not to the first open page, which would be the vision page */}
          <Stack.Protected guard={signedIn} redirectTo="/login">
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'होम' }} />
            <Stack.Screen name="aushadhi" options={{ title: 'औषधि अनुरोध', header: () => <TopBar title="औषधि अनुरोध" back={HOME} /> }} />
            <Stack.Screen name="volunteers" options={{ title: 'जुड़े हुए लोग', header: () => <TopBar title="जुड़े हुए लोग" back={HOME} /> }} />
            <Stack.Screen name="delete-account" options={{ title: 'खाता हटाएँ', header: () => <TopBar title="खाता हटाएँ" back={HOME} /> }} />
          </Stack.Protected>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="login" options={{ title: 'लॉगिन', header: () => <TopBar title="लॉगिन" /> }} />
            <Stack.Screen name="signup" options={{ title: 'जुड़ें', header: () => <TopBar title="जुड़ें" /> }} />
          </Stack.Protected>
          {/* Open to everyone, so it can be shared as a link or a QR code */}
          <Stack.Screen
            name="about"
            options={{ title: 'हमारा उद्देश्य', header: () => <TopBar title="हमारा उद्देश्य" back={signedIn ? HOME : { label: 'लॉगिन', to: '/login' }} /> }}
          />
        </Stack>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#e9e7e1', alignItems: 'center', justifyContent: 'center' },
  app: { flex: 1, width: '100%', backgroundColor: colors.white, overflow: 'hidden' },
  phone: { width: 390, maxHeight: 844, boxShadow: '0 4px 24px rgba(0,0,0,0.12)' },
});
