// Bottom tabs. The directory and join tabs are added when those screens are built.
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/icon';
import { colors, fonts } from '@/theme';

const icon = (name: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={name} color={focused ? colors.green : colors.muted} />;
  };

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.green },
        headerTintColor: colors.white,
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
        sceneStyle: { backgroundColor: colors.white },
        // Taller than the default: Hindi labels have marks above and below the line
        tabBarStyle: { height: 66 + bottom, paddingTop: 4 },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 18 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'होम', headerShown: false, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="my-requests" options={{ title: 'मेरे अनुरोध', tabBarIcon: icon('heart') }} />
      <Tabs.Screen name="profile" options={{ title: 'प्रोफ़ाइल', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
