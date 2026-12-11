// Root of the app: loads fonts and the saved sign-in, then shows the app. Guests can look around; actions need login.
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_600SemiBold } from '@expo-google-fonts/noto-sans-devanagari/600SemiBold';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi/400Regular';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack, usePathname, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { loadContent } from '@/api/content';
import { BottomBar } from '@/components/bottom-bar';
import { LaunchSplash } from '@/components/launch-splash';
import { TopBar } from '@/components/top-bar';
import { forgetDraft, pageAfterLogin } from '@/session/login-gate';
import { SessionProvider, useSession } from '@/session/session';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

// A page opened from a link or reloaded in the browser still gets a back arrow to the home screen
export const unstable_settings = { anchor: '(tabs)' };

const HOME = { label: 'होम', to: '/' } as const;
// The admin pages lead back to the admin home
const ADMIN = { label: 'एडमिन', to: '/admin' } as const;
// A browser window wider than this is on a computer. The app is then shown as a phone in the middle.
const PHONE_MAX_WIDTH = 480;
const LOGIN_PAGES = ['/login', '/signup'];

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

  // The lists admins keep (medicines, sadhus, categories, quotes). Until they arrive, the built-in ones show.
  useEffect(() => {
    void loadContent();
  }, []);


  // Guests may look around, so logging out leaves the page open. It goes to login instead, as people expect.
  // The same after an expired session or a deleted account, where the login screen says what happened.
  const router = useRouter();
  const before = useRef(status);
  useEffect(() => {
    if (before.current === 'signedIn' && status === 'signedOut') router.replace('/login');
    // A guest sent to login by an action goes back to the form they filled
    if (before.current === 'signedOut' && status === 'signedIn') {
      const page = pageAfterLogin();
      if (page) router.replace(page);
    }
    before.current = status;
  }, [status, router]);

  // A guest who leaves login and sign-up without logging in has given up on the form they filled
  const pathname = usePathname();

  // The logo for a second each time the app opens.
  // Not when it opens on "हमारा उद्देश्य" (a shared link or QR code): that page opens with the logo itself.
  const [splash, setSplash] = useState(() => pathname !== '/about');
  const hideSplash = useCallback(() => setSplash(false), []);
  // The bottom bar is on every page: the tab pages draw their own; the pages outside them get it here
  const inTabs = useSegments()[0] === '(tabs)';
  useEffect(() => {
    if (status === 'signedOut' && !LOGIN_PAGES.includes(pathname)) forgetDraft();
  }, [status, pathname]);

  if (!ready) return null;
  const signedIn = status === 'signedIn';

  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      <View style={[styles.app, Platform.OS === 'web' && width > PHONE_MAX_WIDTH && styles.phone]}>
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.white } }}>
          {/* Open to guests too: they can look around, and an action such as sending a request asks them to log in */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'होम' }} />
          {/* Signed out, these pages go to login */}
          <Stack.Protected guard={signedIn} redirectTo="/login">
            <Stack.Screen name="admin" options={{ title: 'एडमिन', header: () => <TopBar title="एडमिन" back={HOME} /> }} />
            <Stack.Screen name="aushadhi" options={{ title: 'औषधि अनुरोध', header: () => <TopBar title="औषधि अनुरोध" back={ADMIN} /> }} />
            <Stack.Screen name="volunteers" options={{ title: 'जुड़े हुए लोग', header: () => <TopBar title="जुड़े हुए लोग" back={ADMIN} /> }} />
            <Stack.Screen name="all-suggestions" options={{ title: 'आए हुए सुझाव', header: () => <TopBar title="आए हुए सुझाव" back={ADMIN} /> }} />
            <Stack.Screen name="edit-medicines" options={{ title: 'दवाओं की सूची', header: () => <TopBar title="दवाओं की सूची" back={ADMIN} /> }} />
            <Stack.Screen name="edit-sadhus" options={{ title: 'साधु सूची बदलें', header: () => <TopBar title="साधु सूची बदलें" back={ADMIN} /> }} />
            <Stack.Screen name="edit-categories" options={{ title: 'सेवा के नाम', header: () => <TopBar title="सेवा के नाम" back={ADMIN} /> }} />
            <Stack.Screen name="edit-quotes" options={{ title: 'सुविचार', header: () => <TopBar title="सुविचार" back={ADMIN} /> }} />
            <Stack.Screen name="delete-account" options={{ title: 'खाता हटाएँ', header: () => <TopBar title="खाता हटाएँ" back={HOME} /> }} />
          </Stack.Protected>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="login" options={{ title: 'लॉगिन', header: () => <TopBar title="लॉगिन" back={HOME} /> }} />
            <Stack.Screen name="signup" options={{ title: 'जुड़ें', header: () => <TopBar title="जुड़ें" back={HOME} /> }} />
          </Stack.Protected>
          {/* Open to everyone, so it can be shared as a link or a QR code */}
          <Stack.Screen
            name="about"
            options={{ title: 'हमारा उद्देश्य', header: () => <TopBar title="हमारा उद्देश्य" back={HOME} /> }}
          />
        </Stack>
        {inTabs ? null : <BottomBar page={pathname.slice(1)} />}
        {splash ? <LaunchSplash onDone={hideSplash} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#e9e7e1', alignItems: 'center', justifyContent: 'center' },
  app: { flex: 1, width: '100%', backgroundColor: colors.white, overflow: 'hidden' },
  phone: { width: 390, maxHeight: 844, boxShadow: '0 4px 24px rgba(0,0,0,0.12)' },
});
