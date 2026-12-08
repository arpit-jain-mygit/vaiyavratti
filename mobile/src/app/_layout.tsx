// Root of the app: loads fonts and the saved sign-in, then shows login or the app
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_600SemiBold } from '@expo-google-fonts/noto-sans-devanagari/600SemiBold';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SessionProvider, useSession } from '@/session/session';
import { colors, fonts, MAX_WIDTH } from '@/theme';

void SplashScreen.preventAutoHideAsync();

// A page opened from a link or reloaded in the browser still gets a back arrow to the home screen
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <SessionProvider>
      <Screens />
    </SessionProvider>
  );
}

function Screens() {
  const { status } = useSession();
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
      <View style={styles.app}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.green },
            headerTintColor: colors.white,
            headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: colors.white },
          }}
        >
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'होम' }} />
            <Stack.Screen name="request" options={{ title: 'नया अनुरोध' }} />
            <Stack.Screen name="sadhu/[id]" options={{ title: 'साधु परिचय' }} />
            <Stack.Screen name="volunteers" options={{ title: 'जुड़े हुए लोग' }} />
            <Stack.Screen name="aushadhi" options={{ title: 'सभी अनुरोध' }} />
            <Stack.Screen name="requests/[id]" options={{ title: 'अनुरोध की स्थिति' }} />
          </Stack.Protected>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="login" options={{ title: 'लॉगिन' }} />
          </Stack.Protected>
        </Stack>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#eeece6', alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, backgroundColor: colors.white, overflow: 'hidden' },
});
